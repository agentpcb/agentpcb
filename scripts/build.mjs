import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { LOCALES, PAGES } from '../src/content/site-data.mjs';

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
};

function renderHeader(locale, currentUrl, altUrl) {
  const homeHref = locale.prefix ? `${locale.prefix}/` : '/';
  const navItems = locale.nav
    .map((item) => {
      const isCurrent =
        currentUrl === item.href ||
        (item.match !== '/' && currentUrl.startsWith(item.match));
      return `<a class="nav-link" href="${item.href}"${isCurrent ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
    })
    .join('');

  const mobileNavItems = locale.nav
    .map((item) => {
      const isCurrent =
        currentUrl === item.href ||
        (item.match !== '/' && currentUrl.startsWith(item.match));
      return `<li><a href="${item.href}"${isCurrent ? ' aria-current="page"' : ''}><span>${escapeHtml(item.label)}</span><span class="mono" aria-hidden="true">→</span></a></li>`;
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

function renderHomeBody(locale) {
  const h = locale.home;
  const firstStep = h.loopSteps[0];

  return `
  <main id="main-content">
    <section class="hero-section">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">${escapeHtml(h.eyebrow)}</span>
          <h1 class="hero-title">${escapeHtml(h.title)}</h1>
          <p class="hero-subtitle">${escapeHtml(h.subtitle)}</p>
          <div class="hero-actions">
            <a id="cta-primary" class="btn btn-primary" href="${h.primaryCta.href}">${escapeHtml(h.primaryCta.label)} ${ICONS.arrowRight}</a>
            <a id="cta-secondary" class="btn btn-secondary" href="${h.secondaryCta.href}">${escapeHtml(h.secondaryCta.label)}</a>
          </div>
          <div class="hero-spec-strip">
            ${h.specs
              .map(
                (s) => `
              <div>
                <span class="spec-item-label">${escapeHtml(s.label)}</span>
                <span class="spec-item-value">${escapeHtml(s.value)}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <figure class="hero-visual-plate" style="margin:0;">
          <div class="hero-visual-frame">
            <picture>
              <source srcset="/images/esp32-s3-hero.webp" type="image/webp">
              <img src="/images/esp32-s3-hero.jpg" alt="${escapeAttr(h.plateAlt)}" width="1344" height="756" fetchpriority="high">
            </picture>
          </div>
          <figcaption class="hero-plate-caption">
            <strong>${escapeHtml(h.plateCaptionLeft)}</strong>
            <span>${escapeHtml(h.plateCaptionRight)}</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="page-section page-section-alt">
      <div class="container">
        <div class="section-header reveal">
          <div>
            <span class="eyebrow">${escapeHtml(h.pillarsEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(h.pillarsHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(h.pillarsLead)}</p>
        </div>

        <div class="pillars-grid reveal">
          ${h.pillars
            .map(
              (p) => `
            <article class="pillar-col">
              <span class="pillar-num">${escapeHtml(p.num)}</span>
              <h3 class="pillar-title">${escapeHtml(p.title)}</h3>
              <p class="pillar-desc">${escapeHtml(p.desc)}</p>
              <div class="pillar-meta">${escapeHtml(p.meta)}</div>
              <a class="pillar-link" href="${p.href}">${escapeHtml(p.cta)} ${ICONS.arrowRight}</a>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container">
        <div class="section-header reveal">
          <div>
            <span class="eyebrow">${escapeHtml(h.loopEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(h.loopHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(h.loopLead)}</p>
        </div>

        <div class="loop-rail reveal" role="tablist" aria-label="${escapeAttr(h.loopHeading)}">
          ${h.loopSteps
            .map(
              (step, idx) => `
            <button
              type="button"
              id="loop-step-${step.num}"
              class="loop-step-btn${idx === 0 ? ' is-active' : ''}"
              role="tab"
              aria-selected="${idx === 0 ? 'true' : 'false'}"
              data-loop-step="${step.num}"
              data-input="${escapeAttr(step.input)}"
              data-action="${escapeAttr(step.action)}"
              data-output="${escapeAttr(step.output)}"
            >
              <span class="loop-step-num">${escapeHtml(step.num)}</span>
              <span class="loop-step-name">${escapeHtml(step.name)}</span>
              <span class="loop-step-short">${escapeHtml(step.short)}</span>
            </button>`
            )
            .join('')}
        </div>

        <div class="loop-detail-bar reveal" aria-live="polite">
          <div class="loop-detail-cell">
            <span class="loop-detail-label">${escapeHtml(h.loopLabels.input)}</span>
            <span id="loop-detail-input" class="loop-detail-value">${escapeHtml(firstStep.input)}</span>
          </div>
          <div class="loop-detail-cell">
            <span class="loop-detail-label">${escapeHtml(h.loopLabels.action)}</span>
            <span id="loop-detail-action" class="loop-detail-value">${escapeHtml(firstStep.action)}</span>
          </div>
          <div class="loop-detail-cell">
            <span class="loop-detail-label">${escapeHtml(h.loopLabels.output)}</span>
            <span id="loop-detail-output" class="loop-detail-value loop-detail-code">${escapeHtml(firstStep.output)}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="page-section page-section-alt">
      <div class="container">
        <div class="section-header reveal">
          <div>
            <span class="eyebrow">${escapeHtml(h.wbEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(h.wbHeading)}</h2>
          </div>
          <p class="section-lead">${escapeHtml(h.wbLead)}</p>
        </div>

        <div id="kicad-workbench" class="workbench-shell reveal">
          <div class="workbench-topbar">
            <div class="workbench-title">
              <strong>${escapeHtml(h.wbBarTitle)}</strong>
            </div>
            <div class="workbench-tabs" role="tablist" aria-label="ESP32-S3 Rules">
              ${h.wbRules
                .map(
                  (r, idx) => `
                <button type="button" id="wb-tab-${idx}" class="wb-tab${idx === 0 ? ' is-active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-wb-tab="${idx}">${escapeHtml(r.tab)}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="workbench-body">
            <div class="wb-pane">
              <div class="wb-pane-head">
                <span>${escapeHtml(h.wbPaneLeft)}</span>
                <span id="wb-rule-file">${escapeHtml(h.wbRules[0].file)}</span>
              </div>
              <pre class="wb-code"><code id="wb-yaml-code">${escapeHtml(h.wbRules[0].yaml)}</code></pre>
            </div>

            <div class="wb-pane">
              <div class="wb-pane-head">
                <span>${escapeHtml(h.wbPaneRight)}</span>
                <span>KiCad Native</span>
              </div>
              <div id="wb-findings" class="wb-finding-list"></div>
              <div class="wb-status-bar">
                <span>${escapeHtml(h.wbStatusLabels.spec)}: <strong id="wb-status-spec">${escapeHtml(h.wbRules[0].status.spec)}</strong></span>
                <span>${escapeHtml(h.wbStatusLabels.check)}: <strong id="wb-status-check">${escapeHtml(h.wbRules[0].status.check)}</strong></span>
                <span>${escapeHtml(h.wbStatusLabels.evidence)}: <strong id="wb-status-evidence">${escapeHtml(h.wbRules[0].status.evidence)}</strong></span>
              </div>
            </div>
          </div>
          <script id="workbench-data" type="application/json">${JSON.stringify(h.wbRules).replace(/</g, '\\u003c')}</script>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container focus-grid reveal">
        <div>
          <span class="eyebrow">${escapeHtml(h.focusEyebrow)}</span>
          <h2 class="section-heading" style="margin-bottom:1.1rem;">${escapeHtml(h.focusHeading)}</h2>
          <p class="section-lead">${escapeHtml(h.focusLead)}</p>
          <ul class="phase-track" aria-label="Project phases">
            ${h.focusPhases
              .map(
                (p) =>
                  `<li class="phase-item${p.current ? ' is-current' : ''}">${escapeHtml(p.label)}</li>`
              )
              .join('')}
          </ul>
        </div>

        <div class="focus-link-list">
          ${h.focusLinks
            .map(
              (item) => `
            <a class="focus-row-link" href="${item.href}">
              <div>
                <span class="focus-row-title">${escapeHtml(item.title)}</span>
                <span class="focus-row-sub">${escapeHtml(item.sub)}</span>
              </div>
              <span class="focus-row-arrow" aria-hidden="true">↗</span>
            </a>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="page-section page-section-alt">
      <div class="container">
        <div class="section-header reveal">
          <div>
            <span class="eyebrow">${escapeHtml(h.principlesEyebrow)}</span>
            <h2 class="section-heading">${escapeHtml(h.principlesHeading)}</h2>
          </div>
        </div>

        <div class="principles-grid reveal">
          ${h.principles
            .map(
              (pr) => `
            <div class="principle-card">
              <h3>${escapeHtml(pr.title)}</h3>
              <p>${escapeHtml(pr.desc)}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container closing-band reveal">
        <div>
          <h2>${escapeHtml(h.closingHeading)}</h2>
          <p>${escapeHtml(h.closingLead)}</p>
        </div>
        <div class="hero-actions" style="margin-bottom:0;">
          <a class="btn btn-primary" href="${h.closingPrimary.href}">${escapeHtml(h.closingPrimary.label)} ${ICONS.arrowRight}</a>
          <a class="btn btn-secondary" href="${h.closingSecondary.href}">${escapeHtml(h.closingSecondary.label)}</a>
        </div>
      </div>
    </section>
  </main>`;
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
    <p>你访问的路由不存在或已移动。可以返回首页继续浏览 AgentPCB 文档与 ESP32-S3 参考项目。</p>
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

  // Copy public assets
  copyDir(path.join(ROOT, 'public'), DIST);

  // Hash CSS and JS
  const cssContent = fs.readFileSync(path.join(ROOT, 'src/styles/main.css'), 'utf8');
  const jsContent = fs.readFileSync(path.join(ROOT, 'src/scripts/app.js'), 'utf8');
  const cssFile = `main.${hashContent(cssContent)}.css`;
  const jsFile = `app.${hashContent(jsContent)}.js`;
  fs.writeFileSync(path.join(DIST, 'assets', cssFile), cssContent);
  fs.writeFileSync(path.join(DIST, 'assets', jsFile), jsContent);

  const sitemapUrls = [];

  // Build home pages (zh + en)
  for (const code of ['zh', 'en']) {
    const locale = LOCALES[code];
    const url = code === 'zh' ? '/' : '/en/';
    const altUrl = code === 'zh' ? '/en/' : '/';
    const outPath = code === 'zh' ? 'index.html' : 'en/index.html';
    const html = renderDocument({
      locale,
      metaTitle: code === 'zh' ? 'AgentPCB — 面向 AI 硬件智能体的基础设施' : 'AgentPCB — Infrastructure for AI Hardware Agents',
      description: locale.siteDesc,
      url,
      altUrl,
      bodyHtml: renderHomeBody(locale),
      cssFile,
      jsFile,
    });
    const dest = path.join(DIST, outPath);
    ensureDir(path.dirname(dest));
    fs.writeFileSync(dest, html);
    sitemapUrls.push(`${SITE_ORIGIN}${url}`);
  }

  // Build inner pages (zh + en)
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

  // 404.html
  fs.writeFileSync(path.join(DIST, '404.html'), renderNotFound(cssFile, jsFile));

  // sitemap.xml & robots.txt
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
