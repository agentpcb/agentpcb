#!/usr/bin/env python3
"""
AgentPCB Community & Personal CMS API Server (Zero-dependency Python 3.9+ & SQLite3)
Handles:
- Login-free community votes, comments, and hardware/benchmark submissions
- Personal Articles / Notes / WeChat Archive CRUD + view counts
- Author profile settings & PBKDF2-authenticated Admin CMS (/api/admin/*)
- Safe image uploads for article covers & inline photos (/uploads/*)
"""

import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import threading
import time
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

HOST = os.environ.get("API_HOST", "127.0.0.1")
PORT = int(os.environ.get("API_PORT", "38080"))
DB_PATH = os.environ.get("API_DB_PATH", "/var/lib/agentpcb/community.db")
UPLOAD_DIR = os.environ.get("API_UPLOAD_DIR", "/var/lib/agentpcb/uploads")
IP_SALT = os.environ.get("API_IP_SALT", "agentpcb-index-v1-salt")
INIT_ADMIN_PASS_ENV = os.environ.get("AGENTPCB_ADMIN_INIT_PASS", "").strip()
INIT_PASS_FILE = os.environ.get("API_INIT_PASS_FILE", "/var/lib/agentpcb/.init_admin_password")

DB_LOCK = threading.Lock()
RATE_LIMIT_LOCK = threading.Lock()
RATE_BUCKETS = {}  # key -> list[timestamps]

ALLOWED_TAGS = {"review", "benchmark", "question", "warning"}
ALLOWED_CATEGORIES = {"compute", "edge", "model", "tool", "other"}
ALLOWED_ARTICLE_CATS = {"note", "article", "wechat", "review"}
ALLOWED_ARTICLE_STATUS = {"published", "draft"}
ITEM_ID_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{1,79}$")
SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,79}$")

SESSION_TTL_SEC = 14 * 24 * 3600  # 14 days
MAX_UPLOAD_BYTES = 6 * 1024 * 1024  # 6 MB raw image


def get_conn():
    os.makedirs(os.path.dirname(os.path.abspath(DB_PATH)), exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA synchronous=NORMAL;")
    return conn


def pbkdf2_hash(password: str, salt_hex: str) -> str:
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), 200_000)
    return dk.hex()


def get_setting(conn, key: str, default: str = "") -> str:
    row = conn.execute("SELECT value FROM site_settings WHERE key = ?", (key,)).fetchone()
    return row["value"] if row else default


def set_setting(conn, key: str, value: str):
    conn.execute(
        "INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        (key, value),
    )


def get_public_profile(conn) -> dict:
    return {
        "author_name": get_setting(conn, "author_name", "AgentPCB 主理人"),
        "author_bio": get_setting(
            conn,
            "author_bio",
            "记录 AI 算力硬件观察、个人随笔感悟，以及公众号精选文章的长期独立归档。",
        ),
        "wechat_name": get_setting(conn, "wechat_name", "个人公众号专栏"),
        "x_handle": get_setting(conn, "x_handle", "@agentpcb"),
    }


