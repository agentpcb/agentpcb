import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { LOCALES, PAGES } from '../src/content/site-data.mjs';
import {
  DATA_UPDATED,
  COMPUTE_METRICS,
  MODEL_METRICS,
  BENCH_WORKLOADS,
  COMPUTE_HARDWARE,
  AI_MODELS,
  EDGE_HARDWARE,
  EDITORIAL_REVIEWS,
  PK_PRESETS,
} from '../src/content/bench-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_ORIGIN = 'https://agentpcb.com';

function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true }); }
function escapeAttr(str) { return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function escapeHtml(str) { return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function hashContent(c) { return crypto.createHash('sha256').update(c).digest('hex').slice(0, 8); }

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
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
      const isCurrent = !item.match.includes('#') && (currentUrl === item.href || (item.match !== '/' && currentUrl.startsWith(item.match)));
      return `<a class="nav-link" href="${item.href}"${isCurrent ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
    })
    .join('');

  const mobileNavItems = locale.nav
    .map((item) => `<li><a href="${item.href}"><span>${escapeHtml(item.label)}</span><span class="mono" aria-hidden="true">→</span></a></li>`)
    .join('');

  return `
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${homeHref}" aria-label="${escapeAttr(locale.siteName)}">
        <img class="brand-mark" src="/mark.svg" alt="" width="28" height="28">
        <span>${escapeHtml(locale.siteName)} <span class="mono" style="font-size:0.72rem;font-weight:500;color:var(--accent-copper);margin-left:0.2rem;">LAB</span></span>
      </a>
      <nav class="nav-links" aria-label="${escapeAttr(locale.ui.menuLabel)}">${navItems}</nav>
      <div class="header-actions">
        <a class="util-btn" href="${altUrl}" hreflang="${locale.altLang}" title="Switch language">${escapeHtml(locale.altLabel)}</a>
        <a class="util-btn util-btn-icon" href="https://github.com/agentpcb/agentpcb" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttr(locale.ui.githubLabel)}">${ICONS.github}</a>
        <button type="button" class="util-btn util-btn-icon" data-theme-toggle aria-label="${escapeAttr(locale.ui.toggleTheme)}" aria-pressed="false">${ICONS.sun}${ICONS.moon}</button>
        <button type="button" id="mobile-menu-toggle" class="util-btn util-btn-icon menu-toggle" aria-label="${escapeAttr(locale.ui.menuLabel)}" aria-expanded="false" aria-controls="mobile-drawer">${ICONS.menu}</button>
      </div>
    </div>
  </header>
  <div id="mobile-drawer" class="mobile-drawer" role="dialog" aria-label="${escapeAttr(locale.ui.menuLabel)}">
    <ul class="mobile-nav-list">${mobileNavItems}</ul>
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
        <ul>${col.links.map((l) => `<li><a href="${l.href}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(l.label)}${l.external ? ' ↗' : ''}</a></li>`).join('')}</ul>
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
            <span>${escapeHtml(locale.siteName)} Lab</span>
          </a>
          <p>${escapeHtml(locale.ui.footerDesc)}</p>
        </div>
        <div class="footer-nav-cols">${cols}</div>
      </div>
      <div class="footer-bottom">
        <span>${escapeHtml(locale.ui.footerBuilt)} · Updated ${DATA_UPDATED}</span>
        <span>agentpcb.com</span>
      </div>
    </div>
  </footer>`;
}

function renderDocument({ locale, metaTitle, description, url, altUrl, bodyHtml, cssFile, jsFile, extraScripts = [], noIndex = false }) {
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
  ${noIndex ? '<meta name="robots" content="noindex,nofollow">' : ''}
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="zh-CN" href="${zhHref}">
  <link rel="alternate" hreflang="en" href="${enHref}">
  <link rel="alternate" hreflang="x-default" href="${zhHref}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AgentPCB Lab">
  <meta property="og:title" content="${escapeAttr(metaTitle)}">
  <meta property="og:description" content="${escapeAttr(description)}">
  <meta property="og:url" content="${canonical}">
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('agentpcb-theme');
        if (saved === 'dark' || saved === 'light') document.documentElement.setAttribute('data-theme', saved);
        else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.setAttribute('data-theme', 'dark');
      } catch (e) {}
    })();
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;700&family=Space+Grotesk:wght@500;600;700&display=swap" media="print" onload="this.media='all'">
  <link rel="stylesheet" href="/assets/${cssFile}">
</head>
<body>
  ${renderHeader(locale, url, altUrl)}
  ${bodyHtml}
  ${renderFooter(locale)}
  <script defer src="/assets/${jsFile}"></script>
  ${extraScripts.map((f) => `<script defer src="/assets/${f}"></script>`).join('\n  ')}
</body>
</html>`;
}

