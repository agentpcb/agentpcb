#!/usr/bin/env python3
"""
AgentPCB Community API Server (Zero-dependency Python 3.9+ & SQLite3)
Handles login-free votes, comments, and hardware/benchmark submissions.
"""

import hashlib
import json
import os
import re
import sqlite3
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

HOST = os.environ.get("API_HOST", "127.0.0.1")
PORT = int(os.environ.get("API_PORT", "38080"))
DB_PATH = os.environ.get("API_DB_PATH", "/var/lib/agentpcb/community.db")
IP_SALT = os.environ.get("API_IP_SALT", "agentpcb-index-v1-salt")

DB_LOCK = threading.Lock()
RATE_LIMIT_LOCK = threading.Lock()
RATE_BUCKETS = {}  # key -> list[timestamps]

ALLOWED_TAGS = {"review", "benchmark", "question", "warning"}
ALLOWED_CATEGORIES = {"compute", "edge", "model", "tool", "other"}
ITEM_ID_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{1,63}$")


def get_conn():
    os.makedirs(os.path.dirname(os.path.abspath(DB_PATH)), exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA synchronous=NORMAL;")
    return conn


def init_db():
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
                """
            )
            # Seed 3 clearly labeled editorial benchmark notes if comments table is empty
            count = conn.execute("SELECT COUNT(*) FROM comments").fetchone()[0]
            if count == 0:
                now = int(time.time())
                editorial_notes = [
                    (
                        "amd-ai-max-395",
                        "AgentPCB 编辑注记",
                        "benchmark",
                        "2026年底实测参考：Strix Halo 128GB 实际内存带宽约 210–220 GB/s。跑 Qwen3-30B-A3B (MoE) 非常快（约 85–100 tok/s），但跑 70B 稠密模型仅约 5–6 tok/s，买前一定要分清 MoE 与稠密模型差异。",
                        1,
                        "editorial",
                        now - 7200,
                    ),
                    (
                        "qwen3-30b-a3b",
                        "AgentPCB Editorial",
                        "benchmark",
                        "Why Qwen3-30B-A3B is the 2026 local sweet spot: ~17 GB Q4 footprint fits 24GB GPUs and 128GB mini-PCs, while only 3.3B active parameters per token keep decode speed near 3B-class models.",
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


class ApiHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        # Compact structured log to stdout for journald
        print(f"[api] {self.address_string()} {format % args}", flush=True)

    def client_ip(self) -> str:
        xff = self.headers.get("X-Forwarded-For", "")
        if xff:
            return xff.split(",")[0].strip()
        xri = self.headers.get("X-Real-IP", "")
        if xri:
            return xri.strip()
        return self.client_address[0] if self.client_address else "0.0.0.0"

    def send_json(self, status: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def read_json(self, max_bytes: int = 16384):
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
                finally:
                    conn.close()
            self.send_json(200, {"ok": True, "votes": v_cnt, "comments": c_cnt, "submissions": s_cnt})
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

        self.send_json(404, {"ok": False, "error": "Not found"})

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        ip = self.client_ip()
        voter = hash_ip(ip)

        data = self.read_json()
        if not isinstance(data, dict):
            self.send_json(400, {"ok": False, "error": "Invalid JSON body"})
            return

        # Basic honeypot check
        if data.get("website"):
            self.send_json(200, {"ok": True})
            return

        if path == "/api/vote":
            if not check_rate_limit(f"vote:{voter}", 40, 60):
                self.send_json(429, {"ok": False, "error": "Too many requests"})
                return
            item_id = str(data.get("item_id", "")).strip()
            vote = str(data.get("vote", "")).strip()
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
                        # Toggle off when clicking the same vote again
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

            self.send_json(200, {"ok": True, "item_id": item_id, "up": counts["up"], "down": counts["down"], "user_vote": user_vote})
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
            url = clean_text(data.get("url", ""), 200)
            note = clean_text(data.get("note", ""), 500)
            author = clean_text(data.get("author", ""), 40) or "Community"
            if len(name) < 2:
                self.send_json(400, {"ok": False, "error": "Name is required."})
                return

            now = int(time.time())
            with DB_LOCK:
                conn = get_conn()
                try:
                    conn.execute(
                        "INSERT INTO submissions (name, category, price, url, note, author, voter_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                        (name, category, price, url, note, author, voter, now),
                    )
                    conn.commit()
                    total = conn.execute("SELECT COUNT(*) FROM submissions").fetchone()[0]
                finally:
                    conn.close()

            self.send_json(201, {"ok": True, "submission_count": total})
            return

        self.send_json(404, {"ok": False, "error": "Not found"})


def main():
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), ApiHandler)
    print(f"AgentPCB API server listening on http://{HOST}:{PORT} (db={DB_PATH})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
