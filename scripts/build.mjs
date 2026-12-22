import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { LOCALES, PAGES } from '../src/content/site-data.mjs';
import {
  DATA_UPDATED,
  BENCH_WORKLOADS,
  COMPUTE_HARDWARE,
  OPEN_MODELS,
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
</body>
</html>`;
}

function renderBenchmarkHome(code) {
  const isZh = code === 'zh';
  const payload = JSON.stringify({
    workloads: BENCH_WORKLOADS,
    compute: COMPUTE_HARDWARE,
    models: OPEN_MODELS,
    edge: EDGE_HARDWARE,
    presets: PK_PRESETS,
  }).replace(/</g, '\\u003c');

  const t = isZh
    ? {
        kicker1: `数据校准：${DATA_UPDATED}`,
        kicker2: '基准来源：llama-bench · Apple MLX · LLMCheck · llm-speed · GPUwerk',
        title: 'AI 本地算力硬件与开源模型实测天梯',
        sub: '只看真实生成速度（tok/s）、显存带宽与 2026 年底最新成交价。每一条数据都严格区分「实测日志」与「带宽估算」，帮你避开 TFLOPS 营销陷阱，看清 Qwen4-35B-A3B、Qwen3-32B、DeepSeek V4.1 与主流算力主机的真实差距。',
        legMeasured: '实测（附原始日志来源）',
        legEst: '带宽估算（暂缺直接日志）',
        chart1Title: '生成速度实测天梯 (Decode tok/s)',
        chart1Sub: '点击任意硬件打开完整评测卡',
        chart2Title: '价格 × 速度象限图',
        chart2Sub: '本地可买整机 / 独显',
        reviewsEyebrow: 'FEATURED ANALYSIS · 深度横评结论',
        reviewsHeading: '三篇先看懂 2026 年底本地算力格局的实测结论',
        reviewsAction: '打开两两对比',
        dbEyebrow: 'SEPARATED BENCHMARK DATABASE',
        dbHeading: '分品类评测数据库（不混排、同维可比）',
        dbLead: '严格按硬件形态与评估维度分表：算力主机看带宽与实测 tok/s，开源模型看激活参数与显存门槛，边缘开发板看功耗与生态。',
        dbTabs: [
          { id: 'compute', label: `本地算力主机 & 显卡 (${COMPUTE_HARDWARE.length})` },
          { id: 'models', label: `2026 本地开源模型 (${OPEN_MODELS.length})` },
          { id: 'edge', label: `边缘 AI & 深圳开源板 (${EDGE_HARDWARE.length})` },
        ],
        searchPh: '搜索型号、模型或关键词...',
        sorts: [
          { id: 'qwen4', label: '按 Qwen4-35B 速度排序' },
          { id: 'qwen32', label: '按 Qwen3-32B 稠密速度' },
          { id: 'bw', label: '按内存带宽 (GB/s)' },
          { id: 'mem', label: '按显存 / 统一内存容量' },
          { id: 'price', label: '按参考价从低到高' },
          { id: 'votes', label: '按社区赞同数' },
        ],
        pkEyebrow: 'HEAD-TO-HEAD COMPARISON',
        pkHeading: '两两硬核对比：同屏看清四项基准与评分差距',
        pkCopy: '复制 X 对比文案',
        commEyebrow: 'METHODOLOGY & COMMUNITY LOGS',
        commHeading: '评测口径说明与社区实测日志投稿',
        methodHtml: `<strong>为什么我们严格区分「实测」与「估算」？</strong>市面上大量 AI 硬件对比站拿理论带宽乘个系数直接当实测速度，忽略了驱动后端（如 Strix Halo 下 Vulkan 远快于早期 HIP）、KV Cache 显存占用与 MoE 激活参数差异。本站优先引用 <code>llama-bench</code>、<code>Apple MLX</code>、<code>LLMCheck</code>、<code>llm-speed.com</code> 与 <code>GPUwerk</code> 的公开原始测试日志并标注来源；尚未收集到直接日志的组合一律明确标为「估算」，欢迎机主在下方提交你的实测命令与结果替换估算值。`,
        commFormTitle: '提交你的实测跑分 / 使用评价',
        commFormSub: '免登录直连数据库，欢迎贴出硬件型号 + 量化格式 + 实测 tok/s。',
        commItemLabel: '对应硬件 / 模型',
        commAuthorLabel: '昵称',
        commAuthorPh: '如：深圳极客 / 某机主',
        commTagLabel: '类型',
        commTags: [
          { v: 'benchmark', l: '实测日志' },
          { v: 'review', l: '使用评价' },
          { v: 'warning', l: '避坑提醒' },
          { v: 'question', l: '选型咨询' },
        ],
        commBodyLabel: '实测内容 / 观点',
        commBodyPh: '例如：RTX 5090 + llama.cpp b8189 跑 Qwen3-32B Q4_K_M 实测 69.8 t/s...',
        commBtn: '发布实测 / 留言',
        subTitle: '数据纠错 / 申请收录新硬件或模型',
        subSub: '发现价格变动、新发布的迷你主机或开源模型？提交后核实入库。',
        subName: '硬件 / 模型名称',
        subNamePh: '如：Minisforum MS-S1 Max / Qwen4 新权重',
        subCat: '分类',
        subPrice: '最新价格 / 实测速度',
        subPricePh: '如：¥21,999 或 115 tok/s',
        subUrl: '来源链接（GitHub / 评测帖，选填）',
        subNote: '详细说明（测试环境、后端、量化级别等）',
        subBtn: '提交核实',
        drawerCommentsTitle: '社区实测记录与讨论',
        drawerPostBtn: '提交该硬件实测 / 评论',
      }
    : {
        kicker1: `DATA VERIFIED: ${DATA_UPDATED}`,
        kicker2: 'Sources: llama-bench · Apple MLX · LLMCheck · llm-speed · GPUwerk',
        title: 'AI Local Hardware & Open-Model Benchmarks',
        sub: 'Real decode speeds (tok/s), memory bandwidth, and late-2026 street prices—strictly separating verified lab/community measurements from bandwidth estimates across Qwen4-35B-A3B, Qwen3-32B, DeepSeek V4.1, and Gemma 4 31B.',
        legMeasured: 'Measured (cited raw log)',
        legEst: 'Bandwidth Est. (awaiting direct run)',
        chart1Title: 'Measured Decode Speed Ladder (tok/s)',
        chart1Sub: 'Click any bar for full review sheet',
        chart2Title: 'Price vs. Decode Speed Quadrant',
        chart2Sub: 'Buyable desktop rigs & GPUs (Top-left = Best Value)',
        reviewsEyebrow: 'FEATURED ANALYSIS',
        reviewsHeading: 'Key Late-2026 Local Hardware Takeaways',
        reviewsAction: 'Open Head-to-Head',
        dbEyebrow: 'SEPARATED BENCHMARK DATABASE',
        dbHeading: 'Category-Separated Spec & Benchmark Tables',
        dbLead: 'Apples compared strictly to apples: compute rigs by real tok/s and bandwidth, open models by active params and VRAM, edge maker kits by TOPS and watts.',
        dbTabs: [
          { id: 'compute', label: `Compute & GPUs (${COMPUTE_HARDWARE.length})` },
          { id: 'models', label: `2026 Open Models (${OPEN_MODELS.length})` },
          { id: 'edge', label: `Edge & Maker Kits (${EDGE_HARDWARE.length})` },
        ],
        searchPh: 'Filter by chip, model, or keyword...',
        sorts: [
          { id: 'qwen4', label: 'Sort by Qwen4-35B Speed' },
          { id: 'qwen32', label: 'Sort by Qwen3-32B Dense' },
          { id: 'bw', label: 'Sort by Bandwidth (GB/s)' },
          { id: 'mem', label: 'Sort by Memory Capacity' },
          { id: 'price', label: 'Price: Low to High' },
          { id: 'votes', label: 'Most Community Votes' },
        ],
        pkEyebrow: 'HEAD-TO-HEAD COMPARISON',
        pkHeading: 'Side-by-Side Hardware Comparison',
        pkCopy: 'Copy Summary for X',
        commEyebrow: 'METHODOLOGY & COMMUNITY LOGS',
        commHeading: 'Benchmark Methodology & Submit Your Measured Run',
        methodHtml: `<strong>Why we separate Measured vs. Estimated:</strong> Naive bandwidth multipliers ignore backend gaps (e.g. Vulkan vs. early HIP on Strix Halo), KV-cache memory cliffs, and MoE active-parameter behavior. We prioritize cited public logs from <code>llama-bench</code>, <code>Apple MLX</code>, <code>LLMCheck</code>, <code>llm-speed.com</code>, and <code>GPUwerk</code>, and explicitly mark unmeasured pairs as <strong>EST.</strong> until a verified log is submitted.`,
        commFormTitle: 'Post a Measured Log or Field Note',
        commFormSub: 'No sign-up required. Include hardware, backend, quant, and tok/s.',
        commItemLabel: 'Hardware / Model',
        commAuthorLabel: 'Handle',
        commAuthorPh: 'e.g. local_bench',
        commTagLabel: 'Tag',
        commTags: [
          { v: 'benchmark', l: 'Benchmark Log' },
          { v: 'review', l: 'Review' },
          { v: 'warning', l: 'Heads-up' },
          { v: 'question', l: 'Question' },
        ],
        commBodyLabel: 'Benchmark Details / Comment',
        commBodyPh: 'e.g. RTX 5090 + llama.cpp Q4_K_M on Qwen3-32B: 69.8 tok/s...',
        commBtn: 'Post Log',
        subTitle: 'Submit Correction / New Hardware or Model',
        subSub: 'Spotted a price shift or want to add a verified run?',
        subName: 'Hardware / Model Name',
        subNamePh: 'e.g. Minisforum MS-S1 Max 128GB',
        subCat: 'Category',
        subPrice: 'Price or Measured Speed',
        subPricePh: 'e.g. $3,499 or 115 tok/s',
        subUrl: 'Log / Reference URL (optional)',
        subNote: 'Test setup, runtime, quantization, or notes',
        subBtn: 'Submit for Review',
        drawerCommentsTitle: 'Community Field Logs & Discussion',
        drawerPostBtn: 'Post on This Hardware',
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
          <div class="lab-legend">
            <span class="legend-item"><span class="legend-swatch is-measured"></span>${escapeHtml(t.legMeasured)}</span>
            <span class="legend-item"><span class="legend-swatch is-est"></span>${escapeHtml(t.legEst)}</span>
          </div>
        </div>
      </div>
    </section>

    <section id="charts" class="charts-section">
      <div class="container">
        <div class="workload-bar">
          <div id="workload-tabs" class="workload-tabs" role="tablist">
            ${BENCH_WORKLOADS.map(
              (w, idx) =>
                `<button type="button" class="wl-tab${idx === 0 ? ' is-active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-wl="${escapeAttr(w.id)}">${escapeHtml(isZh ? w.labelZh : w.labelEn)}</button>`
            ).join('')}
          </div>
          <span id="workload-meta" class="workload-meta"></span>
        </div>

        <div class="chart-deck">
          <div class="chart-panel">
            <div class="chart-panel-head">
              <h2>${escapeHtml(t.chart1Title)}</h2>
              <span>${escapeHtml(t.chart1Sub)}</span>
            </div>
            <div id="ladder-list" class="ladder-list"></div>
          </div>

          <div class="chart-panel">
            <div class="chart-panel-head">
              <h2>${escapeHtml(t.chart2Title)}</h2>
              <span>${escapeHtml(t.chart2Sub)}</span>
            </div>
            <div class="scatter-wrap">
              <svg id="scatter-svg" class="scatter-svg" viewBox="0 0 440 310" role="img" aria-label="Price vs Speed Scatter Chart"></svg>
              <div id="scatter-caption" class="scatter-caption"></div>
            </div>
            <div id="scatter-insights" class="scatter-insights"></div>
          </div>
        </div>
      </div>
    </section>

    <section class="page-section page-section-alt" style="padding-block:2.5rem;">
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

    <section id="tables" class="page-section" style="padding-block:2.75rem;">
      <div class="container">
        <div class="section-header" style="margin-bottom:1.5rem;">
          <div>
            <span class="eyebrow" style="margin-bottom:0.45rem;">${escapeHtml(t.dbEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(t.dbHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(t.dbLead)}</p>
        </div>

        <div class="lb-controls">
          <div id="db-tabs" class="lb-tabs" role="tablist">
            ${t.dbTabs
              .map(
                (tb, idx) =>
                  `<button type="button" class="lb-tab${idx === 0 ? ' is-active' : ''}" data-db-tab="${escapeAttr(tb.id)}">${escapeHtml(tb.label)}</button>`
              )
              .join('')}
          </div>
          <div class="lb-right-tools">
            <input id="db-search" class="lb-search" type="search" placeholder="${escapeAttr(t.searchPh)}" aria-label="${escapeAttr(t.searchPh)}">
            <select id="db-sort" class="lb-select" aria-label="Sort">
              ${t.sorts.map((s) => `<option value="${escapeAttr(s.id)}">${escapeHtml(s.label)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div id="db-table-container"></div>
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

    <section id="community" class="page-section" style="padding-block:2.75rem;">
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
                    <option value="compute">${isZh ? '本地算力主机 / GPU' : 'Compute / GPU'}</option>
                    <option value="model">${isZh ? '本地开源模型' : 'Open Model'}</option>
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

  <div id="detail-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Hardware Review Sheet">
    <div class="detail-drawer">
      <div class="drawer-top">
        <span class="mono" style="font-size:0.74rem;color:var(--accent-copper);text-transform:uppercase;">AgentPCB Lab · Review Sheet</span>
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

function renderNotFound(cssFile, jsFile) {
  const locale = LOCALES.zh;
  const bodyHtml = `<main id="main-content" class="container notfound-wrap"><div class="notfound-code">ERROR 404 · PAGE NOT FOUND</div><h1>页面未找到</h1><p>返回首页查看 AI 硬件与本地开源模型实测天梯。</p><div class="hero-actions" style="justify-content:center;"><a class="btn btn-primary" href="/">返回中文首页</a><a class="btn btn-secondary" href="/en/">English Home</a></div></main>`;
  return renderDocument({ locale, metaTitle: '404 | AgentPCB Lab', description: 'Not found', url: '/404.html', altUrl: '/en/', bodyHtml, cssFile, jsFile });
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
      metaTitle: code === 'zh' ? 'AgentPCB Lab — AI 硬件算力与本地开源模型实测天梯 (2026)' : 'AgentPCB Lab — AI Hardware & Local Open-Model Benchmarks (2026)',
      description: locale.siteDesc,
      url,
      altUrl,
      bodyHtml: renderBenchmarkHome(code),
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
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`);
  console.log(`Built ${sitemapUrls.length} pages -> dist/ (${cssFile}, ${jsFile})`);
}

build();
