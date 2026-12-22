import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { LOCALES, PAGES } from '../src/content/site-data.mjs';
import { INDEX_ITEMS, MATCHER_MODELS, PK_PRESETS } from '../src/content/index-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_ORIGIN = 'https://agentpcb.com';

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function hashContent(content) {
  return crypto.createHash('sha256').update(content).digest('hex').slice(0, 8);
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

const ICONS = {
  arrowRight: `<svg class="arrow-right" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8h9"/><path d="M8.5 3.5L13 8l-4.5 4.5"/></svg>`,
  sun: `<svg data-icon-sun viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.5"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/></svg>`,
  moon: `<svg data-icon-moon viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.2 12.6A6.5 6.5 0 0 1 7.4 3.8a6.5 6.5 0 1 0 8.8 8.8Z"/></svg>`,
  github: `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M10 2a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 10 2Z"/></svg>`,
  menu: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 6h13M3.5 10h13M3.5 14h13"/></svg>`,
  chevronDown: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>`,
  close: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>`,
};

function renderHeader(locale, currentUrl, altUrl) {
  const homeHref = locale.prefix ? `${locale.prefix}/` : '/';
  const navItems = locale.nav
    .map((item) => {
      const isCurrent =
        !item.match.includes('#') &&
        (currentUrl === item.href || (item.match !== '/' && currentUrl.startsWith(item.match)));
      return `<a class="nav-link" href="${item.href}"${isCurrent ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
    })
    .join('');

  const mobileNavItems = locale.nav
    .map((item) => {
      return `<li><a href="${item.href}"><span>${escapeHtml(item.label)}</span><span class="mono" aria-hidden="true">→</span></a></li>`;
    })
    .join('');

  return `
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${homeHref}" aria-label="${escapeAttr(locale.siteName)}">
        <img class="brand-mark" src="/mark.svg" alt="" width="28" height="28">
        <span>${escapeHtml(locale.siteName)}</span>
      </a>

      <nav class="nav-links" aria-label="${escapeAttr(locale.ui.menuLabel)}">
        ${navItems}
      </nav>

      <div class="header-actions">
        <a class="util-btn" href="${altUrl}" hreflang="${locale.altLang}" title="Switch language">${escapeHtml(locale.altLabel)}</a>
        <a class="util-btn util-btn-icon" href="https://github.com/agentpcb/agentpcb" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttr(locale.ui.githubLabel)}">${ICONS.github}</a>
        <button type="button" class="util-btn util-btn-icon" data-theme-toggle aria-label="${escapeAttr(locale.ui.toggleTheme)}" aria-pressed="false">
          ${ICONS.sun}${ICONS.moon}
        </button>
        <button type="button" id="mobile-menu-toggle" class="util-btn util-btn-icon menu-toggle" aria-label="${escapeAttr(locale.ui.menuLabel)}" aria-expanded="false" aria-controls="mobile-drawer">
          ${ICONS.menu}
        </button>
      </div>
    </div>
  </header>

  <div id="mobile-drawer" class="mobile-drawer" role="dialog" aria-label="${escapeAttr(locale.ui.menuLabel)}">
    <ul class="mobile-nav-list">
      ${mobileNavItems}
    </ul>
    <div class="mobile-drawer-meta">
      <a class="util-btn" href="${altUrl}" hreflang="${locale.altLang}">${escapeHtml(locale.altLabel)}</a>
      <a class="util-btn" href="https://github.com/agentpcb/agentpcb" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
    </div>
  </div>`;
}

function renderFooter(locale) {
  const homeHref = locale.prefix ? `${locale.prefix}/` : '/';
  const cols = locale.ui.footerCols
    .map(
      (col) => `
      <div class="footer-col">
        <h4>${escapeHtml(col.title)}</h4>
        <ul>
          ${col.links
            .map(
              (l) =>
                `<li><a href="${l.href}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(l.label)}${l.external ? ' ↗' : ''}</a></li>`
            )
            .join('')}
        </ul>
      </div>`
    )
    .join('');

  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand-col">
          <a class="brand" href="${homeHref}">
            <img class="brand-mark" src="/mark.svg" alt="" width="24" height="24">
            <span>${escapeHtml(locale.siteName)}</span>
          </a>
          <p>${escapeHtml(locale.ui.footerDesc)}</p>
        </div>
        <div class="footer-nav-cols">
          ${cols}
        </div>
      </div>
      <div class="footer-bottom">
        <span>${escapeHtml(locale.ui.footerBuilt)}</span>
        <span>agentpcb.com</span>
      </div>
    </div>
  </footer>`;
}

function renderDocument({ locale, metaTitle, description, url, altUrl, bodyHtml, cssFile, jsFile }) {
  const canonical = `${SITE_ORIGIN}${url}`;
  const altCanonical = `${SITE_ORIGIN}${altUrl}`;
  const zhHref = locale.lang === 'zh-CN' ? canonical : altCanonical;
  const enHref = locale.lang === 'en' ? canonical : altCanonical;

  return `<!DOCTYPE html>
<html lang="${locale.lang}" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(metaTitle)}</title>
  <meta name="description" content="${escapeAttr(description)}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="zh-CN" href="${zhHref}">
  <link rel="alternate" hreflang="en" href="${enHref}">
  <link rel="alternate" hreflang="x-default" href="${zhHref}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AgentPCB">
  <meta property="og:title" content="${escapeAttr(metaTitle)}">
  <meta property="og:description" content="${escapeAttr(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE_ORIGIN}/images/esp32-s3-hero.jpg">
  <meta name="twitter:card" content="summary_large_image">

  <script>
    (function () {
      try {
        var saved = localStorage.getItem('agentpcb-theme');
        if (saved === 'dark' || saved === 'light') {
          document.documentElement.setAttribute('data-theme', saved);
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
          document.documentElement.setAttribute('data-theme', 'dark');
        }
      } catch (e) {}
    })();
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;700&family=Space+Grotesk:wght@500;600;700&display=swap" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;700&family=Space+Grotesk:wght@500;600;700&display=swap"></noscript>

  <link rel="stylesheet" href="/assets/${cssFile}">
</head>
<body>
  ${renderHeader(locale, url, altUrl)}
  ${bodyHtml}
  ${renderFooter(locale)}
  <script defer src="/assets/${jsFile}"></script>
</body>
</html>`;
}

function renderIndexHomeBody(code) {
  const isZh = code === 'zh';
  const payload = JSON.stringify({
    items: INDEX_ITEMS,
    models: MATCHER_MODELS,
    presets: PK_PRESETS,
  }).replace(/</g, '\\u003c');

  const t = isZh
    ? {
        eyebrow: 'AGENTPCB INDEX · 2026 Q4 实时参考',
        title: 'AI 硬件算力与本地开源模型实战榜',
        lead: '不讲晦涩术语，用价格、内存带宽与实测出字速度（tok/s）说人话：一眼对比 AMD AI Max+ 395、DGX Spark、Mac Studio、RTX 5090、云端 H200/B200、深圳开源硬件，以及千问 Qwen3 / DeepSeek 等高价值本地开源小模型。',
        cta1: '直达算力总榜',
        cta2: '挑模型测算速度',
        plateLeft: 'LOCAL AI · OPEN HARDWARE',
        plateRight: '24 款热门硬件/模型 · 社区投票',
        kpi: [
          { label: '已收录标的', val: String(INDEX_ITEMS.length), sub: '算力主机 · 边缘板 · 开源模型 · 工具', id: '' },
          { label: '本地甜点组合', val: 'Qwen3 30B-MoE', sub: '仅激活 3.3B · 128G 迷你主机 ~90 tok/s', id: '' },
          { label: '社区实时投票', val: '0', sub: '免登录直投“值 / 偏贵”', id: 'kpi-votes' },
          { label: '实测与讨论', val: '3', sub: '来自社区与编辑实测注记', id: 'kpi-comments' },
        ],
        matcherEyebrow: 'LOCAL MODEL × HARDWARE SPEED MATCHER',
        matcherHeading: '选一个本地开源模型，秒看哪台机器跑得最划算',
        matcherLead: '中国开源小/中模型（如千问 Qwen3-30B-A3B MoE、Qwen3-32B、DeepSeek-R1-32B）正在把昂贵的云端算力拉回桌面。点选下方模型，基于真实内存带宽即时估算各硬件的本地运行速度。',
        matcherHeadTitle: '本地部署速算器（Q4_K_M 量化基准）',
        matcherHeadSub: '公式透明：估算速度 ≈ 有效内存带宽(GB/s) ÷ 每 Token 激活权重(GB)',
        matcherCopy: '复制',
        matcherFootLeft: '注：MoE 模型（如 Qwen3-30B-A3B）需装下全部权重，但生成速度取决于激活参数量（3.3B），因此在 256 GB/s 迷你主机上也能飞快运行。',
        matcherFootRight: '点击任意硬件卡片可看详细优缺点与社区实测',

        lbEyebrow: 'LIVE LEADERBOARD',
        lbHeading: 'AI 硬件、开源开发板与本地模型综合榜',
        lbLead: '支持按赛道筛选、实时搜索、按性价比/带宽/社区赞同排序，点击“PK”可一键两两对比，点击条目可看完整优缺点并免登录留言。',
        tabs: [
          { id: 'all', label: '全部' },
          { id: 'compute', label: '本地主机 & GPU' },
          { id: 'edge', label: '开源 / 深圳边缘硬件' },
          { id: 'model', label: '本地开源模型 (Qwen/DS)' },
          { id: 'tool', label: 'AI 硬件工具' },
        ],
        searchPlaceholder: '搜索 395、5090、千问、ESP32...',
        sorts: [
          { id: 'score', label: '按综合评分' },
          { id: 'value', label: '按性价比优先' },
          { id: 'bandwidth', label: '按内存带宽' },
          { id: 'price_asc', label: '按价格从低到高' },
          { id: 'votes', label: '按社区赞同数' },
        ],
        th: ['#', '项目 / 硬件', '参考价格', '内存 & 带宽', '大白话定位', '综合分', '社区投票 / 操作'],
        shownPrefix: '当前显示',
        shownSuffix: '项 · 数据可免登录实时投票与补充',

        pkEyebrow: 'HEAD-TO-HEAD COMPARE',
        pkHeading: '两两硬核 PK：买前一眼看清差距',
        pkLead: '点选下方热门对决，或在下拉框任选两款硬件/模型对比价格、带宽、千问 Qwen3 估算速度和优缺点，支持一键复制发 X 讨论。',
        pkCopyBtn: '复制 X 对比文案',

        commEyebrow: 'COMMUNITY BENCHMARKS & SUBMISSIONS',
        commHeading: '社区真实留言与硬件提交（免登录）',
        commLead: '不用注册账号——直接留个昵称，晒出你手里 395 / Mac / 4090 / ESP32 的实测 tok/s、避坑提醒，或者推荐我们收录深圳最新开源硬件与小模型。',
        commFormTitle: '发一条实测 / 提问 / 避坑留言',
        commFormSub: '实时写入数据库并同步至对应榜单条目评论区。',
        commItemLabel: '关联硬件 / 模型',
        commAuthorLabel: '你的昵称',
        commAuthorPh: '如：深圳极客 / Alex',
        commTagLabel: '标签',
        commTags: [
          { v: 'benchmark', l: '实测跑分' },
          { v: 'review', l: '选购评价' },
          { v: 'warning', l: '避坑提醒' },
          { v: 'question', l: '选型咨询' },
        ],
        commBodyLabel: '留言内容',
        commBodyPh: '例如：我用 GMKtec 395 128G 跑 Qwen3-30B-A3B 实测 88 tok/s，静音还行但长提示词首字略慢...',
        commSubmitBtn: '立即发布留言',

        subFormTitle: '推荐收录新硬件 / 开源项目 / 纠错',
        subFormSub: '有新出的深圳迷你主机、ESP32 套件、国产小模型或价格变动？直接告诉我们。',
        subNameLabel: '名称',
        subNamePh: '如：微雪 ESP32-S3 语音盒 / 某新款 395 主机',
        subCatLabel: '分类',
        subPriceLabel: '参考价格',
        subPricePh: '如：¥199 或 $299',
        subUrlLabel: '项目 / 官网链接（选填）',
        subNoteLabel: '推荐理由或实测数据',
        subNotePh: '写清配置、实测速度或为什么值得上榜...',
        subBtn: '提交给榜单',

        drawerCommentsTitle: '该条目实测与讨论',
        drawerPostBtn: '发布到该条目',
        docsTitle: '也在关注 AI + KiCad 开源硬件工程？',
        docsLead: 'AgentPCB 原有的 KiCad 集成文档、ESP32-S3 规则包、参考开发板与构建日志全部完整保留。',
        docsCta1: '进入工程文档',
        docsCta2: 'ESP32-S3 规则包',
      }
    : {
        eyebrow: 'AGENTPCB INDEX · Q4 2026 LIVE BENCHMARKS',
        title: 'AI Hardware, Compute & Local Open-Model Index',
        lead: 'Skip academic jargon. Compare AMD AI Max+ 395, NVIDIA DGX Spark, Mac Studio, RTX 5090, cloud H200/B200, Shenzhen maker boards, and high-value local open models like Qwen3 & DeepSeek by real price, memory bandwidth, and estimated tok/s.',
        cta1: 'Explore Full Index',
        cta2: 'Run Speed Matcher',
        plateLeft: 'LOCAL AI · OPEN HARDWARE',
        plateRight: '24 Curated Entries · Live Votes',
        kpi: [
          { label: 'Indexed Entries', val: String(INDEX_ITEMS.length), sub: 'Compute · Edge · Open Models · Tools', id: '' },
          { label: '2026 Local Sweet Spot', val: 'Qwen3 30B-MoE', sub: '3.3B active · ~90 tok/s on 128GB mini-PC', id: '' },
          { label: 'Live Community Votes', val: '0', sub: 'Login-free Worth It / Skip tally', id: 'kpi-votes' },
          { label: 'Benchmarks & Notes', val: '3', sub: 'Editorial + community field reports', id: 'kpi-comments' },
        ],
        matcherEyebrow: 'LOCAL MODEL × HARDWARE SPEED MATCHER',
        matcherHeading: 'Pick a local open model — see which hardware runs it best',
        matcherLead: 'Compact open-weight models—especially China’s Qwen3-30B-A3B MoE, Qwen3-32B, and DeepSeek-R1-32B—unlock serious private AI on desktop hardware. Select a model to calculate real bandwidth-based decode speeds.',
        matcherHeadTitle: 'Local Inference Speed Estimator (Q4_K_M)',
        matcherHeadSub: 'Transparent math: Decode tok/s ≈ Effective Memory Bandwidth (GB/s) ÷ Active Weights (GB)',
        matcherCopy: 'Copy',
        matcherFootLeft: 'Note: Sparse MoE models (like Qwen3-30B-A3B) require full weight capacity in RAM, yet decode at 3.3B speed—making 256 GB/s mini-PCs dramatically faster than on dense 32B/70B.',
        matcherFootRight: 'Click any hardware card for full trade-offs & field comments',

        lbEyebrow: 'LIVE LEADERBOARD',
        lbHeading: 'AI Compute, Open Maker Kits & Local Models',
        lbLead: 'Filter by track, search instantly, sort by value or memory bandwidth, click PK for head-to-head comparison, or click any row for plain-English verdicts and login-free discussion.',
        tabs: [
          { id: 'all', label: 'All' },
          { id: 'compute', label: 'Local Compute & GPU' },
          { id: 'edge', label: 'Edge & Maker Kits' },
          { id: 'model', label: 'Local Open Models' },
          { id: 'tool', label: 'AI EDA Tools' },
        ],
        searchPlaceholder: 'Search 395, 5090, Qwen3, ESP32...',
        sorts: [
          { id: 'score', label: 'Sort by Overall Score' },
          { id: 'value', label: 'Sort by Value Score' },
          { id: 'bandwidth', label: 'Sort by Bandwidth' },
          { id: 'price_asc', label: 'Price: Low to High' },
          { id: 'votes', label: 'Most Community Upvotes' },
        ],
        th: ['#', 'Hardware / Model', 'Ref Price', 'Memory & BW', 'Plain-English Fit', 'Score', 'Vote / Actions'],
        shownPrefix: 'Showing',
        shownSuffix: 'entries · Login-free community voting enabled',

        pkEyebrow: 'HEAD-TO-HEAD COMPARE',
        pkHeading: 'Side-by-Side PK: Spot the Real Trade-Offs',
        pkLead: 'Pick a popular matchup below or select any two entries to compare price, bandwidth, estimated Qwen3 speed, and pros—then copy a ready-to-share summary for X.',
        pkCopyBtn: 'Copy Summary for X',

        commEyebrow: 'COMMUNITY BENCHMARKS & SUBMISSIONS',
        commHeading: 'Field Notes & Hardware Submissions (No Sign-Up)',
        commLead: 'Share your measured tok/s on AI Max+ 395, Mac Studio, RTX 4090/5090, or ESP32—ask buying questions, or submit a new Shenzhen kit or local model for the index.',
        commFormTitle: 'Post a Field Note or Question',
        commFormSub: 'Saved immediately to our live SQLite database and linked to the item.',
        commItemLabel: 'Related Hardware / Model',
        commAuthorLabel: 'Your Handle',
        commAuthorPh: 'e.g. local_builder',
        commTagLabel: 'Tag',
        commTags: [
          { v: 'benchmark', l: 'Benchmark' },
          { v: 'review', l: 'Review' },
          { v: 'warning', l: 'Heads-up' },
          { v: 'question', l: 'Question' },
        ],
        commBodyLabel: 'Comment',
        commBodyPh: 'e.g. Measured ~92 tok/s on Qwen3-30B-A3B Q4 on my 128GB Strix Halo box...',
        commSubmitBtn: 'Post Comment',

        subFormTitle: 'Submit Hardware, Open Project, or Price Fix',
        subFormSub: 'Spotted a new mini-PC, Shenzhen devkit, open model, or updated price?',
        subNameLabel: 'Name',
        subNamePh: 'e.g. Minisforum MS-S1 Max 128GB',
        subCatLabel: 'Category',
        subPriceLabel: 'Reference Price',
        subPricePh: 'e.g. $299 or $2.40/hr',
        subUrlLabel: 'Project / Product URL (optional)',
        subNoteLabel: 'Why add it / measured tok/s',
        subNotePh: 'Share key specs, real-world numbers, or pricing notes...',
        subBtn: 'Submit to Index',

        drawerCommentsTitle: 'Item Notes & Benchmarks',
        drawerPostBtn: 'Post on This Item',
        docsTitle: 'Also exploring AI + KiCad hardware workflows?',
        docsLead: 'All original AgentPCB KiCad integration docs, ESP32-S3 rule specifications, and build logs remain fully available.',
        docsCta1: 'Open Engineering Docs',
        docsCta2: 'ESP32-S3 Rules',
      };

  const docsHref = isZh ? '/docs/' : '/en/docs/';
  const rulesHref = isZh ? '/rules/esp32-s3.html' : '/en/rules/esp32-s3.html';

  return `
  <main id="main-content">
    <section class="index-hero">
      <div class="container">
        <div class="index-hero-top">
          <div>
            <span class="eyebrow">${escapeHtml(t.eyebrow)}</span>
            <h1 class="index-hero-title">${escapeHtml(t.title)}</h1>
            <p class="index-hero-lead">${escapeHtml(t.lead)}</p>
            <div class="hero-actions" style="margin-bottom:0;">
              <a class="btn btn-primary" href="#leaderboard">${escapeHtml(t.cta1)} ${ICONS.arrowRight}</a>
              <a class="btn btn-secondary" href="#matcher">${escapeHtml(t.cta2)}</a>
            </div>
          </div>

          <figure class="hero-visual-plate" style="margin:0;">
            <div class="hero-visual-frame">
              <picture>
                <source srcset="/images/esp32-s3-hero.webp" type="image/webp">
                <img src="/images/esp32-s3-hero.jpg" alt="AgentPCB hardware photography" width="1344" height="756" fetchpriority="high">
              </picture>
            </div>
            <figcaption class="hero-plate-caption">
              <strong>${escapeHtml(t.plateLeft)}</strong>
              <span>${escapeHtml(t.plateRight)}</span>
            </figcaption>
          </figure>
        </div>

        <div class="index-kpi-strip">
          ${t.kpi
            .map(
              (k) => `
            <div class="index-kpi">
              <span class="index-kpi-label">${escapeHtml(k.label)}</span>
              <span class="index-kpi-val"${k.id ? ` id="${k.id}"` : ''}>${escapeHtml(k.val)}</span>
              <span class="index-kpi-sub">${escapeHtml(k.sub)}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section id="matcher" class="page-section page-section-alt">
      <div class="container">
        <div class="section-header reveal">
          <div>
            <span class="eyebrow">${escapeHtml(t.matcherEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(t.matcherHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(t.matcherLead)}</p>
        </div>

        <div id="local-matcher" class="matcher-shell reveal">
          <div class="matcher-head">
            <div class="matcher-head-meta">
              <strong>${escapeHtml(t.matcherHeadTitle)}</strong>
              <span>${escapeHtml(t.matcherHeadSub)}</span>
            </div>
          </div>

          <div id="matcher-model-tabs" class="matcher-model-tabs" role="tablist">
            ${MATCHER_MODELS.map(
              (m, i) => `
              <button type="button" class="matcher-model-btn${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-matcher-model="${escapeAttr(m.id)}">
                ${escapeHtml(m.name)}
              </button>`
            ).join('')}
          </div>

          <div class="matcher-model-summary">
            <p id="matcher-model-note" class="matcher-model-note"></p>
            <div class="matcher-ollama-chip">
              <span id="matcher-ollama-text">${escapeHtml(MATCHER_MODELS[0].ollama)}</span>
              <button type="button" id="matcher-ollama-copy">${escapeHtml(t.matcherCopy)}</button>
            </div>
          </div>

          <div id="matcher-results" class="matcher-results"></div>

          <div class="matcher-foot">
            <span>${escapeHtml(t.matcherFootLeft)}</span>
            <span>${escapeHtml(t.matcherFootRight)}</span>
          </div>
        </div>
      </div>
    </section>

    <section id="leaderboard" class="page-section">
      <div class="container">
        <div class="section-header reveal">
          <div>
            <span class="eyebrow">${escapeHtml(t.lbEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(t.lbHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(t.lbLead)}</p>
        </div>

        <div class="lb-controls">
          <div id="lb-tabs" class="lb-tabs" role="tablist">
            ${t.tabs
              .map(
                (tab, idx) =>
                  `<button type="button" class="lb-tab${idx === 0 ? ' is-active' : ''}" data-lb-cat="${escapeAttr(tab.id)}">${escapeHtml(tab.label)}</button>`
              )
              .join('')}
          </div>

          <div class="lb-right-tools">
            <input id="lb-search" class="lb-search" type="search" placeholder="${escapeAttr(t.searchPlaceholder)}" aria-label="${escapeAttr(t.searchPlaceholder)}">
            <select id="lb-sort" class="lb-select" aria-label="Sort">
              ${t.sorts.map((s) => `<option value="${escapeAttr(s.id)}">${escapeHtml(s.label)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div style="margin-bottom:0.75rem;font-family:var(--font-mono);font-size:0.76rem;color:var(--ink-muted);">
          ${escapeHtml(t.shownPrefix)} <strong id="lb-visible-count" style="color:var(--ink-primary);">${INDEX_ITEMS.length}</strong> ${escapeHtml(t.shownSuffix)}
        </div>

        <div class="lb-table-wrap">
          <table class="lb-table">
            <thead>
              <tr>${t.th.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
            </thead>
            <tbody id="lb-tbody"></tbody>
          </table>
        </div>

        <div id="lb-mobile-list" class="lb-mobile-list"></div>
      </div>
    </section>

    <section id="compare" class="page-section page-section-alt">
      <div class="container">
        <div class="section-header reveal">
          <div>
            <span class="eyebrow">${escapeHtml(t.pkEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(t.pkHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(t.pkLead)}</p>
        </div>

        <div id="pk-presets" class="pk-preset-row">
          ${PK_PRESETS.map(
            (p, idx) => `
            <button type="button" class="pk-preset-btn${idx === 0 ? ' is-active' : ''}" data-pk-preset data-a="${escapeAttr(p.a)}" data-b="${escapeAttr(p.b)}">
              ${escapeHtml(isZh ? p.labelZh : p.labelEn)}
            </button>`
          ).join('')}
        </div>

        <div class="pk-board reveal">
          <div class="pk-selectors">
            <select id="pk-select-a" class="field-select" aria-label="Item A"></select>
            <span class="pk-vs-badge">VS</span>
            <select id="pk-select-b" class="field-select" aria-label="Item B"></select>
          </div>
          <div id="pk-grid" class="pk-grid"></div>
          <div class="pk-footer">
            <span id="pk-summary-line" class="mono" style="font-size:0.78rem;color:var(--ink-secondary);"></span>
            <button type="button" id="pk-copy-x" class="btn btn-secondary" style="padding:0.5rem 0.95rem;font-size:0.84rem;">${escapeHtml(t.pkCopyBtn)}</button>
          </div>
        </div>
      </div>
    </section>

    <section id="community" class="page-section">
      <div class="container">
        <div class="section-header reveal">
          <div>
            <span class="eyebrow">${escapeHtml(t.commEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(t.commHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(t.commLead)}</p>
        </div>

        <div class="community-grid">
          <div>
            <div id="community-feed" class="comment-feed"></div>
          </div>

          <div style="display:flex;flex-direction:column;gap:1.25rem;">
            <form id="community-comment-form" class="form-panel">
              <h3>${escapeHtml(t.commFormTitle)}</h3>
              <p class="form-panel-sub">${escapeHtml(t.commFormSub)}</p>
              <input type="text" name="website" tabindex="-1" autocomplete="off" style="display:none;">
              <div class="field-group">
                <label for="comment-item-select">${escapeHtml(t.commItemLabel)}</label>
                <select id="comment-item-select" name="item_id" class="field-select"></select>
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="comment-author">${escapeHtml(t.commAuthorLabel)}</label>
                  <input id="comment-author" name="author" class="field-input" maxlength="32" placeholder="${escapeAttr(t.commAuthorPh)}">
                </div>
                <div class="field-group">
                  <label for="comment-tag">${escapeHtml(t.commTagLabel)}</label>
                  <select id="comment-tag" name="tag" class="field-select">
                    ${t.commTags.map((tg) => `<option value="${escapeAttr(tg.v)}">${escapeHtml(tg.l)}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="field-group">
                <label for="comment-body">${escapeHtml(t.commBodyLabel)}</label>
                <textarea id="comment-body" name="body" class="field-textarea" maxlength="600" required placeholder="${escapeAttr(t.commBodyPh)}"></textarea>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">${escapeHtml(t.commSubmitBtn)}</button>
              <div id="community-comment-status" class="form-status" aria-live="polite"></div>
            </form>

            <form id="submission-form" class="form-panel">
              <h3>${escapeHtml(t.subFormTitle)}</h3>
              <p class="form-panel-sub">${escapeHtml(t.subFormSub)}</p>
              <input type="text" name="website" tabindex="-1" autocomplete="off" style="display:none;">
              <div class="field-group">
                <label for="sub-name">${escapeHtml(t.subNameLabel)}</label>
                <input id="sub-name" name="name" class="field-input" maxlength="80" required placeholder="${escapeAttr(t.subNamePh)}">
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="sub-cat">${escapeHtml(t.subCatLabel)}</label>
                  <select id="sub-cat" name="category" class="field-select">
                    <option value="compute">${isZh ? '本地主机 / GPU' : 'Compute / GPU'}</option>
                    <option value="edge">${isZh ? '开源 / 边缘硬件' : 'Edge / Maker Kit'}</option>
                    <option value="model">${isZh ? '本地开源模型' : 'Local Open Model'}</option>
                    <option value="tool">${isZh ? 'AI 硬件工具' : 'AI Hardware Tool'}</option>
                  </select>
                </div>
                <div class="field-group">
                  <label for="sub-price">${escapeHtml(t.subPriceLabel)}</label>
                  <input id="sub-price" name="price" class="field-input" maxlength="40" placeholder="${escapeAttr(t.subPricePh)}">
                </div>
              </div>
              <div class="field-group">
                <label for="sub-url">${escapeHtml(t.subUrlLabel)}</label>
                <input id="sub-url" name="url" class="field-input" maxlength="200" placeholder="https://...">
              </div>
              <div class="field-group">
                <label for="sub-note">${escapeHtml(t.subNoteLabel)}</label>
                <textarea id="sub-note" name="note" class="field-textarea" maxlength="500" placeholder="${escapeAttr(t.subNotePh)}"></textarea>
              </div>
              <button type="submit" class="btn btn-secondary" style="width:100%;">${escapeHtml(t.subBtn)}</button>
              <div id="submission-status" class="form-status" aria-live="polite"></div>
            </form>
          </div>
        </div>
      </div>
    </section>

    <section class="page-section page-section-alt">
      <div class="container closing-band reveal">
        <div>
          <h2>${escapeHtml(t.docsTitle)}</h2>
          <p>${escapeHtml(t.docsLead)}</p>
        </div>
        <div class="hero-actions" style="margin-bottom:0;">
          <a class="btn btn-primary" href="${docsHref}">${escapeHtml(t.docsCta1)} ${ICONS.arrowRight}</a>
          <a class="btn btn-secondary" href="${rulesHref}">${escapeHtml(t.docsCta2)}</a>
        </div>
      </div>
    </section>
  </main>

  <!-- Item Deep Dive & Per-Item Comments Slide-Over Drawer -->
  <div id="detail-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Details">
    <div class="detail-drawer">
      <div class="drawer-top">
        <span class="mono" style="font-size:0.74rem;color:var(--accent-copper);text-transform:uppercase;">AgentPCB Index · Deep Dive</span>
        <button type="button" id="detail-close-btn" class="util-btn util-btn-icon" aria-label="Close">${ICONS.close}</button>
      </div>
      <div id="detail-drawer-body" style="display:flex;flex-direction:column;gap:1.15rem;"></div>

      <div style="border-top:1px solid var(--hairline);padding-top:1.15rem;">
        <h3 style="margin:0 0 0.85rem;font-family:var(--font-display);font-size:1.05rem;">${escapeHtml(t.drawerCommentsTitle)}</h3>
        <div id="drawer-comments-list" class="comment-feed" style="margin-bottom:1.15rem;"></div>
        <form id="drawer-comment-form" class="form-panel" style="padding:1rem 1.1rem;">
          <input type="text" name="website" tabindex="-1" autocomplete="off" style="display:none;">
          <div class="field-row">
            <div class="field-group">
              <label>${escapeHtml(t.commAuthorLabel)}</label>
              <input name="author" class="field-input" maxlength="32" placeholder="${escapeAttr(t.commAuthorPh)}">
            </div>
            <div class="field-group">
              <label>${escapeHtml(t.commTagLabel)}</label>
              <select name="tag" class="field-select">
                ${t.commTags.map((tg) => `<option value="${escapeAttr(tg.v)}">${escapeHtml(tg.l)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field-group">
            <textarea name="body" class="field-textarea" maxlength="600" required placeholder="${escapeAttr(t.commBodyPh)}"></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;padding:0.55rem 1rem;font-size:0.86rem;">${escapeHtml(t.drawerPostBtn)}</button>
          <div id="drawer-comment-status" class="form-status" aria-live="polite"></div>
        </form>
      </div>
    </div>
  </div>

  <script id="index-payload" type="application/json">${payload}</script>`;
}

function renderSidebarGroups(locale, currentUrl) {
  return locale.sidebar
    .map(
      (group) => `
      <div class="sidebar-group">
        <h3 class="sidebar-group-title">${escapeHtml(group.title)}</h3>
        <ul class="sidebar-list">
          ${group.items
            .map(
              (item) =>
                `<li><a href="${item.href}"${item.href === currentUrl ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a></li>`
            )
            .join('')}
        </ul>
      </div>`
    )
    .join('');
}

function renderDocBody(locale, page) {
  const sidebarHtml = renderSidebarGroups(locale, page.url);
  const tocHtml = page.toc?.length
    ? `
    <aside class="docs-toc" aria-label="${escapeAttr(locale.ui.tocTitle)}">
      <h2 class="toc-title">${escapeHtml(locale.ui.tocTitle)}</h2>
      <ul class="toc-list">
        ${page.toc.map((t) => `<li><a href="#${t.id}">${escapeHtml(t.label)}</a></li>`).join('')}
      </ul>
    </aside>`
    : '<div></div>';

  const pagerHtml =
    page.prev || page.next
      ? `
      <nav class="article-pager" aria-label="Pagination">
        ${
          page.prev
            ? `<a class="pager-link" href="${page.prev.href}"><span class="pager-dir">← ${escapeHtml(locale.ui.prev)}</span><span class="pager-title">${escapeHtml(page.prev.label)}</span></a>`
            : ''
        }
        ${
          page.next
            ? `<a class="pager-link is-next" href="${page.next.href}"><span class="pager-dir">${escapeHtml(locale.ui.next)} →</span><span class="pager-title">${escapeHtml(page.next.label)}</span></a>`
            : ''
        }
      </nav>`
      : '';

  return `
  <div class="mobile-docs-nav">
    <div class="container">
      <button type="button" id="mobile-docs-toggle" class="mobile-docs-toggle" aria-expanded="false" aria-controls="mobile-docs-panel">
        <span>${escapeHtml(locale.ui.docsNavLabel)}</span>
        ${ICONS.chevronDown}
      </button>
      <div id="mobile-docs-panel" class="mobile-docs-panel">
        ${sidebarHtml}
      </div>
    </div>
  </div>

  <main id="main-content" class="container docs-shell">
    <aside class="docs-sidebar" aria-label="${escapeAttr(locale.ui.docsNavLabel)}">
      ${sidebarHtml}
    </aside>

    <article class="docs-article">
      <span class="article-kicker">${escapeHtml(page.kicker)}</span>
      <h1>${escapeHtml(page.title)}</h1>
      <p class="article-lead">${escapeHtml(page.lead)}</p>
      ${page.body}
      ${pagerHtml}
    </article>

    ${tocHtml}
  </main>`;
}

function renderNotFound(cssFile, jsFile) {
  const locale = LOCALES.zh;
  const bodyHtml = `
  <main id="main-content" class="container notfound-wrap">
    <div class="notfound-code">ERROR 404 · PAGE NOT FOUND</div>
    <h1>页面未找到</h1>
    <p>你访问的路由不存在或已移动。可以返回首页继续浏览 AI 硬件与本地开源模型排行榜。</p>
    <div class="hero-actions" style="justify-content:center;">
      <a class="btn btn-primary" href="/">返回中文首页</a>
      <a class="btn btn-secondary" href="/en/">English Home</a>
    </div>
  </main>`;

  return renderDocument({
    locale,
    metaTitle: '404 | AgentPCB',
    description: 'Page not found on AgentPCB.',
    url: '/404.html',
    altUrl: '/en/',
    bodyHtml,
    cssFile,
    jsFile,
  });
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  ensureDir(DIST);
  ensureDir(path.join(DIST, 'assets'));

  copyDir(path.join(ROOT, 'public'), DIST);

  const cssContent = fs.readFileSync(path.join(ROOT, 'src/styles/main.css'), 'utf8');
  const jsContent = fs.readFileSync(path.join(ROOT, 'src/scripts/app.js'), 'utf8');
  const cssFile = `main.${hashContent(cssContent)}.css`;
  const jsFile = `app.${hashContent(jsContent)}.js`;
  fs.writeFileSync(path.join(DIST, 'assets', cssFile), cssContent);
  fs.writeFileSync(path.join(DIST, 'assets', jsFile), jsContent);

  const sitemapUrls = [];

  for (const code of ['zh', 'en']) {
    const locale = LOCALES[code];
    const url = code === 'zh' ? '/' : '/en/';
    const altUrl = code === 'zh' ? '/en/' : '/';
    const outPath = code === 'zh' ? 'index.html' : 'en/index.html';
    const html = renderDocument({
      locale,
      metaTitle:
        code === 'zh'
          ? 'AgentPCB — AI 硬件算力与本地开源模型实战榜'
          : 'AgentPCB — AI Hardware, Compute & Local Open-Model Index',
      description: locale.siteDesc,
      url,
      altUrl,
      bodyHtml: renderIndexHomeBody(code),
      cssFile,
      jsFile,
    });
    const dest = path.join(DIST, outPath);
    ensureDir(path.dirname(dest));
    fs.writeFileSync(dest, html);
    sitemapUrls.push(`${SITE_ORIGIN}${url}`);
  }

  for (const code of ['zh', 'en']) {
    const locale = LOCALES[code];
    for (const page of PAGES[code]) {
      const html = renderDocument({
        locale,
        metaTitle: page.metaTitle,
        description: page.description,
        url: page.url,
        altUrl: page.altUrl,
        bodyHtml: renderDocBody(locale, page),
        cssFile,
        jsFile,
      });
      const dest = path.join(DIST, page.outPath);
      ensureDir(path.dirname(dest));
      fs.writeFileSync(dest, html);
      sitemapUrls.push(`${SITE_ORIGIN}${page.url}`);
    }
  }

  fs.writeFileSync(path.join(DIST, '404.html'), renderNotFound(cssFile, jsFile));

  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
    .map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml);
  fs.writeFileSync(
    path.join(DIST, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`
  );

  console.log(`Built ${sitemapUrls.length} pages (+ 404.html, sitemap.xml, robots.txt) -> dist/`);
  console.log(`Assets: /assets/${cssFile}, /assets/${jsFile}`);
}

build();