function renderBenchmarkHome(code) {
  const isZh = code === 'zh';
  const payload = JSON.stringify({
    computeMetrics: COMPUTE_METRICS,
    modelMetrics: MODEL_METRICS,
    workloads: BENCH_WORKLOADS,
    compute: COMPUTE_HARDWARE,
    models: AI_MODELS,
    edge: EDGE_HARDWARE,
    presets: PK_PRESETS,
  }).replace(/</g, '\\u003c');

  const dcCount = COMPUTE_HARDWARE.filter((x) => x.tier === 'datacenter').length;
  const dtCount = COMPUTE_HARDWARE.filter((x) => x.tier !== 'datacenter').length;
  const closedCount = AI_MODELS.filter((x) => x.weights === 'closed').length;
  const openCount = AI_MODELS.filter((x) => x.weights === 'open').length;
  const cnModelCount = AI_MODELS.filter((x) => x.origin === 'china').length;
  const localModelCount = AI_MODELS.filter((x) => x.localRunnable).length;

  const t = isZh
    ? {
        kicker1: `数据校准：${DATA_UPDATED}`,
        kicker2: '独立双轨评测 · 芯片算力口径（NVIDIA / AMD / Apple / 昇腾）× 模型评测体系（Artificial Analysis v5.1 / Arena / Terminal-Bench）',
        title: 'AI 算力芯片与全球大模型独立排行榜',
        sub: '算力榜与模型榜完全分离：上方专注芯片本身的 PFLOPS / TOPS 算力、BF16 稠密 TFLOPS、显存带宽与国际 USD / 国内 CNY 双轨价；下方参考 Artificial Analysis v5.1 与 LMArena 体系，独立评测全球顶尖闭源旗舰与开源大模型的综合智力、编程、科学推理与 API 成本。',
        jumpCompute: `01 算力芯片榜 (${COMPUTE_HARDWARE.length} 款芯片)`,
        jumpModels: `02 大模型能力榜 (${AI_MODELS.length} 款模型)`,
        jumpPk: '两两硬核对比',

        // Section 01: Compute
        cEyebrow: '01 / AI COMPUTE & GPU LEADERBOARD · 算力硬件独立榜',
        cHeading: 'AI 算力芯片天梯：PFLOPS / TOPS、显存带宽与国际/国内双轨价',
        cChart1Title: '算力指标天梯排行',
        cChart1Sub: '点击任意芯片打开完整规格与实测评测卡',
        cChart2Title: '算力 × 价格象限图',
        cChart2Sub: '左上角 = 单位价格算力更高',
        cTiers: [
          { id: 'datacenter', label: `数据中心算力卡 (${dcCount})` },
          { id: 'desktop', label: `消费级独显 & 工作站 (${dtCount})` },
          { id: 'all', label: `全品类 Top 14` },
        ],
        cTableHeading: '全量 AI 算力芯片参数与双轨价格总表',
        cBrands: [
          { id: 'all', label: '全部品牌' },
          { id: 'NVIDIA', label: 'NVIDIA' },
          { id: 'AMD', label: 'AMD' },
          { id: 'Apple', label: 'Apple' },
          { id: 'Huawei', label: '华为昇腾' },
        ],
        cTableTiers: [
          { id: 'all', label: '全部级别' },
          { id: 'datacenter', label: '数据中心卡' },
          { id: 'consumer', label: '消费级独显' },
          { id: 'workstation', label: '工作站 / 桌面主机' },
        ],
        cSearchPh: '搜芯片型号：B200 / H100 / MI355X / 5090 / 9070 XT...',
        cSorts: [
          { id: 'peakTops', label: '按峰值 AI 算力 (P / TOPS)' },
          { id: 'bf16Tflops', label: '按 BF16 稠密算力 (TFLOPS)' },
          { id: 'bandwidthGbs', label: '按显存带宽 (GB/s)' },
          { id: 'memoryGb', label: '按显存容量 (GB)' },
          { id: 'priceAsc', label: '按国际参考价从低到高' },
          { id: 'votes', label: '按社区赞同数' },
        ],

        // Section 02: AI Models
        mEyebrow: '02 / AI MODEL BENCHMARK INDEX · 大模型能力独立榜',
        mHeading: '全球大模型综合能力排行榜（闭源旗舰 × 开源权重）',
        mLead: '参考 Artificial Analysis Intelligence Index v5.1（9 项综合测试）、LMArena 盲测偏好、Terminal-Bench 4.1 编程与 ARC-AGI-2 科学推理，标明每个模型的「核心领跑技能」、API 单价与开源私有化门槛。',
        mLegClosed: '闭源旗舰 API (Proprietary)',
        mLegOpen: '开源权重 (Open Weights)',
        mChart1Title: '大模型能力天梯排行',
        mChart1Sub: '点击任意模型查看能力分项与部署建议',
        mChart2Title: '智力 × API 单价帕累托前沿',
        mChart2Sub: '横轴为混合单价 ($/1M 对数) · 左上角最值',
        mFilters: [
          { id: 'all', label: `全部模型 (${AI_MODELS.length})` },
          { id: 'closed', label: `闭源旗舰 (${closedCount})` },
          { id: 'open', label: `开源权重 (${openCount})` },
          { id: 'china', label: `国产模型 (${cnModelCount})` },
          { id: 'local', label: `消费级本地可跑 (${localModelCount})` },
        ],
        mSearchPh: '搜模型名、厂商或技能：Claude / GPT / Kimi / DeepSeek / MIT...',
        mSorts: [
          { id: 'aaIndex', label: '按 AA 综合智力 v5.1' },
          { id: 'coding', label: '按编程与 Agent 能力' },
          { id: 'reasoning', label: '按科学推理与数学' },
          { id: 'priceAsc', label: '按 API 单价从低到高' },
          { id: 'votes', label: '按社区赞同数' },
        ],

        // Section 03: Reviews & PK
        reviewsEyebrow: 'EDITORIAL BRIEFING · 2026-12 深度横评结论',
        reviewsHeading: '三分钟看懂当前算力芯片与大模型格局',
        reviewsAction: '打开对应硬件对比',
        pkEyebrow: 'HEAD-TO-HEAD HARDWARE COMPARE',
        pkHeading: '算力芯片两两硬核对比：TOPS / BF16 / 带宽 / 国际国内双轨价同屏看清',
        pkCopy: '复制对比摘要发 X',

        // Section 04: Edge
        edgeEyebrow: '03 / EDGE AI & SHENZHEN OPEN HARDWARE',
        edgeHeading: '边缘 AI 模组与深圳开源开发板（独立小表）',
        edgeLead: '端侧开发板与算力卡完全分表，按 INT8 TOPS、整机功耗与深圳现货价客观对比。',

        // Section 05: Methodology & Community
        commEyebrow: 'METHODOLOGY & COMMUNITY LOGS',
        commHeading: '评测口径说明与社区实测日志投稿',
        methodHtml: `<strong>口径透明声明：</strong>(1) <strong>算力芯片榜</strong>同时列出「厂商峰值 AI 算力（含稀疏/FP4 标称 TOPS/PFLOPS）」与「无水分 BF16/FP16 稠密 TFLOPS」及显存带宽，并严格并列标注国际 MSRP/云租价（USD）与国内行货/合规渠道行情（CNY）；(2) <strong>大模型能力榜</strong>与算力榜完全解耦，核心总分引自 <code>Artificial Analysis Intelligence Index v5.1</code>（2026-12-21 校准），并结合 <code>Arena.ai</code>、<code>Terminal-Bench 4.1</code> 与 <code>LiveBench 2.0</code> 标出各模型领跑技能。欢迎社区机主和开发者在下方补充实测日志或纠错。`,
        commFormTitle: '提交实测数据 / 选型评价',
        commFormSub: '免登录直连数据库，支持对任意算力卡或大模型发表实测与避坑提醒。',
        commItemLabel: '评价对象（算力卡 / 大模型）',
        commAuthorLabel: '昵称',
        commAuthorPh: '如：深圳极客 / 算力采购',
        commTagLabel: '标签',
        commTags: [
          { v: 'benchmark', l: '实测数据' },
          { v: 'review', l: '使用评价' },
          { v: 'warning', l: '行情/避坑' },
          { v: 'question', l: '选型咨询' },
        ],
        commBodyLabel: '实测内容 / 观点',
        commBodyPh: '例如：实测 B200 / RTX 5090D 行情，或 Claude Opus 5.6 / DeepSeek V4.1 真实使用体验...',
        commBtn: '发布记录',
        subTitle: '价格行情纠错 / 申请收录新型号',
        subSub: '发现显卡涨跌、新算力卡或新模型发布？提交后核实入库。',
        subName: '芯片 / 模型名称',
        subNamePh: '如：NVIDIA B300 / 昇腾 910C / 新模型',
        subCat: '分类',
        subPrice: '最新价格 / 核心算力或跑分',
        subPricePh: '如：¥26,500 或 AA v5.1 62分',
        subUrl: '来源链接（官网 / 评测页，选填）',
        subNote: '详细说明（测试精度、渠道行情、版本信息等）',
        subBtn: '提交核实',
        drawerCommentsTitle: '社区实测记录与讨论',
        drawerPostBtn: '发表评价 / 实测日志',
      }
    : {
        kicker1: `DATA VERIFIED: ${DATA_UPDATED}`,
        kicker2: 'Separated Dual Index · Hardware Compute (NVIDIA / AMD / Apple / Ascend) × AI Models (Artificial Analysis v5.1 / Arena)',
        title: 'AI Compute Silicon & Global Model Benchmarks',
        sub: 'Strictly separated into two independent leaderboards: Section 01 tracks raw GPU/accelerator PFLOPS, TOPS, dense BF16 TFLOPS, memory bandwidth, and Global USD vs. China CNY pricing; Section 02 tracks global frontier proprietary & open-weight AI models on Artificial Analysis Intelligence Index v5.1, coding, reasoning, and API economics.',
        jumpCompute: `01 Compute Index (${COMPUTE_HARDWARE.length} Chips)`,
        jumpModels: `02 AI Model Index (${AI_MODELS.length} Models)`,
        jumpPk: 'Head-to-Head Compare',

        cEyebrow: '01 / AI COMPUTE & GPU LEADERBOARD',
        cHeading: 'AI Compute Silicon: PFLOPS / TOPS, Memory Bandwidth & Dual-Market Pricing',
        cChart1Title: 'Compute Performance Ladder',
        cChart1Sub: 'Click any chip for full spec sheet',
        cChart2Title: 'Compute vs. Price Quadrant',
        cChart2Sub: 'Top-left = Highest compute per dollar',
        cTiers: [
          { id: 'datacenter', label: `Datacenter GPUs (${dcCount})` },
          { id: 'desktop', label: `Desktop & Workstation (${dtCount})` },
          { id: 'all', label: `All Silicon Top 14` },
        ],
        cTableHeading: 'Complete AI Compute & GPU Database (Global USD vs. China CNY)',
        cBrands: [
          { id: 'all', label: 'All Brands' },
          { id: 'NVIDIA', label: 'NVIDIA' },
          { id: 'AMD', label: 'AMD' },
          { id: 'Apple', label: 'Apple' },
          { id: 'Huawei', label: 'Huawei Ascend' },
        ],
        cTableTiers: [
          { id: 'all', label: 'All Tiers' },
          { id: 'datacenter', label: 'Datacenter' },
          { id: 'consumer', label: 'Consumer GPU' },
          { id: 'workstation', label: 'Workstation / Mini' },
        ],
        cSearchPh: 'Search chip: B200 / H100 / MI355X / 5090 / 9070 XT...',
        cSorts: [
          { id: 'peakTops', label: 'Peak AI Compute (PFLOPS / TOPS)' },
          { id: 'bf16Tflops', label: 'BF16 Dense (TFLOPS)' },
          { id: 'bandwidthGbs', label: 'Memory Bandwidth (GB/s)' },
          { id: 'memoryGb', label: 'Memory Capacity (GB)' },
          { id: 'priceAsc', label: 'Global Price: Low to High' },
          { id: 'votes', label: 'Community Votes' },
        ],

        mEyebrow: '02 / AI MODEL BENCHMARK INDEX',
        mHeading: 'Global AI Model Leaderboard (Proprietary Frontier × Open Weights)',
        mLead: 'Modeled on Artificial Analysis Intelligence Index v5.1, LMArena, Terminal-Bench 4.1, and ARC-AGI-2—highlighting each model’s leading specialty, API token price, and local deployment threshold.',
        mLegClosed: 'Proprietary Frontier API',
        mLegOpen: 'Open Weights',
        mChart1Title: 'Model Intelligence Ladder',
        mChart1Sub: 'Click any model for skill breakdown & deployment notes',
        mChart2Title: 'Intelligence vs. API Price Frontier',
        mChart2Sub: 'Log-scale blended $/1M · Top-left = Best Value',
        mFilters: [
          { id: 'all', label: `All Models (${AI_MODELS.length})` },
          { id: 'closed', label: `Proprietary (${closedCount})` },
          { id: 'open', label: `Open Weights (${openCount})` },
          { id: 'china', label: `China Labs (${cnModelCount})` },
          { id: 'local', label: `Local Consumer GPU (${localModelCount})` },
        ],
        mSearchPh: 'Search model, lab, or skill: Claude / GPT / Kimi / DeepSeek / MIT...',
        mSorts: [
          { id: 'aaIndex', label: 'AA Intelligence Index v5.1' },
          { id: 'coding', label: 'Coding & Agentic Score' },
          { id: 'reasoning', label: 'Science & Math Reasoning' },
          { id: 'priceAsc', label: 'API Price: Low to High' },
          { id: 'votes', label: 'Community Votes' },
        ],

        reviewsEyebrow: 'EDITORIAL BRIEFING · DEC 2026',
        reviewsHeading: 'Key Compute & Model Landscape Takeaways',
        reviewsAction: 'Open Hardware PK',
        pkEyebrow: 'HEAD-TO-HEAD HARDWARE COMPARE',
        pkHeading: 'Side-by-Side Silicon Comparison (TOPS / BF16 / Bandwidth / Dual Pricing)',
        pkCopy: 'Copy Summary for X',

        edgeEyebrow: '03 / EDGE AI & SHENZHEN OPEN HARDWARE',
        edgeHeading: 'Edge AI Modules & Open Maker Boards',
        edgeLead: 'Separated cleanly from datacenter GPUs: compared by INT8 TOPS, power draw, and global/China retail price.',

        commEyebrow: 'METHODOLOGY & COMMUNITY LOGS',
        commHeading: 'Methodology & Community Submissions',
        methodHtml: `<strong>Transparent Methodology:</strong> (1) Our <strong>Compute Index</strong> displays both vendor peak AI TOPS/PFLOPS (sparse FP4/FP8) and uninflated dense BF16/FP16 TFLOPS alongside memory bandwidth and dual USD/CNY pricing. (2) Our <strong>AI Model Index</strong> is strictly decoupled from hardware and cites <code>Artificial Analysis Intelligence Index v5.1</code> (Dec 21, 2026), <code>Arena.ai</code>, <code>Terminal-Bench 4.1</code>, and <code>LiveBench 2.0</code>.`,
        commFormTitle: 'Post a Field Log or Review',
        commFormSub: 'No sign-up required. Share hardware pricing, real runs, or model impressions.',
        commItemLabel: 'Target (GPU / AI Model)',
        commAuthorLabel: 'Handle',
        commAuthorPh: 'e.g. compute_eng',
        commTagLabel: 'Tag',
        commTags: [
          { v: 'benchmark', l: 'Benchmark' },
          { v: 'review', l: 'Review' },
          { v: 'warning', l: 'Heads-up' },
          { v: 'question', l: 'Question' },
        ],
        commBodyLabel: 'Notes / Data',
        commBodyPh: 'Share verified street prices, TOPS/tok-s tests, or real-world model comparisons...',
        commBtn: 'Post Log',
        subTitle: 'Submit Price Update / New Chip or Model',
        subSub: 'Spotted a street price shift or new release?',
        subName: 'Chip / Model Name',
        subNamePh: 'e.g. NVIDIA B300 / New Model',
        subCat: 'Category',
        subPrice: 'Price or Score',
        subPricePh: 'e.g. $5.50/hr or AA v5.1 62',
        subUrl: 'Reference URL (optional)',
        subNote: 'Details (precision, source, market notes)',
        subBtn: 'Submit for Review',
        drawerCommentsTitle: 'Community Notes & Discussion',
        drawerPostBtn: 'Post on This Entry',
      };

  return `
  <main id="main-content">
    <section class="lab-masthead">
      <div class="container">
        <div class="lab-kicker-bar">
          <strong>${escapeHtml(t.kicker1)}</strong>
          <span>·</span>
          <span>${escapeHtml(t.kicker2)}</span>
        </div>
        <div class="lab-masthead-row">
          <div>
            <h1 class="lab-title">${escapeHtml(t.title)}</h1>
            <p class="lab-sub">${escapeHtml(t.sub)}</p>
          </div>
          <div class="masthead-jumps">
            <a class="jump-chip is-primary" href="#compute-index">${escapeHtml(t.jumpCompute)}</a>
            <a class="jump-chip is-copper" href="#model-index">${escapeHtml(t.jumpModels)}</a>
            <a class="jump-chip" href="${isZh ? '/articles/' : '/en/articles/'}">${isZh ? '我的文章与随笔 →' : 'My Articles & Notes →'}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== PERSONAL WRITING & WECHAT COLUMN ==================== -->
    <section id="writing" class="writing-strip">
      <div class="container">
        <div class="writing-strip-head">
          <div>
            <span class="eyebrow" style="margin-bottom:0.35rem;">${isZh ? 'PERSONAL COLUMN · 我的文章、感悟与公众号归档' : 'PERSONAL COLUMN · ARTICLES, NOTES & WECHAT ARCHIVE'}</span>
            <h2 class="section-heading" style="font-size:clamp(1.25rem,2vw,1.55rem);" id="home-author-name">${isZh ? '我的最新文章与随笔' : 'Latest Personal Notes & Articles'}</h2>
            <p class="section-lead" style="margin-top:0.3rem;font-size:0.9rem;" id="home-author-bio">${isZh ? '记录 AI 算力硬件观察、日常随笔感悟，以及公众号精选文章的长期独立归档。' : 'Personal thoughts, AI hardware notes, and WeChat archive.'}</p>
          </div>
          <div class="writing-strip-actions">
            <a class="btn btn-secondary" style="padding:0.44rem 0.9rem;font-size:0.82rem;" href="${isZh ? '/articles/' : '/en/articles/'}">${isZh ? '浏览全部文章 →' : 'All Articles →'}</a>
            <a class="btn btn-secondary" style="padding:0.44rem 0.9rem;font-size:0.82rem;" href="/admin/">${isZh ? '后台写文章' : 'Admin CMS'}</a>
          </div>
        </div>
        <div id="home-writing-grid" class="writing-grid"></div>
      </div>
    </section>

    <!-- ==================== SECTION 01: AI COMPUTE & GPU INDEX ==================== -->
    <section id="compute-index" class="charts-section">
      <div class="container">
        <div class="index-sec-head">
          <span class="eyebrow">${escapeHtml(t.cEyebrow)}</span>
          <h2 class="section-heading">${escapeHtml(t.cHeading)}</h2>
        </div>

        <div class="workload-bar">
          <div id="compute-metric-tabs" class="workload-tabs" role="tablist">
            ${COMPUTE_METRICS.map(
              (m, idx) =>
                `<button type="button" class="wl-tab${idx === 0 ? ' is-active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-cmetric="${escapeAttr(m.id)}">${escapeHtml(isZh ? m.labelZh : m.labelEn)}</button>`
            ).join('')}
          </div>
          <div id="compute-tier-tabs" class="tier-pill-group" role="tablist">
            ${t.cTiers
              .map(
                (tr, idx) =>
                  `<button type="button" class="filter-pill${idx === 0 ? ' is-active' : ''}" data-ctier="${escapeAttr(tr.id)}">${escapeHtml(tr.label)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div id="compute-metric-meta" class="workload-meta" style="margin-bottom:0.9rem;"></div>

        <div class="chart-deck">
          <div class="chart-panel">
            <div class="chart-panel-head">
              <h2 id="compute-chart1-title">${escapeHtml(t.cChart1Title)}</h2>
              <span>${escapeHtml(t.cChart1Sub)}</span>
            </div>
            <div id="compute-ladder" class="ladder-list"></div>
          </div>

          <div class="chart-panel">
            <div class="chart-panel-head">
              <h2 id="compute-chart2-title">${escapeHtml(t.cChart2Title)}</h2>
              <span id="compute-chart2-sub">${escapeHtml(t.cChart2Sub)}</span>
            </div>
            <div class="scatter-wrap">
              <svg id="compute-scatter-svg" class="scatter-svg" viewBox="0 0 440 300" role="img" aria-label="Compute vs Price Scatter Chart"></svg>
              <div id="compute-scatter-caption" class="scatter-caption"></div>
            </div>
            <div id="compute-insights" class="scatter-insights"></div>
          </div>
        </div>

        <!-- Full Compute Table (Directly inside Section 01, cleanly separated from Models) -->
        <div class="subtable-block">
          <div class="subtable-head">
            <h3>${escapeHtml(t.cTableHeading)}</h3>
          </div>
          <div class="filter-subbar">
            <div class="filter-group" id="compute-brand-pills">
              ${t.cBrands.map((b, idx) => `<button type="button" class="filter-pill${idx === 0 ? ' is-active' : ''}" data-cbrand="${escapeAttr(b.id)}">${escapeHtml(b.label)}</button>`).join('')}
            </div>
            <div class="filter-group" id="compute-table-tier-pills">
              ${t.cTableTiers.map((tr, idx) => `<button type="button" class="filter-pill${idx === 0 ? ' is-active' : ''}" data-ctabletier="${escapeAttr(tr.id)}">${escapeHtml(tr.label)}</button>`).join('')}
            </div>
            <div class="lb-right-tools">
              <input id="compute-search" class="lb-search" type="search" placeholder="${escapeAttr(t.cSearchPh)}" aria-label="${escapeAttr(t.cSearchPh)}">
              <select id="compute-sort" class="lb-select" aria-label="Sort Compute">
                ${t.cSorts.map((s) => `<option value="${escapeAttr(s.id)}">${escapeHtml(s.label)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div id="compute-table-container"></div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 02: GLOBAL AI MODEL BENCHMARK INDEX ==================== -->
    <section id="model-index" class="page-section page-section-alt" style="padding-block:2.75rem;">
      <div class="container">
        <div class="index-sec-head-row">
          <div>
            <span class="eyebrow" style="margin-bottom:0.4rem;">${escapeHtml(t.mEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(t.mHeading)}</h2>
            <p class="section-lead" style="margin-top:0.5rem;">${escapeHtml(t.mLead)}</p>
          </div>
          <div class="lab-legend">
            <span class="legend-item"><span class="legend-swatch is-measured"></span>${escapeHtml(t.mLegClosed)}</span>
            <span class="legend-item"><span class="legend-swatch is-open-solid"></span>${escapeHtml(t.mLegOpen)}</span>
          </div>
        </div>

        <div class="workload-bar" style="margin-top:1.25rem;">
          <div id="model-metric-tabs" class="workload-tabs" role="tablist">
            ${MODEL_METRICS.map(
              (m, idx) =>
                `<button type="button" class="wl-tab${idx === 0 ? ' is-active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-mmetric="${escapeAttr(m.id)}">${escapeHtml(isZh ? m.labelZh : m.labelEn)}</button>`
            ).join('')}
          </div>
          <div id="model-filter-pills" class="tier-pill-group">
            ${t.mFilters
              .map(
                (f, idx) =>
                  `<button type="button" class="filter-pill${idx === 0 ? ' is-active' : ''}" data-mfilter="${escapeAttr(f.id)}">${escapeHtml(f.label)}</button>`
              )
              .join('')}
          </div>
        </div>
        <div id="model-metric-meta" class="workload-meta" style="margin-bottom:0.9rem;"></div>

        <div class="chart-deck">
          <div class="chart-panel">
            <div class="chart-panel-head">
              <h2 id="model-chart1-title">${escapeHtml(t.mChart1Title)}</h2>
              <span>${escapeHtml(t.mChart1Sub)}</span>
            </div>
            <div id="model-ladder" class="ladder-list"></div>
          </div>

          <div class="chart-panel">
            <div class="chart-panel-head">
              <h2>${escapeHtml(t.mChart2Title)}</h2>
              <span>${escapeHtml(t.mChart2Sub)}</span>
            </div>
            <div class="scatter-wrap">
              <svg id="model-scatter-svg" class="scatter-svg" viewBox="0 0 440 300" role="img" aria-label="Model Intelligence vs API Price Scatter Chart"></svg>
              <div id="model-scatter-caption" class="scatter-caption"></div>
            </div>
            <div id="model-insights" class="scatter-insights"></div>
          </div>
        </div>

        <!-- Full AI Model Comparison Table -->
        <div class="subtable-block">
          <div class="filter-subbar">
            <div class="lb-right-tools" style="width:100%;justify-content:space-between;">
              <input id="model-search" class="lb-search" style="flex:1;max-width:360px;" type="search" placeholder="${escapeAttr(t.mSearchPh)}" aria-label="${escapeAttr(t.mSearchPh)}">
              <select id="model-sort" class="lb-select" aria-label="Sort Models">
                ${t.mSorts.map((s) => `<option value="${escapeAttr(s.id)}">${escapeHtml(s.label)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div id="model-table-container"></div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 03: EDITORIAL BRIEFING & HARDWARE PK ==================== -->
    <section class="page-section" style="padding-block:2.5rem;">
      <div class="container">
        <div style="margin-bottom:1.35rem;">
          <span class="eyebrow" style="margin-bottom:0.45rem;">${escapeHtml(t.reviewsEyebrow)}</span>
          <h2 class="section-heading" style="font-size:clamp(1.35rem,2.2vw,1.75rem);">${escapeHtml(t.reviewsHeading)}</h2>
        </div>

        <div class="reviews-grid">
          ${EDITORIAL_REVIEWS.map(
            (rv) => `
            <article class="review-card">
              <span class="review-kicker">${escapeHtml(isZh ? rv.kickerZh : rv.kickerEn)}</span>
              <h3 class="review-title">${escapeHtml(isZh ? rv.titleZh : rv.titleEn)}</h3>
              <p class="review-body">${escapeHtml(isZh ? rv.takeawayZh : rv.takeawayEn)}</p>
              <button type="button" class="review-action" data-jump-pk data-a="${escapeAttr(rv.pkA)}" data-b="${escapeAttr(rv.pkB)}">
                <span>${escapeHtml(t.reviewsAction)}</span>
                <span>→</span>
              </button>
            </article>`
          ).join('')}
        </div>
      </div>
    </section>

    <section id="compare" class="page-section page-section-alt" style="padding-block:2.75rem;">
      <div class="container">
        <div style="margin-bottom:1.25rem;">
          <span class="eyebrow" style="margin-bottom:0.45rem;">${escapeHtml(t.pkEyebrow)}</span>
          <h2 class="section-heading">${escapeHtml(t.pkHeading)}</h2>
        </div>

        <div id="pk-presets" class="pk-preset-row">
          ${PK_PRESETS.map(
            (p, idx) =>
              `<button type="button" class="pk-preset-btn${idx === 0 ? ' is-active' : ''}" data-pk-preset data-a="${escapeAttr(p.a)}" data-b="${escapeAttr(p.b)}">${escapeHtml(isZh ? p.labelZh : p.labelEn)}</button>`
          ).join('')}
        </div>

        <div class="pk-board">
          <div class="pk-selectors">
            <select id="pk-select-a" class="field-select" aria-label="Hardware A"></select>
            <span class="pk-vs-badge">VS</span>
            <select id="pk-select-b" class="field-select" aria-label="Hardware B"></select>
          </div>
          <div id="pk-grid" class="pk-grid"></div>
          <div class="pk-footer">
            <span id="pk-summary-line" class="mono" style="font-size:0.76rem;color:var(--ink-secondary);"></span>
            <button type="button" id="pk-copy-x" class="btn btn-secondary" style="padding:0.48rem 0.9rem;font-size:0.82rem;">${escapeHtml(t.pkCopy)}</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECTION 04: EDGE AI & SHENZHEN OPEN HARDWARE ==================== -->
    <section id="edge-index" class="page-section" style="padding-block:2.5rem;">
      <div class="container">
        <div class="section-header" style="margin-bottom:1.25rem;">
          <div>
            <span class="eyebrow" style="margin-bottom:0.4rem;">${escapeHtml(t.edgeEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(t.edgeHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(t.edgeLead)}</p>
        </div>
        <div id="edge-table-container"></div>
      </div>
    </section>

    <!-- ==================== SECTION 05: METHODOLOGY & COMMUNITY ==================== -->
    <section id="community" class="page-section page-section-alt" style="padding-block:2.75rem;">
      <div class="container">
        <div style="margin-bottom:1.25rem;">
          <span class="eyebrow" style="margin-bottom:0.45rem;">${escapeHtml(t.commEyebrow)}</span>
          <h2 class="section-heading">${escapeHtml(t.commHeading)}</h2>
        </div>

        <div class="methodology-box">${t.methodHtml}</div>

        <div class="community-grid">
          <div id="community-feed" class="comment-feed"></div>

          <div style="display:flex;flex-direction:column;gap:1.15rem;">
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
              <button type="submit" class="btn btn-primary" style="width:100%;">${escapeHtml(t.commBtn)}</button>
              <div id="community-comment-status" class="form-status" aria-live="polite"></div>
            </form>

            <form id="submission-form" class="form-panel">
              <h3>${escapeHtml(t.subTitle)}</h3>
              <p class="form-panel-sub">${escapeHtml(t.subSub)}</p>
              <input type="text" name="website" tabindex="-1" autocomplete="off" style="display:none;">
              <div class="field-group">
                <label for="sub-name">${escapeHtml(t.subName)}</label>
                <input id="sub-name" name="name" class="field-input" maxlength="80" required placeholder="${escapeAttr(t.subNamePh)}">
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="sub-cat">${escapeHtml(t.subCat)}</label>
                  <select id="sub-cat" name="category" class="field-select">
                    <option value="compute">${isZh ? 'AI 算力卡 / GPU' : 'AI Compute / GPU'}</option>
                    <option value="model">${isZh ? 'AI 大模型' : 'AI Model'}</option>
                    <option value="edge">${isZh ? '边缘 / 深圳开源板' : 'Edge / Maker Kit'}</option>
                  </select>
                </div>
                <div class="field-group">
                  <label for="sub-price">${escapeHtml(t.subPrice)}</label>
                  <input id="sub-price" name="price" class="field-input" maxlength="40" placeholder="${escapeAttr(t.subPricePh)}">
                </div>
              </div>
              <div class="field-group">
                <label for="sub-url">${escapeHtml(t.subUrl)}</label>
                <input id="sub-url" name="url" class="field-input" maxlength="200" placeholder="https://...">
              </div>
              <div class="field-group">
                <label for="sub-note">${escapeHtml(t.subNote)}</label>
                <textarea id="sub-note" name="note" class="field-textarea" maxlength="500"></textarea>
              </div>
              <button type="submit" class="btn btn-secondary" style="width:100%;">${escapeHtml(t.subBtn)}</button>
              <div id="submission-status" class="form-status" aria-live="polite"></div>
            </form>
          </div>
        </div>
      </div>
    </section>
  </main>

  <div id="detail-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Benchmark Detail Sheet">
    <div class="detail-drawer">
      <div class="drawer-top">
        <span id="drawer-kicker" class="mono" style="font-size:0.74rem;color:var(--accent-copper);text-transform:uppercase;">AgentPCB Lab · Benchmark Sheet</span>
        <button type="button" id="detail-close-btn" class="util-btn util-btn-icon" aria-label="Close">${ICONS.close}</button>
      </div>
      <div id="detail-drawer-body" style="display:flex;flex-direction:column;gap:1.1rem;"></div>
      <div style="border-top:1px solid var(--hairline);padding-top:1.1rem;">
        <h3 style="margin:0 0 0.85rem;font-family:var(--font-display);font-size:1.02rem;">${escapeHtml(t.drawerCommentsTitle)}</h3>
        <div id="drawer-comments-list" class="comment-feed" style="margin-bottom:1.1rem;"></div>
        <form id="drawer-comment-form" class="form-panel" style="padding:1rem;">
          <input type="text" name="website" tabindex="-1" autocomplete="off" style="display:none;">
          <div class="field-row">
            <div class="field-group"><label>${escapeHtml(t.commAuthorLabel)}</label><input name="author" class="field-input" maxlength="32" placeholder="${escapeAttr(t.commAuthorPh)}"></div>
            <div class="field-group"><label>${escapeHtml(t.commTagLabel)}</label><select name="tag" class="field-select">${t.commTags.map((tg) => `<option value="${escapeAttr(tg.v)}">${escapeHtml(tg.l)}</option>`).join('')}</select></div>
          </div>
          <div class="field-group"><textarea name="body" class="field-textarea" maxlength="600" required placeholder="${escapeAttr(t.commBodyPh)}"></textarea></div>
          <button type="submit" class="btn btn-primary" style="width:100%;padding:0.55rem 1rem;font-size:0.86rem;">${escapeHtml(t.drawerPostBtn)}</button>
          <div id="drawer-comment-status" class="form-status" aria-live="polite"></div>
        </form>
      </div>
    </div>
  </div>

  <script id="bench-payload" type="application/json">${payload}</script>`;
}

function renderSidebarGroups(locale, currentUrl) {
  return locale.sidebar
    .map(
      (g) => `
      <div class="sidebar-group">
        <h3 class="sidebar-group-title">${escapeHtml(g.title)}</h3>
        <ul class="sidebar-list">${g.items.map((it) => `<li><a href="${it.href}"${it.href === currentUrl ? ' aria-current="page"' : ''}>${escapeHtml(it.label)}</a></li>`).join('')}</ul>
      </div>`
    )
    .join('');
}

function renderDocBody(locale, page) {
  const sidebarHtml = renderSidebarGroups(locale, page.url);
  const tocHtml = page.toc?.length
    ? `<aside class="docs-toc" aria-label="${escapeAttr(locale.ui.tocTitle)}"><h2 class="toc-title">${escapeHtml(locale.ui.tocTitle)}</h2><ul class="toc-list">${page.toc.map((t) => `<li><a href="#${t.id}">${escapeHtml(t.label)}</a></li>`).join('')}</ul></aside>`
    : '<div></div>';
  const pagerHtml =
    page.prev || page.next
      ? `<nav class="article-pager" aria-label="Pagination">${page.prev ? `<a class="pager-link" href="${page.prev.href}"><span class="pager-dir">← ${escapeHtml(locale.ui.prev)}</span><span class="pager-title">${escapeHtml(page.prev.label)}</span></a>` : ''}${page.next ? `<a class="pager-link is-next" href="${page.next.href}"><span class="pager-dir">${escapeHtml(locale.ui.next)} →</span><span class="pager-title">${escapeHtml(page.next.label)}</span></a>` : ''}</nav>`
      : '';

  return `
  <div class="mobile-docs-nav"><div class="container">
    <button type="button" id="mobile-docs-toggle" class="mobile-docs-toggle" aria-expanded="false" aria-controls="mobile-docs-panel"><span>${escapeHtml(locale.ui.docsNavLabel)}</span>${ICONS.chevronDown}</button>
    <div id="mobile-docs-panel" class="mobile-docs-panel">${sidebarHtml}</div>
  </div></div>
  <main id="main-content" class="container docs-shell">
    <aside class="docs-sidebar" aria-label="${escapeAttr(locale.ui.docsNavLabel)}">${sidebarHtml}</aside>
    <article class="docs-article"><span class="article-kicker">${escapeHtml(page.kicker)}</span><h1>${escapeHtml(page.title)}</h1><p class="article-lead">${escapeHtml(page.lead)}</p>${page.body}${pagerHtml}</article>
    ${tocHtml}
  </main>`;
}

function renderArticlesPage(code) {
  const isZh = code === 'zh';
  const cats = isZh
    ? [
        { id: 'all', label: '全部内容' },
        { id: 'note', label: '随笔感悟' },
        { id: 'article', label: '深度文章' },
        { id: 'wechat', label: '公众号同步' },
        { id: 'review', label: '测评笔记' },
      ]
    : [
        { id: 'all', label: 'All' },
        { id: 'note', label: 'Notes' },
        { id: 'article', label: 'Essays' },
        { id: 'wechat', label: 'WeChat Archive' },
        { id: 'review', label: 'Reviews' },
      ];

  return `
  <main id="main-content" class="container articles-shell">
    <div id="articles-portal">
      <section class="author-profile-card">
        <div class="author-avatar" id="profile-avatar-char">A</div>
        <div class="author-profile-info">
          <span class="eyebrow" style="margin-bottom:0.25rem;">${isZh ? 'PERSONAL SPACE · 个人专栏与归档' : 'PERSONAL SPACE · ARTICLES & ARCHIVE'}</span>
          <h1 id="profile-author-name">${isZh ? 'AgentPCB 主理人' : 'AgentPCB Author'}</h1>
          <p id="profile-author-bio">${isZh ? '记录 AI 算力硬件观察、日常随笔感悟，以及公众号精选文章的长期独立归档。' : 'Personal essays, AI compute notes, and WeChat archive.'}</p>
          <div class="author-badges">
            <span class="author-badge" id="profile-wechat-badge" style="display:none;"></span>
            <span class="author-badge" id="profile-x-badge" style="display:none;"></span>
            <a class="author-badge" href="/admin/" style="color:var(--accent-primary);border-color:var(--accent-primary);">${isZh ? '✎ 管理后台 / 写文章' : '✎ Admin CMS'}</a>
          </div>
        </div>
      </section>

      <div id="articles-list-view">
        <div class="filter-subbar">
          <div class="filter-group">
            ${cats.map((c, i) => `<button type="button" class="filter-pill${i === 0 ? ' is-active' : ''}" data-art-cat="${escapeAttr(c.id)}">${escapeHtml(c.label)}</button>`).join('')}
          </div>
          <div class="lb-right-tools">
            <input id="articles-search" class="lb-search" type="search" placeholder="${isZh ? '搜索文章标题、关键词或标签...' : 'Search articles...'}" aria-label="Search articles">
          </div>
        </div>
        <div id="articles-feed" class="articles-feed"></div>
      </div>

      <div id="articles-reader-view" style="display:none;"></div>
    </div>
  </main>`;
}

function renderAdminPage() {
  return `
  <main id="main-content" class="container admin-shell">
    <div id="admin-app"></div>
  </main>`;
}

function renderNotFound(cssFile, jsFile) {
  const locale = LOCALES.zh;
  const bodyHtml = `<main id="main-content" class="container notfound-wrap"><div class="notfound-code">ERROR 404 · PAGE NOT FOUND</div><h1>页面未找到</h1><p>返回首页查看 AI 算力芯片与全球大模型独立排行榜，或阅读个人文章。</p><div class="hero-actions" style="justify-content:center;"><a class="btn btn-primary" href="/">返回中文首页</a><a class="btn btn-secondary" href="/articles/">我的文章</a></div></main>`;
  return renderDocument({ locale, metaTitle: '404 | AgentPCB Lab', description: 'Not found', url: '/404.html', altUrl: '/en/', bodyHtml, cssFile, jsFile });
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  ensureDir(DIST);
  ensureDir(path.join(DIST, 'assets'));
  copyDir(path.join(ROOT, 'public'), DIST);

  const cssContent = fs.readFileSync(path.join(ROOT, 'src/styles/main.css'), 'utf8');
  const jsContent = fs.readFileSync(path.join(ROOT, 'src/scripts/app.js'), 'utf8');
  const articlesJsContent = fs.readFileSync(path.join(ROOT, 'src/scripts/articles.js'), 'utf8');
  const adminJsContent = fs.readFileSync(path.join(ROOT, 'src/scripts/admin.js'), 'utf8');

  const cssFile = `main.${hashContent(cssContent)}.css`;
  const jsFile = `app.${hashContent(jsContent)}.js`;
  const articlesJsFile = `articles.${hashContent(articlesJsContent)}.js`;
  const adminJsFile = `admin.${hashContent(adminJsContent)}.js`;

  fs.writeFileSync(path.join(DIST, 'assets', cssFile), cssContent);
  fs.writeFileSync(path.join(DIST, 'assets', jsFile), jsContent);
  fs.writeFileSync(path.join(DIST, 'assets', articlesJsFile), articlesJsContent);
  fs.writeFileSync(path.join(DIST, 'assets', adminJsFile), adminJsContent);

  const sitemapUrls = [];

  for (const code of ['zh', 'en']) {
    const locale = LOCALES[code];
    const url = code === 'zh' ? '/' : '/en/';
    const altUrl = code === 'zh' ? '/en/' : '/';
    const outPath = code === 'zh' ? 'index.html' : 'en/index.html';
    const html = renderDocument({
      locale,
      metaTitle: code === 'zh' ? 'AgentPCB Lab — 个人主页 · AI 算力芯片与全球大模型独立排行榜 (2026)' : 'AgentPCB Lab — Personal Hub · AI Compute Silicon & Global Model Benchmarks (2026)',
      description: locale.siteDesc,
      url,
      altUrl,
      bodyHtml: renderBenchmarkHome(code),
      cssFile,
      jsFile,
      extraScripts: [articlesJsFile],
    });
    const dest = path.join(DIST, outPath);
    ensureDir(path.dirname(dest));
    fs.writeFileSync(dest, html);
    sitemapUrls.push(`${SITE_ORIGIN}${url}`);
  }

  // Personal Articles & WeChat Archive Pages (/articles/ & /en/articles/)
  for (const code of ['zh', 'en']) {
    const locale = LOCALES[code];
    const url = code === 'zh' ? '/articles/' : '/en/articles/';
    const altUrl = code === 'zh' ? '/en/articles/' : '/articles/';
    const outPath = code === 'zh' ? 'articles/index.html' : 'en/articles/index.html';
    const html = renderDocument({
      locale,
      metaTitle: code === 'zh' ? '我的文章、随笔感悟与公众号归档 | AgentPCB' : 'Articles, Personal Notes & Archive | AgentPCB',
      description: code === 'zh' ? '个人独立主页专栏：随笔感悟、深度文章、AI 硬件测评笔记与公众号文章统一归档。' : 'Personal essays, notes, and WeChat article archive on AgentPCB.',
      url,
      altUrl,
      bodyHtml: renderArticlesPage(code),
      cssFile,
      jsFile,
      extraScripts: [articlesJsFile],
    });
    const dest = path.join(DIST, outPath);
    ensureDir(path.dirname(dest));
    fs.writeFileSync(dest, html);
    sitemapUrls.push(`${SITE_ORIGIN}${url}`);
  }

  // Personal Admin CMS Page (/admin/ — noindex)
  {
    const html = renderDocument({
      locale: LOCALES.zh,
      metaTitle: '管理后台 · 个人文章与主页编辑 | AgentPCB',
      description: 'AgentPCB Personal CMS Admin',
      url: '/admin/',
      altUrl: '/articles/',
      bodyHtml: renderAdminPage(),
      cssFile,
      jsFile,
      extraScripts: [articlesJsFile, adminJsFile],
      noIndex: true,
    });
    const dest = path.join(DIST, 'admin/index.html');
    ensureDir(path.dirname(dest));
    fs.writeFileSync(dest, html);
  }

  for (const code of ['zh', 'en']) {
    const locale = LOCALES[code];
    for (const page of PAGES[code]) {
      const html = renderDocument({ locale, metaTitle: page.metaTitle, description: page.description, url: page.url, altUrl: page.altUrl, bodyHtml: renderDocBody(locale, page), cssFile, jsFile });
      const dest = path.join(DIST, page.outPath);
      ensureDir(path.dirname(dest));
      fs.writeFileSync(dest, html);
      sitemapUrls.push(`${SITE_ORIGIN}${page.url}`);
    }
  }

  fs.writeFileSync(path.join(DIST, '404.html'), renderNotFound(cssFile, jsFile));
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((u) => `  <url><loc>${u}</loc><lastmod>${DATA_UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml);
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`);
  console.log(`Built ${sitemapUrls.length} public pages + /admin/ -> dist/ (${cssFile}, ${jsFile}, ${articlesJsFile}, ${adminJsFile})`);
}

build();