def make_session_token(secret_hex: str) -> str:
    exp = int(time.time()) + SESSION_TTL_SEC
    nonce = secrets.token_hex(8)
    payload = f"{exp}.{nonce}"
    sig = hmac.new(bytes.fromhex(secret_hex), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def verify_session_token(token: str, secret_hex: str) -> bool:
    if not token or not secret_hex:
        return False
    parts = token.strip().split(".")
    if len(parts) != 3:
        return False
    exp_s, nonce, sig = parts
    try:
        exp = int(exp_s)
    except ValueError:
        return False
    if exp < int(time.time()):
        return False
    payload = f"{exp_s}.{nonce}"
    expected = hmac.new(bytes.fromhex(secret_hex), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, expected)


def init_db():
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    with DB_LOCK:
        conn = get_conn()
        try:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS votes (
                    item_id TEXT NOT NULL,
                    voter_hash TEXT NOT NULL,
                    vote TEXT NOT NULL CHECK (vote IN ('up', 'down')),
                    updated_at INTEGER NOT NULL,
                    PRIMARY KEY (item_id, voter_hash)
                );

                CREATE TABLE IF NOT EXISTS comments (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    item_id TEXT NOT NULL,
                    author TEXT NOT NULL,
                    tag TEXT NOT NULL DEFAULT 'review',
                    body TEXT NOT NULL,
                    is_editorial INTEGER NOT NULL DEFAULT 0,
                    voter_hash TEXT NOT NULL DEFAULT '',
                    created_at INTEGER NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_comments_item ON comments(item_id, created_at DESC);
                CREATE INDEX IF NOT EXISTS idx_comments_created ON comments(created_at DESC);

                CREATE TABLE IF NOT EXISTS submissions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    category TEXT NOT NULL,
                    price TEXT NOT NULL DEFAULT '',
                    url TEXT NOT NULL DEFAULT '',
                    note TEXT NOT NULL DEFAULT '',
                    author TEXT NOT NULL DEFAULT '',
                    voter_hash TEXT NOT NULL DEFAULT '',
                    created_at INTEGER NOT NULL
                );

                CREATE TABLE IF NOT EXISTS articles (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    slug TEXT UNIQUE NOT NULL,
                    title TEXT NOT NULL,
                    summary TEXT NOT NULL DEFAULT '',
                    content TEXT NOT NULL,
                    category TEXT NOT NULL DEFAULT 'note',
                    tags TEXT NOT NULL DEFAULT '',
                    cover_url TEXT NOT NULL DEFAULT '',
                    source_url TEXT NOT NULL DEFAULT '',
                    status TEXT NOT NULL DEFAULT 'published',
                    is_pinned INTEGER NOT NULL DEFAULT 0,
                    views INTEGER NOT NULL DEFAULT 0,
                    created_at INTEGER NOT NULL,
                    updated_at INTEGER NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_articles_pub ON articles(status, is_pinned DESC, created_at DESC);

                CREATE TABLE IF NOT EXISTS site_settings (
                    key TEXT PRIMARY KEY,
                    value TEXT NOT NULL
                );
                """
            )

            # Initialize session secret
            if not get_setting(conn, "admin_session_secret"):
                set_setting(conn, "admin_session_secret", secrets.token_hex(32))

            # Initialize admin password once (never hardcoded in git)
            if not get_setting(conn, "admin_pass_hash"):
                init_pw = INIT_ADMIN_PASS_ENV
                if not init_pw:
                    init_pw = "apcb-" + secrets.token_urlsafe(9)
                salt = secrets.token_hex(16)
                set_setting(conn, "admin_pass_salt", salt)
                set_setting(conn, "admin_pass_hash", pbkdf2_hash(init_pw, salt))
                try:
                    os.makedirs(os.path.dirname(os.path.abspath(INIT_PASS_FILE)), exist_ok=True)
                    with open(INIT_PASS_FILE, "w", encoding="utf-8") as f:
                        f.write(init_pw + "\n")
                    os.chmod(INIT_PASS_FILE, 0o600)
                except Exception:
                    pass

            # Seed default profile settings
            if not get_setting(conn, "author_name"):
                set_setting(conn, "author_name", "AgentPCB 主理人")
            if not get_setting(conn, "author_bio"):
                set_setting(
                    conn,
                    "author_bio",
                    "记录 AI 算力硬件观察、日常随笔感悟，以及公众号精选文章的长期独立归档。",
                )
            if not get_setting(conn, "wechat_name"):
                set_setting(conn, "wechat_name", "个人公众号专栏")
            if not get_setting(conn, "x_handle"):
                set_setting(conn, "x_handle", "@agentpcb")

            # Seed 3 editorial benchmark notes if comments table is empty
            count = conn.execute("SELECT COUNT(*) FROM comments").fetchone()[0]
            if count == 0:
                now = int(time.time())
                editorial_notes = [
                    (
                        "amd-ai-max-395",
                        "AgentPCB 编辑注记",
                        "benchmark",
                        "2026年底实测参考：Strix Halo 128GB 实际内存带宽约 210–220 GB/s。跑 30B MoE 非常快（约 85–100 tok/s），但跑 70B 稠密模型仅约 5–6 tok/s，买前一定要分清 MoE 与稠密模型差异。",
                        1,
                        "editorial",
                        now - 7200,
                    ),
                    (
                        "claude-opus-5-6",
                        "AgentPCB Editorial",
                        "benchmark",
                        "Artificial Analysis v5.1 (Dec 21, 2026): Claude Opus 5.6 leads overall at 64.8 while costing half as much per token ($4/$20) as GPT-6.3 Astra ($8/$40).",
                        1,
                        "editorial",
                        now - 5400,
                    ),
                    (
                        "nvidia-dgx-spark",
                        "AgentPCB 编辑注记",
                        "warning",
                        "DGX Spark (GB10) 2026年10月后官方定价已涨至 $6,950。优势是完整 CUDA / NVFP4 / 200Gb ConnectX 互联，但内存带宽仅 273 GB/s——如果只是单机跑本地对话，性价比不如 Mac Studio 或 AI Max+ 395。",
                        1,
                        "editorial",
                        now - 3600,
                    ),
                ]
                conn.executemany(
                    "INSERT INTO comments (item_id, author, tag, body, is_editorial, voter_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    editorial_notes,
                )

            # Seed 2 starter articles if articles table is empty
            art_cnt = conn.execute("SELECT COUNT(*) FROM articles").fetchone()[0]
            if art_cnt == 0:
                now = int(time.time())
                seed_articles = [
                    (
                        "welcome-to-my-space",
                        "为什么我把个人文章、感悟与 AI 算力/模型榜放在同一个独立站",
                        "这是你的个人主页与文章专栏首发示例，登录 /admin/ 后台即可随时编辑、发布新感悟或删除本文。",
                        """## 为什么需要一个属于自己的独立主页

公众号、X（Twitter）和小红书各有流量红利，但内容分散在不同平台，时间一长既不好检索，也容易受限于平台规则。

把 **个人文章、日常感悟、公众号精选归档** 和 **AI 算力芯片榜 / 大模型能力榜** 放在同一个独立域名 `agentpcb.com` 下，有两个直接好处：

1. **工具带流量，文章沉淀信任**：大家查显卡算力（多少 P / TOPS、国内行情多少钱）和大模型榜单进来，顺手就能读到你的思考与观点。
2. **随时随地用手机就能写**：打开 `/admin/` 后台，无论是写一条三百字的灵感随笔，还是把刚发完的公众号长文一键粘贴同步过来，都可以直接配图发布。

> 提示：你可以在后台「个人主页与安全」中修改昵称、简介、公众号名称和登录密码，也可以直接编辑或删除这篇示例文章。""",
                        "note",
                        "个人主页,随笔,建站记录",
                        "",
                        "",
                        "published",
                        1,
                        12,
                        now - 3600,
                        now - 3600,
                    ),
                    (
                        "wechat-sync-guide",
                        "公众号文章统一归档模板：支持原文跳转与手机直传配图",
                        "演示「公众号同步」分类的排版效果：支持粘贴公众号富文本自动转 Markdown、挂载公众号原文链接以及读者留言。",
                        """## 如何把公众号文章同步到这里？

不需要写代码，也不用重新排版：

1. 在电脑或手机上打开你的公众号文章，复制正文内容。
2. 登录 **`https://agentpcb.com/admin/`**，点击「写新文章」，分类选择 **公众号同步**。
3. 直接把内容粘贴进编辑区（或使用工具栏的 **「粘贴公众号富文本转 Markdown」** 按钮），自动保留标题、加粗、引用和段落结构。
4. 把公众号原文链接填到「公众号原文链接」一栏，文章顶部和底部会自动出现 **「阅读公众号原文 ↗」** 卡片。

### 支持的排版元素

- **多级标题**与清晰的段落间距
- **引用块**用于高亮核心观点
- **手机相册直接上传封面图与正文插图**，无需第三方图床

> 写完点「发布文章」，几秒钟后主页专栏和 `/articles/` 归档页就会实时更新。""",
                        "wechat",
                        "公众号同步,使用指南",
                        "",
                        "",
                        "published",
                        0,
                        8,
                        now - 7200,
                        now - 7200,
                    ),
                ]
                conn.executemany(
                    """
                    INSERT INTO articles
                    (slug, title, summary, content, category, tags, cover_url, source_url, status, is_pinned, views, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    seed_articles,
                )

            conn.commit()
        finally:
            conn.close()


def hash_ip(ip_str: str) -> str:
    return hashlib.sha256(f"{IP_SALT}:{ip_str}".encode("utf-8")).hexdigest()[:24]


def check_rate_limit(key: str, limit: int, window_sec: int) -> bool:
    now = time.time()
    with RATE_LIMIT_LOCK:
        bucket = [t for t in RATE_BUCKETS.get(key, []) if now - t < window_sec]
        if len(bucket) >= limit:
            RATE_BUCKETS[key] = bucket
            return False
        bucket.append(now)
        RATE_BUCKETS[key] = bucket
        return True


def clean_text(val, max_len: int) -> str:
    if not isinstance(val, str):
        return ""
    text = re.sub(r"\s+", " ", val).strip()
    return text[:max_len]


def clean_multiline(val, max_len: int) -> str:
    if not isinstance(val, str):
        return ""
    text = val.replace("\r\n", "\n").replace("\r", "\n").strip()
    return text[:max_len]


def clean_url(val, max_len: int = 400) -> str:
    s = clean_text(val, max_len)
    if not s:
        return ""
    if s.startswith("https://") or s.startswith("http://") or s.startswith("/"):
        return s
    return ""


def make_slug(raw_slug: str, title: str) -> str:
    s = (raw_slug or "").strip().lower()
    s = re.sub(r"[^a-z0-9-]+", "-", s).strip("-")
    if len(s) >= 2 and SLUG_RE.match(s):
        return s[:72]
    # Try ASCII words from title
    t = re.sub(r"[^a-z0-9]+", "-", (title or "").lower()).strip("-")
    prefix = time.strftime("%Y%m%d")
    if len(t) >= 3:
        return f"{prefix}-{t[:36]}-{secrets.token_hex(2)}"
    return f"post-{prefix}-{secrets.token_hex(3)}"


def detect_image_ext(raw_bytes: bytes):
    if raw_bytes.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if raw_bytes.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if raw_bytes.startswith(b"GIF87a") or raw_bytes.startswith(b"GIF89a"):
        return "gif"
    if raw_bytes[:4] == b"RIFF" and raw_bytes[8:12] == b"WEBP":
        return "webp"
    return None


class ApiHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        print(f"[api] {self.address_string()} {format % args}", flush=True)

    def client_ip(self) -> str:
        xff = self.headers.get("X-Forwarded-For", "")
        if xff:
            return xff.split(",")[0].strip()
        xri = self.headers.get("X-Real-IP", "")
        if xri:
            return xri.strip()
        return self.client_address[0] if self.client_address else "0.0.0.0"

    def send_json(self, status: int, payload: dict, extra_headers=None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra_headers:
            for k, v in extra_headers:
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def read_json(self, max_bytes: int = 200_000):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if length <= 0 or length > max_bytes:
            return None
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception:
            return None

    def extract_admin_token(self) -> str:
        auth = self.headers.get("Authorization", "")
        if auth.lower().startswith("bearer "):
            return auth[7:].strip()
        cookie_hdr = self.headers.get("Cookie", "")
        if cookie_hdr:
            c = SimpleCookie()
            try:
                c.load(cookie_hdr)
                if "agentpcb_admin" in c:
                    return c["agentpcb_admin"].value
            except Exception:
                pass
        return ""

    def require_admin(self) -> bool:
        token = self.extract_admin_token()
        with DB_LOCK:
            conn = get_conn()
            try:
                secret = get_setting(conn, "admin_session_secret", "")
            finally:
                conn.close()
        if not verify_session_token(token, secret):
            self.send_json(401, {"ok": False, "error": "Unauthorized"})
            return False
        return True

    def is_https_request(self) -> bool:
        return self.headers.get("X-Forwarded-Proto", "").lower() == "https"

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)

        if path == "/api/health":
            with DB_LOCK:
                conn = get_conn()
                try:
                    v_cnt = conn.execute("SELECT COUNT(*) FROM votes").fetchone()[0]
                    c_cnt = conn.execute("SELECT COUNT(*) FROM comments").fetchone()[0]
                    s_cnt = conn.execute("SELECT COUNT(*) FROM submissions").fetchone()[0]
                    a_cnt = conn.execute("SELECT COUNT(*) FROM articles WHERE status = 'published'").fetchone()[0]
                finally:
                    conn.close()
            self.send_json(
                200,
                {"ok": True, "votes": v_cnt, "comments": c_cnt, "submissions": s_cnt, "articles": a_cnt},
            )
            return

        if path == "/api/summary":
            voter = hash_ip(self.client_ip())
            with DB_LOCK:
                conn = get_conn()
                try:
                    vote_rows = conn.execute(
                        "SELECT item_id, vote, COUNT(*) AS cnt FROM votes GROUP BY item_id, vote"
                    ).fetchall()
                    votes = {}
                    for r in vote_rows:
                        item = votes.setdefault(r["item_id"], {"up": 0, "down": 0})
                        item[r["vote"]] = r["cnt"]

                    my_rows = conn.execute(
                        "SELECT item_id, vote FROM votes WHERE voter_hash = ?", (voter,)
                    ).fetchall()
                    my_votes = {r["item_id"]: r["vote"] for r in my_rows}

                    cc_rows = conn.execute(
                        "SELECT item_id, COUNT(*) AS cnt FROM comments GROUP BY item_id"
                    ).fetchall()
                    comment_counts = {r["item_id"]: r["cnt"] for r in cc_rows}

                    recent_rows = conn.execute(
                        "SELECT id, item_id, author, tag, body, is_editorial, created_at FROM comments ORDER BY created_at DESC, id DESC LIMIT 12"
                    ).fetchall()
                    recent_comments = [dict(r) for r in recent_rows]

                    sub_count = conn.execute("SELECT COUNT(*) FROM submissions").fetchone()[0]
                    profile = get_public_profile(conn)
                finally:
                    conn.close()

            self.send_json(
                200,
                {
                    "ok": True,
                    "votes": votes,
                    "my_votes": my_votes,
                    "comment_counts": comment_counts,
                    "recent_comments": recent_comments,
                    "submission_count": sub_count,
                    "profile": profile,
                },
            )
            return

        if path == "/api/comments":
            item_id = (qs.get("item_id", ["all"])[0] or "all").strip()
            try:
                limit = max(1, min(50, int(qs.get("limit", ["25"])[0])))
            except ValueError:
                limit = 25

            with DB_LOCK:
                conn = get_conn()
                try:
                    if item_id == "all":
                        rows = conn.execute(
                            "SELECT id, item_id, author, tag, body, is_editorial, created_at FROM comments ORDER BY created_at DESC, id DESC LIMIT ?",
                            (limit,),
                        ).fetchall()
                    else:
                        if not ITEM_ID_RE.match(item_id):
                            self.send_json(400, {"ok": False, "error": "Invalid item_id"})
                            return
                        rows = conn.execute(
                            "SELECT id, item_id, author, tag, body, is_editorial, created_at FROM comments WHERE item_id = ? ORDER BY is_editorial DESC, created_at DESC, id DESC LIMIT ?",
                            (item_id, limit),
                        ).fetchall()
                finally:
                    conn.close()
            self.send_json(200, {"ok": True, "comments": [dict(r) for r in rows]})
            return

        # Public Articles List
        if path == "/api/articles":
            category = (qs.get("category", ["all"])[0] or "all").strip()
            try:
                limit = max(1, min(100, int(qs.get("limit", ["50"])[0])))
            except ValueError:
                limit = 50

            with DB_LOCK:
                conn = get_conn()
                try:
                    if category != "all" and category in ALLOWED_ARTICLE_CATS:
                        rows = conn.execute(
                            """
                            SELECT id, slug, title, summary, category, tags, cover_url, source_url,
                                   is_pinned, views, created_at, updated_at
                            FROM articles
                            WHERE status = 'published' AND category = ?
                            ORDER BY is_pinned DESC, created_at DESC, id DESC
                            LIMIT ?
                            """,
                            (category, limit),
                        ).fetchall()
                    else:
                        rows = conn.execute(
                            """
                            SELECT id, slug, title, summary, category, tags, cover_url, source_url,
                                   is_pinned, views, created_at, updated_at
                            FROM articles
                            WHERE status = 'published'
                            ORDER BY is_pinned DESC, created_at DESC, id DESC
                            LIMIT ?
                            """,
                            (limit,),
                        ).fetchall()
                    profile = get_public_profile(conn)
                finally:
                    conn.close()
            self.send_json(200, {"ok": True, "articles": [dict(r) for r in rows], "profile": profile})
            return

        # Public Single Article by slug
        if path.startswith("/api/articles/"):
            slug = path[len("/api/articles/"):].strip().strip("/")
            if not SLUG_RE.match(slug):
                self.send_json(400, {"ok": False, "error": "Invalid slug"})
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    row = conn.execute(
                        "SELECT * FROM articles WHERE slug = ? AND status = 'published'",
                        (slug,),
                    ).fetchone()
                    if not row:
                        self.send_json(404, {"ok": False, "error": "Article not found"})
                        return
                    conn.execute("UPDATE articles SET views = views + 1 WHERE id = ?", (row["id"],))
                    conn.commit()
                    article = dict(row)
                    article["views"] = article["views"] + 1
                    profile = get_public_profile(conn)
                finally:
                    conn.close()
            self.send_json(200, {"ok": True, "article": article, "profile": profile})
            return

        # Admin: Check Session & Profile
        if path == "/api/admin/me":
            if not self.require_admin():
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    profile = get_public_profile(conn)
                    pub_cnt = conn.execute("SELECT COUNT(*) FROM articles WHERE status='published'").fetchone()[0]
                    draft_cnt = conn.execute("SELECT COUNT(*) FROM articles WHERE status='draft'").fetchone()[0]
                    comm_cnt = conn.execute("SELECT COUNT(*) FROM comments").fetchone()[0]
                    sub_cnt = conn.execute("SELECT COUNT(*) FROM submissions").fetchone()[0]
                finally:
                    conn.close()
            self.send_json(
                200,
                {
                    "ok": True,
                    "profile": profile,
                    "stats": {
                        "published": pub_cnt,
                        "drafts": draft_cnt,
                        "comments": comm_cnt,
                        "submissions": sub_cnt,
                    },
                },
            )
            return

        # Admin: List All Articles (Published + Drafts)
        if path == "/api/admin/articles":
            if not self.require_admin():
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    rows = conn.execute(
                        "SELECT * FROM articles ORDER BY is_pinned DESC, updated_at DESC, id DESC"
                    ).fetchall()
                finally:
                    conn.close()
            self.send_json(200, {"ok": True, "articles": [dict(r) for r in rows]})
            return

        # Admin: List Comments & Submissions for Moderation
        if path == "/api/admin/community":
            if not self.require_admin():
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    comments = [
                        dict(r)
                        for r in conn.execute(
                            "SELECT id, item_id, author, tag, body, is_editorial, created_at FROM comments ORDER BY created_at DESC, id DESC LIMIT 100"
                        ).fetchall()
                    ]
                    submissions = [
                        dict(r)
                        for r in conn.execute(
                            "SELECT id, name, category, price, url, note, author, created_at FROM submissions ORDER BY created_at DESC, id DESC LIMIT 100"
                        ).fetchall()
                    ]
                finally:
                    conn.close()
            self.send_json(200, {"ok": True, "comments": comments, "submissions": submissions})
            return

        self.send_json(404, {"ok": False, "error": "Not found"})

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        ip = self.client_ip()
        voter = hash_ip(ip)

        # Admin Logout (no body required)
        if path == "/api/admin/logout":
            cookie_val = "agentpcb_admin=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax"
            if self.is_https_request():
                cookie_val += "; Secure"
            self.send_json(200, {"ok": True}, extra_headers=[("Set-Cookie", cookie_val)])
            return

        # Admin Upload needs larger max_bytes (8.5 MB for base64 of <=6 MB image)
        max_body = 9 * 1024 * 1024 if path == "/api/admin/upload" else 250_000
        data = self.read_json(max_bytes=max_body)
        if not isinstance(data, dict):
            self.send_json(400, {"ok": False, "error": "Invalid JSON body"})
            return

        # Admin Login
        if path == "/api/admin/login":
            if not check_rate_limit(f"admin_login:{voter}", 10, 600):
                self.send_json(429, {"ok": False, "error": "登录尝试过多，请 10 分钟后再试。"})
                return
            password = str(data.get("password", ""))
            with DB_LOCK:
                conn = get_conn()
                try:
                    salt = get_setting(conn, "admin_pass_salt", "")
                    pw_hash = get_setting(conn, "admin_pass_hash", "")
                    secret = get_setting(conn, "admin_session_secret", "")
                    profile = get_public_profile(conn)
                finally:
                    conn.close()
            if not salt or not pw_hash or not hmac.compare_digest(pbkdf2_hash(password, salt), pw_hash):
                self.send_json(401, {"ok": False, "error": "管理密码不正确"})
                return
            token = make_session_token(secret)
            cookie_val = f"agentpcb_admin={token}; Path=/; Max-Age={SESSION_TTL_SEC}; HttpOnly; SameSite=Lax"
            if self.is_https_request():
                cookie_val += "; Secure"
            self.send_json(
                200,
                {"ok": True, "token": token, "profile": profile},
                extra_headers=[("Set-Cookie", cookie_val)],
            )
            return

        # Admin Create Article
        if path == "/api/admin/articles":
            if not self.require_admin():
                return
            title = clean_text(data.get("title", ""), 140)
            content = clean_multiline(data.get("content", ""), 120_000)
            if len(title) < 2 or len(content) < 5:
                self.send_json(400, {"ok": False, "error": "标题至少 2 个字，正文至少 5 个字。"})
                return
            summary = clean_text(data.get("summary", ""), 260)
            if not summary:
                plain = re.sub(r"[#*>`_\[\]()!]", "", content)
                summary = clean_text(plain, 140)
            category = str(data.get("category", "note")).strip()
            if category not in ALLOWED_ARTICLE_CATS:
                category = "note"
            tags = clean_text(data.get("tags", ""), 120)
            cover_url = clean_url(data.get("cover_url", ""), 400)
            source_url = clean_url(data.get("source_url", ""), 400)
            status = str(data.get("status", "published")).strip()
            if status not in ALLOWED_ARTICLE_STATUS:
                status = "published"
            is_pinned = 1 if data.get("is_pinned") else 0
            slug = make_slug(str(data.get("slug", "")), title)
            now = int(time.time())

            with DB_LOCK:
                conn = get_conn()
                try:
                    # Ensure unique slug
                    if conn.execute("SELECT 1 FROM articles WHERE slug = ?", (slug,)).fetchone():
                        slug = f"{slug[:64]}-{secrets.token_hex(2)}"
                    cur = conn.execute(
                        """
                        INSERT INTO articles
                        (slug, title, summary, content, category, tags, cover_url, source_url, status, is_pinned, views, created_at, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
                        """,
                        (slug, title, summary, content, category, tags, cover_url, source_url, status, is_pinned, now, now),
                    )
                    art_id = cur.lastrowid
                    conn.commit()
                    row = conn.execute("SELECT * FROM articles WHERE id = ?", (art_id,)).fetchone()
                finally:
                    conn.close()
            self.send_json(201, {"ok": True, "article": dict(row)})
            return

        # Admin Image Upload (base64 data_url)
        if path == "/api/admin/upload":
            if not self.require_admin():
                return
            data_url = str(data.get("data_url", ""))
            m = re.match(r"^data:image/[a-zA-Z0-9.+-]+;base64,(.+)$", data_url, re.DOTALL)
            if not m:
                self.send_json(400, {"ok": False, "error": "仅支持 PNG / JPG / WEBP / GIF 图片上传"})
                return
            try:
                raw_bytes = base64.b64decode(m.group(1), validate=True)
            except Exception:
                self.send_json(400, {"ok": False, "error": "图片编码无效"})
                return
            if len(raw_bytes) == 0 or len(raw_bytes) > MAX_UPLOAD_BYTES:
                self.send_json(400, {"ok": False, "error": "图片大小不能超过 6 MB"})
                return
            ext = detect_image_ext(raw_bytes)
            if not ext:
                self.send_json(400, {"ok": False, "error": "不支持的图片格式（请上传 PNG / JPG / WEBP / GIF）"})
                return
            fname = f"{time.strftime('%Y%m%d')}_{secrets.token_hex(8)}.{ext}"
            os.makedirs(UPLOAD_DIR, exist_ok=True)
            fpath = os.path.join(UPLOAD_DIR, fname)
            with open(fpath, "wb") as f:
                f.write(raw_bytes)
            os.chmod(fpath, 0o644)
            self.send_json(201, {"ok": True, "url": f"/uploads/{fname}"})
            return

        # Basic honeypot check for public endpoints
        if data.get("website"):
            self.send_json(200, {"ok": True})
            return

        if path == "/api/vote":
            if not check_rate_limit(f"vote:{voter}", 40, 60):
                self.send_json(429, {"ok": False, "error": "Too many requests"})
                return
            item_id = str(data.get("item_id", "")).strip()
            vote = str(data.get("vote") or data.get("direction") or "").strip()
            if not ITEM_ID_RE.match(item_id) or vote not in ("up", "down"):
                self.send_json(400, {"ok": False, "error": "Invalid item_id or vote"})
                return

            now = int(time.time())
            with DB_LOCK:
                conn = get_conn()
                try:
                    existing = conn.execute(
                        "SELECT vote FROM votes WHERE item_id = ? AND voter_hash = ?",
                        (item_id, voter),
                    ).fetchone()
                    if existing and existing["vote"] == vote:
                        conn.execute(
                            "DELETE FROM votes WHERE item_id = ? AND voter_hash = ?",
                            (item_id, voter),
                        )
                        user_vote = None
                    else:
                        conn.execute(
                            """
                            INSERT INTO votes (item_id, voter_hash, vote, updated_at)
                            VALUES (?, ?, ?, ?)
                            ON CONFLICT(item_id, voter_hash)
                            DO UPDATE SET vote = excluded.vote, updated_at = excluded.updated_at
                            """,
                            (item_id, voter, vote, now),
                        )
                        user_vote = vote
                    conn.commit()

                    rows = conn.execute(
                        "SELECT vote, COUNT(*) AS cnt FROM votes WHERE item_id = ? GROUP BY vote",
                        (item_id,),
                    ).fetchall()
                    counts = {"up": 0, "down": 0}
                    for r in rows:
                        counts[r["vote"]] = r["cnt"]
                finally:
                    conn.close()

            self.send_json(
                200,
                {
                    "ok": True,
                    "item_id": item_id,
                    "up": counts["up"],
                    "down": counts["down"],
                    "user_vote": user_vote,
                    "my_vote": user_vote,
                },
            )
            return

        if path == "/api/comments":
            if not check_rate_limit(f"comment:{voter}", 8, 600):
                self.send_json(429, {"ok": False, "error": "Posting too fast, please wait a few minutes."})
                return
            item_id = str(data.get("item_id", "general")).strip()
            if item_id != "general" and not ITEM_ID_RE.match(item_id):
                self.send_json(400, {"ok": False, "error": "Invalid item_id"})
                return
            author = clean_text(data.get("author", ""), 32) or "匿名极客"
            tag = str(data.get("tag", "review")).strip()
            if tag not in ALLOWED_TAGS:
                tag = "review"
            body = clean_text(data.get("body", ""), 600)
            if len(body) < 3:
                self.send_json(400, {"ok": False, "error": "Comment must be at least 3 characters."})
                return

            now = int(time.time())
            with DB_LOCK:
                conn = get_conn()
                try:
                    cur = conn.execute(
                        "INSERT INTO comments (item_id, author, tag, body, is_editorial, voter_hash, created_at) VALUES (?, ?, ?, ?, 0, ?, ?)",
                        (item_id, author, tag, body, voter, now),
                    )
                    comment_id = cur.lastrowid
                    conn.commit()
                    total = conn.execute(
                        "SELECT COUNT(*) FROM comments WHERE item_id = ?", (item_id,)
                    ).fetchone()[0]
                finally:
                    conn.close()

            self.send_json(
                201,
                {
                    "ok": True,
                    "comment": {
                        "id": comment_id,
                        "item_id": item_id,
                        "author": author,
                        "tag": tag,
                        "body": body,
                        "is_editorial": 0,
                        "created_at": now,
                    },
                    "item_count": total,
                },
            )
            return

        if path == "/api/submissions":
            if not check_rate_limit(f"submit:{voter}", 5, 600):
                self.send_json(429, {"ok": False, "error": "Too many submissions, please wait."})
                return
            name = clean_text(data.get("name", ""), 80)
            category = str(data.get("category", "compute")).strip()
            if category not in ALLOWED_CATEGORIES:
                category = "other"
            price = clean_text(data.get("price", ""), 40)
            url = clean_url(data.get("url", ""), 200)
            note = clean_text(data.get("note", ""), 500)
            author = clean_text(data.get("author", ""), 32) or "匿名提交"
            if len(name) < 2:
                self.send_json(400, {"ok": False, "error": "Please enter a valid hardware or model name."})
                return

            now = int(time.time())
            with DB_LOCK:
                conn = get_conn()
                try:
                    cur = conn.execute(
                        "INSERT INTO submissions (name, category, price, url, note, author, voter_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                        (name, category, price, url, note, author, voter, now),
                    )
                    sub_id = cur.lastrowid
                    conn.commit()
                finally:
                    conn.close()

            self.send_json(201, {"ok": True, "submission_id": sub_id})
            return

        self.send_json(404, {"ok": False, "error": "Not found"})

    def do_PUT(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if not self.require_admin():
            return

        data = self.read_json(max_bytes=250_000)
        if not isinstance(data, dict):
            self.send_json(400, {"ok": False, "error": "Invalid JSON body"})
            return

        # Update Article by ID
        if path.startswith("/api/admin/articles/"):
            id_str = path[len("/api/admin/articles/"):].strip().strip("/")
            try:
                art_id = int(id_str)
            except ValueError:
                self.send_json(400, {"ok": False, "error": "Invalid article ID"})
                return

            title = clean_text(data.get("title", ""), 140)
            content = clean_multiline(data.get("content", ""), 120_000)
            if len(title) < 2 or len(content) < 5:
                self.send_json(400, {"ok": False, "error": "标题至少 2 个字，正文至少 5 个字。"})
                return
            summary = clean_text(data.get("summary", ""), 260)
            if not summary:
                plain = re.sub(r"[#*>`_\[\]()!]", "", content)
                summary = clean_text(plain, 140)
            category = str(data.get("category", "note")).strip()
            if category not in ALLOWED_ARTICLE_CATS:
                category = "note"
            tags = clean_text(data.get("tags", ""), 120)
            cover_url = clean_url(data.get("cover_url", ""), 400)
            source_url = clean_url(data.get("source_url", ""), 400)
            status = str(data.get("status", "published")).strip()
            if status not in ALLOWED_ARTICLE_STATUS:
                status = "published"
            is_pinned = 1 if data.get("is_pinned") else 0
            now = int(time.time())

            with DB_LOCK:
                conn = get_conn()
                try:
                    existing = conn.execute("SELECT * FROM articles WHERE id = ?", (art_id,)).fetchone()
                    if not existing:
                        self.send_json(404, {"ok": False, "error": "Article not found"})
                        return
                    slug = existing["slug"]
                    raw_slug = str(data.get("slug", "")).strip().lower()
                    if raw_slug and raw_slug != slug and SLUG_RE.match(raw_slug):
                        if not conn.execute("SELECT 1 FROM articles WHERE slug = ? AND id != ?", (raw_slug, art_id)).fetchone():
                            slug = raw_slug
                    conn.execute(
                        """
                        UPDATE articles
                        SET slug=?, title=?, summary=?, content=?, category=?, tags=?,
                            cover_url=?, source_url=?, status=?, is_pinned=?, updated_at=?
                        WHERE id=?
                        """,
                        (slug, title, summary, content, category, tags, cover_url, source_url, status, is_pinned, now, art_id),
                    )
                    conn.commit()
                    row = conn.execute("SELECT * FROM articles WHERE id = ?", (art_id,)).fetchone()
                finally:
                    conn.close()
            self.send_json(200, {"ok": True, "article": dict(row)})
            return

        # Update Personal Profile
        if path == "/api/admin/profile":
            author_name = clean_text(data.get("author_name", ""), 48) or "AgentPCB 主理人"
            author_bio = clean_text(data.get("author_bio", ""), 260)
            wechat_name = clean_text(data.get("wechat_name", ""), 60)
            x_handle = clean_text(data.get("x_handle", ""), 48)
            with DB_LOCK:
                conn = get_conn()
                try:
                    set_setting(conn, "author_name", author_name)
                    set_setting(conn, "author_bio", author_bio)
                    set_setting(conn, "wechat_name", wechat_name)
                    set_setting(conn, "x_handle", x_handle)
                    conn.commit()
                    profile = get_public_profile(conn)
                finally:
                    conn.close()
            self.send_json(200, {"ok": True, "profile": profile})
            return

        # Change Admin Password
        if path == "/api/admin/password":
            cur_pw = str(data.get("current_password", ""))
            new_pw = str(data.get("new_password", "")).strip()
            if len(new_pw) < 6 or len(new_pw) > 80:
                self.send_json(400, {"ok": False, "error": "新密码长度需在 6–80 位之间"})
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    salt = get_setting(conn, "admin_pass_salt", "")
                    pw_hash = get_setting(conn, "admin_pass_hash", "")
                    if not hmac.compare_digest(pbkdf2_hash(cur_pw, salt), pw_hash):
                        self.send_json(400, {"ok": False, "error": "当前密码不正确"})
                        return
                    new_salt = secrets.token_hex(16)
                    new_secret = secrets.token_hex(32)
                    set_setting(conn, "admin_pass_salt", new_salt)
                    set_setting(conn, "admin_pass_hash", pbkdf2_hash(new_pw, new_salt))
                    set_setting(conn, "admin_session_secret", new_secret)
                    conn.commit()
                    new_token = make_session_token(new_secret)
                finally:
                    conn.close()
            cookie_val = f"agentpcb_admin={new_token}; Path=/; Max-Age={SESSION_TTL_SEC}; HttpOnly; SameSite=Lax"
            if self.is_https_request():
                cookie_val += "; Secure"
            self.send_json(200, {"ok": True, "token": new_token}, extra_headers=[("Set-Cookie", cookie_val)])
            return

        self.send_json(404, {"ok": False, "error": "Not found"})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if not self.require_admin():
            return

        if path.startswith("/api/admin/articles/"):
            try:
                art_id = int(path[len("/api/admin/articles/"):].strip().strip("/"))
            except ValueError:
                self.send_json(400, {"ok": False, "error": "Invalid ID"})
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    conn.execute("DELETE FROM articles WHERE id = ?", (art_id,))
                    conn.commit()
                finally:
                    conn.close()
            self.send_json(200, {"ok": True})
            return

        if path.startswith("/api/admin/comments/"):
            try:
                cid = int(path[len("/api/admin/comments/"):].strip().strip("/"))
            except ValueError:
                self.send_json(400, {"ok": False, "error": "Invalid ID"})
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    conn.execute("DELETE FROM comments WHERE id = ?", (cid,))
                    conn.commit()
                finally:
                    conn.close()
            self.send_json(200, {"ok": True})
            return

        if path.startswith("/api/admin/submissions/"):
            try:
                sid = int(path[len("/api/admin/submissions/"):].strip().strip("/"))
            except ValueError:
                self.send_json(400, {"ok": False, "error": "Invalid ID"})
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    conn.execute("DELETE FROM submissions WHERE id = ?", (sid,))
                    conn.commit()
                finally:
                    conn.close()
            self.send_json(200, {"ok": True})
            return

        self.send_json(404, {"ok": False, "error": "Not found"})


def main():
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), ApiHandler)
    print(f"AgentPCB API & CMS Server listening on http://{HOST}:{PORT} (db={DB_PATH})", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
