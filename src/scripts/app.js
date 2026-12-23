(() => {
  'use strict';

  const IS_ZH = (document.documentElement.lang || '').toLowerCase().startsWith('zh');

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- Theme Toggle ---------- */
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll('[data-theme-toggle]');
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('agentpcb-theme', theme); } catch (_) {}
    themeButtons.forEach((btn) => {
      const isDark = theme === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      const sun = btn.querySelector('[data-icon-sun]');
      const moon = btn.querySelector('[data-icon-moon]');
      if (sun && moon) {
        sun.style.display = isDark ? 'block' : 'none';
        moon.style.display = isDark ? 'none' : 'block';
      }
    });
  }
  applyTheme(root.getAttribute('data-theme') || 'light');
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });

  /* ---------- Mobile Header Drawer & Docs Sub-Nav ---------- */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileDrawer.querySelectorAll('a').forEach((l) => l.addEventListener('click', closeDrawer));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) closeDrawer();
    });
  }

  const docsToggle = document.getElementById('mobile-docs-toggle');
  const docsPanel = document.getElementById('mobile-docs-panel');
  if (docsToggle && docsPanel) {
    docsToggle.addEventListener('click', () => {
      const open = docsPanel.classList.toggle('is-open');
      docsToggle.setAttribute('aria-expanded', String(open));
    });
  }

  /* ---------- Code Copy Buttons ---------- */
  document.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const block = btn.closest('.code-block');
      const code = block ? block.querySelector('pre code') : null;
      if (!code) return;
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(code.textContent || '');
        btn.textContent = btn.dataset.copiedLabel || (IS_ZH ? '已复制' : 'Copied');
      } catch (_) {}
      setTimeout(() => { btn.textContent = orig; }, 1500);
    });
  });

  /* ---------- Docs TOC Scroll Spy ---------- */
  const tocLinks = Array.from(document.querySelectorAll('.toc-list a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const headings = tocLinks.map((a) => document.getElementById((a.getAttribute('href') || '').slice(1))).filter(Boolean);
    const setActive = (id) => tocLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-84px 0px -65% 0px', threshold: 0 });
    headings.forEach((h) => obs.observe(h));
  }

  /* ==========================================================================
     AgentPCB Lab — Separated Compute Silicon Index + Global AI Model Index
     ========================================================================== */
  const payloadEl = document.getElementById('bench-payload');
  if (!payloadEl) return;

  let DATA = {};
  try {
    DATA = JSON.parse(payloadEl.textContent || '{}');
  } catch (_) {
    return;
  }

  const COMPUTE_METRICS = DATA.computeMetrics || [];
  const MODEL_METRICS = DATA.modelMetrics || [];
  const COMPUTE = DATA.compute || [];
  const MODELS = DATA.models || [];
  const EDGE = DATA.edge || [];
  const PRESETS = DATA.presets || [];

  const COMPUTE_MAP = new Map(COMPUTE.map((h) => [h.id, h]));
  const MODEL_MAP = new Map(MODELS.map((m) => [m.id, m]));
  const ALL_BY_ID = new Map([...COMPUTE, ...MODELS, ...EDGE].map((x) => [x.id, x]));

  const STATE = {
    // Section 01: Compute
    cMetric: COMPUTE_METRICS[0]?.id || 'peakTops',
    cTier: 'datacenter', // datacenter | desktop | all
    cBrand: 'all',
    cTableTier: 'all',
    cSearch: '',
    cSort: 'peakTops',
    cShowAll: false,

    // Section 02: Models
    mMetric: MODEL_METRICS[0]?.id || 'aaIndex',
    mFilter: 'all', // all | closed | open | china | local
    mSearch: '',
    mSort: 'aaIndex',

    // Section 03: PK
    pkA: PRESETS[0]?.a || COMPUTE[0]?.id || '',
    pkB: PRESETS[0]?.b || COMPUTE[1]?.id || '',

    // Drawer & Community
    drawerItemId: null,
    drawerKind: null, // 'compute' | 'model'
    votes: {},
    myVotes: {},
    commentCounts: {},
    recentComments: [],
  };

  const TAG_LABELS = IS_ZH
    ? { benchmark: '实测数据', review: '使用评价', warning: '行情/避坑', question: '选型咨询' }
    : { benchmark: 'Benchmark', review: 'Review', warning: 'Heads-up', question: 'Question' };

  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts * 1000);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function fmtTops(val) {
    if (!val) return '—';
    if (val >= 10000) return `${(val / 1000).toFixed(1)} PFLOPS`;
    if (val >= 1000) return `${(val / 1000).toFixed(2)} P (${val.toLocaleString()} TOPS)`;
    return `${val.toLocaleString()} TOPS`;
  }

  function fmtTopsShort(val) {
    if (!val) return '—';
    if (val >= 1000) return `${(val / 1000).toFixed(val >= 10000 ? 1 : 2)} P`;
    return `${val} TOPS`;
  }

  function fmtBw(bw) {
    if (!bw) return '—';
    return bw >= 1000 ? `${(bw / 1000).toFixed(bw % 1000 === 0 ? 1 : 2)} TB/s` : `${bw} GB/s`;
  }

  function brandChip(brand) {
    const cls = brand === 'NVIDIA' ? 'is-nvidia' : brand === 'AMD' ? 'is-amd' : brand === 'Apple' ? 'is-apple' : 'is-huawei';
    const label = brand === 'Huawei' && IS_ZH ? '昇腾' : brand;
    return `<span class="brand-chip ${cls}">${esc(label)}</span>`;
  }

  function tierLabel(tier) {
    if (tier === 'datacenter') return IS_ZH ? '数据中心卡' : 'Datacenter';
    if (tier === 'workstation') return IS_ZH ? '工作站/主机' : 'Workstation';
    return IS_ZH ? '消费级独显' : 'Consumer GPU';
  }

  function getComputeMetricVal(hw, metricId) {
    if (metricId === 'peakTops') return hw.peakTops || 0;
    if (metricId === 'bf16Tflops') return hw.bf16Tflops || 0;
    if (metricId === 'bandwidthGbs') return hw.bandwidthGbs || 0;
    if (metricId === 'memoryGb') return hw.memoryGb || 0;
    if (metricId === 'llmDecode') return hw.repDecode?.tok || 0;
    return hw.peakTops || 0;
  }

  function fmtComputeMetricVal(hw, metricId) {
    const v = getComputeMetricVal(hw, metricId);
    if (metricId === 'peakTops') return fmtTopsShort(v);
    if (metricId === 'bf16Tflops') return `${v.toLocaleString()} TFLOPS`;
    if (metricId === 'bandwidthGbs') return fmtBw(v);
    if (metricId === 'memoryGb') return `${v} GB`;
    if (metricId === 'llmDecode') return v ? `${v.toFixed(1)} tok/s` : '—';
    return String(v);
  }

  function getModelMetricVal(m, metricId) {
    if (metricId === 'aaIndex') return m.aaIndex || 0;
    if (metricId === 'coding') return m.coding || 0;
    if (metricId === 'reasoning') return m.reasoning || 0;
    if (metricId === 'value') {
      // Intelligence points per sqrt(blendedPrice) — rewards both high intelligence & low cost
      return Number((m.aaIndex / Math.pow(Math.max(0.15, m.blendedPrice), 0.42)).toFixed(1));
    }
    return m.aaIndex || 0;
  }

  function getVotes(id) {
    return STATE.votes[id] || { up: 0, down: 0 };
  }

  function renderVoteHtml(id) {
    const v = getVotes(id);
    const mine = STATE.myVotes[id];
    return `
      <div class="vote-group">
        <button type="button" class="vote-btn${mine === 'up' ? ' is-voted-up' : ''}" data-vote-item="${esc(id)}" data-vote-dir="up" title="${IS_ZH ? '推荐' : 'Upvote'}">▲ <span>${v.up}</span></button>
        <button type="button" class="vote-btn${mine === 'down' ? ' is-voted-down' : ''}" data-vote-item="${esc(id)}" data-vote-dir="down" title="${IS_ZH ? '偏贵/不推荐' : 'Downvote'}">▼ <span>${v.down}</span></button>
      </div>`;
  }

  function overallRating(hw) {
    const r = hw.ratings;
    if (!r) return '8.0';
    return (r.speed * 0.35 + r.capacity * 0.25 + r.efficiency * 0.2 + r.ecosystem * 0.2).toFixed(1);
  }

  /* ==========================================================================
     SECTION 01: AI COMPUTE SILICON CHARTS & FULL TABLE
     ========================================================================== */
  function renderComputeCharts() {
    const metric = COMPUTE_METRICS.find((m) => m.id === STATE.cMetric) || COMPUTE_METRICS[0];
    if (!metric) return;

    document.querySelectorAll('[data-cmetric]').forEach((b) => {
      const active = b.dataset.cmetric === metric.id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-ctier]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.ctier === STATE.cTier);
    });

    const metaEl = document.getElementById('compute-metric-meta');
    if (metaEl) metaEl.textContent = IS_ZH ? metric.metaZh : metric.metaEn;

    const c1Title = document.getElementById('compute-chart1-title');
    if (c1Title) c1Title.textContent = IS_ZH ? metric.labelZh : metric.labelEn;

    let pool = COMPUTE.slice();
    if (STATE.cTier === 'datacenter') pool = pool.filter((h) => h.tier === 'datacenter');
    else if (STATE.cTier === 'desktop') pool = pool.filter((h) => h.tier !== 'datacenter');

    pool.sort((a, b) => getComputeMetricVal(b, metric.id) - getComputeMetricVal(a, metric.id));
    const displayRows = STATE.cTier === 'all' ? pool.slice(0, 14) : pool;
    const maxVal = Math.max(1, ...displayRows.map((h) => getComputeMetricVal(h, metric.id)));

    const ladderEl = document.getElementById('compute-ladder');
    if (ladderEl) {
      ladderEl.innerHTML = displayRows
        .map((hw) => {
          const val = getComputeMetricVal(hw, metric.id);
          const pct = Math.max(4, Math.round((val / maxVal) * 100));
          const valStr = fmtComputeMetricVal(hw, metric.id);
          const priceNote = IS_ZH
            ? `${hw.globalPriceZh} · ${hw.chinaPriceZh}`
            : `${hw.globalPriceEn} · ${hw.chinaPriceEn}`;
          const subSrc =
            metric.id === 'peakTops'
              ? `${IS_ZH ? hw.peakLabelZh : hw.peakLabelEn} · ${hw.memoryGb}GB · ${fmtBw(hw.bandwidthGbs)}`
              : metric.id === 'llmDecode'
              ? `${IS_ZH ? hw.repDecode.labelZh : hw.repDecode.labelEn} · ${hw.repDecode.src}`
              : `${hw.arch} · ${hw.memoryGb}GB · ${fmtBw(hw.bandwidthGbs)} · ${hw.powerW}W`;
          const isEstBar = metric.id === 'llmDecode' && hw.repDecode?.type === 'est';
          return `
          <button type="button" class="ladder-row" data-open-compute="${esc(hw.id)}">
            <div class="ladder-row-top">
              <div class="ladder-row-left">
                ${brandChip(hw.brand)}
                <span class="ladder-name" style="white-space:nowrap;">${esc(hw.name)}</span>
                <span class="ladder-sub-spec">${esc(priceNote)}</span>
              </div>
              <div class="ladder-val-group">
                ${metric.id === 'llmDecode' ? `<span class="prov-tag ${isEstBar ? 'is-est' : 'is-measured'}">${isEstBar ? (IS_ZH ? '估算' : 'EST') : (IS_ZH ? '实测' : 'MEAS')}</span>` : ''}
                <span class="ladder-tok">${esc(valStr)}</span>
              </div>
            </div>
            <div class="ladder-track">
              <div class="ladder-fill${isEstBar ? ' is-est' : hw.brand === 'AMD' ? ' is-open' : ''}" style="width:${pct}%"></div>
            </div>
            <div class="ladder-src">${esc(subSrc)}</div>
          </button>`;
        })
        .join('');
    }

    renderComputeScatter(displayRows, metric);
    renderComputeInsights(displayRows, metric);
  }

  function renderComputeScatter(rows, metric) {
    const svg = document.getElementById('compute-scatter-svg');
    const cap = document.getElementById('compute-scatter-caption');
    const c2Title = document.getElementById('compute-chart2-title');
    const c2Sub = document.getElementById('compute-chart2-sub');
    if (!svg) return;

    const isDC = STATE.cTier === 'datacenter';
    const isAll = STATE.cTier === 'all';

    let pts;
    let xLabel;
    let fmtX;
    if (isDC) {
      pts = rows.filter((h) => h.hourlyUsd > 0 && getComputeMetricVal(h, metric.id) > 0).map((h) => ({
        hw: h,
        x: h.hourlyUsd,
        y: getComputeMetricVal(h, metric.id),
      }));
      xLabel = IS_ZH ? '海外/云端参考租价 ($ / 小时) →' : 'Cloud Hourly Rate ($/hr) →';
      fmtX = (v) => `$${v.toFixed(1)}/h`;
      if (c2Title) c2Title.textContent = IS_ZH ? '算力 × 云端租价 ($/时)' : 'Compute vs. Cloud Rate ($/hr)';
      if (c2Sub) c2Sub.textContent = IS_ZH ? '左上角 = 每美元/小时算力更高' : 'Top-left = More compute per $/hr';
    } else if (isAll) {
      pts = rows.filter((h) => h.memoryGb > 0 && getComputeMetricVal(h, metric.id) > 0).map((h) => ({
        hw: h,
        x: h.memoryGb,
        y: getComputeMetricVal(h, metric.id),
      }));
      xLabel = IS_ZH ? '单卡 / 单机显存容量 (GB) →' : 'Memory Capacity (GB) →';
      fmtX = (v) => `${Math.round(v)}GB`;
      if (c2Title) c2Title.textContent = IS_ZH ? '算力 × 显存容量象限图' : 'Compute vs. Memory Capacity';
      if (c2Sub) c2Sub.textContent = IS_ZH ? '右上角 = 算力与大显存兼得' : 'Top-right = High compute & VRAM';
    } else {
      pts = rows.filter((h) => !h.isCloud && h.priceUsd > 0 && getComputeMetricVal(h, metric.id) > 0).map((h) => ({
        hw: h,
        x: h.priceUsd,
        y: getComputeMetricVal(h, metric.id),
      }));
      xLabel = IS_ZH ? '国际参考首发/零售价 ($ USD) →' : 'Global Street / MSRP Price ($ USD) →';
      fmtX = (v) => (v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${Math.round(v)}`);
      if (c2Title) c2Title.textContent = IS_ZH ? '算力 × 国际价格象限图' : 'Compute vs. Global Price ($)';
      if (c2Sub) c2Sub.textContent = IS_ZH ? '左上角 = 桌面独显/主机性价比王' : 'Top-left = Best Desktop Value';
    }

    const W = 440, H = 300;
    const padL = 56, padR = 22, padT = 20, padB = 42;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxX = Math.max(1, ...pts.map((p) => p.x)) * 1.12;
    const maxY = Math.max(1, ...pts.map((p) => p.y)) * 1.15;

    const sx = (v) => padL + (v / maxX) * plotW;
    const sy = (v) => padT + plotH - (v / maxY) * plotH;

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const yv = (maxY / 4) * i;
      const y = sy(yv);
      const yTxt = metric.id === 'peakTops' && maxY >= 2000 ? `${(yv / 1000).toFixed(1)}P` : Math.round(yv);
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--hairline)" stroke-dasharray="3 3"/>`;
      grid += `<text x="${padL - 7}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-family="var(--font-mono)" font-size="9.5">${yTxt}</text>`;
    }
    for (let i = 0; i <= 4; i++) {
      const xv = (maxX / 4) * i;
      const x = sx(xv);
      grid += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${H - padB}" stroke="var(--hairline)" stroke-dasharray="3 3"/>`;
      grid += `<text x="${x.toFixed(1)}" y="${H - padB + 15}" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-mono)" font-size="9.5">${fmtX(xv)}</text>`;
    }

    const axes = `
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="var(--hairline-strong)"/>
      <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--hairline-strong)"/>
      <text x="${padL + plotW / 2}" y="${H - 7}" text-anchor="middle" fill="var(--ink-secondary)" font-family="var(--font-mono)" font-size="10">${esc(xLabel)}</text>
      <text x="14" y="${padT + plotH / 2}" text-anchor="middle" transform="rotate(-90 14 ${padT + plotH / 2})" fill="var(--ink-secondary)" font-family="var(--font-mono)" font-size="10">${esc(metric.unit)} ↑</text>
    `;

    const placed = [];
    const circleEls = [];
    const labelEls = [];
    pts
      .slice()
      .sort((a, b) => b.y - a.y)
      .forEach((p) => {
        const cx = sx(p.x);
        const cy = sy(p.y);
        const shortName = p.hw.name
          .replace(/^NVIDIA\s+/i, '')
          .replace(/^AMD\s+(Instinct|Radeon|Ryzen)\s+/i, '')
          .replace(/^Apple\s+Mac\s+(Studio|mini)\s+/i, '')
          .replace(/^华为\s+昇腾\s+/i, '')
          .replace(/\s*\(.*?\)/g, '')
          .trim()
          .slice(0, 14);
        const fill = p.hw.brand === 'AMD' ? 'var(--accent-copper)' : p.hw.brand === 'Apple' ? 'var(--ink-primary)' : 'var(--accent-primary)';
        const anchor = cx > W - 115 ? 'end' : 'start';
        const dx = anchor === 'end' ? -9 : 9;
        let ly = cy + 3;
        let showLabel = true;
        for (const prev of placed) {
          if (Math.abs(prev.x - cx) < 62 && Math.abs(prev.y - ly) < 13) {
            const altUp = cy - 11;
            const altDn = cy + 14;
            const okUp = altUp > padT + 10 && placed.every((q) => Math.abs(q.x - cx) >= 62 || Math.abs(q.y - altUp) >= 13);
            const okDn = altDn < H - padB - 4 && placed.every((q) => Math.abs(q.x - cx) >= 62 || Math.abs(q.y - altDn) >= 13);
            if (okUp) ly = altUp;
            else if (okDn) ly = altDn;
            else showLabel = false;
            break;
          }
        }
        if (showLabel) placed.push({ x: cx, y: ly });
        circleEls.push(`<g class="scatter-dot" data-open-compute="${esc(p.hw.id)}"><title>${esc(p.hw.name)}: ${esc(fmtComputeMetricVal(p.hw, metric.id))} · ${esc(IS_ZH ? p.hw.globalPriceZh : p.hw.globalPriceEn)}</title><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="${fill}" stroke="var(--bg-surface)" stroke-width="1.6"/></g>`);
        if (showLabel) {
          labelEls.push(`<text class="scatter-dot" data-open-compute="${esc(p.hw.id)}" x="${(cx + dx).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" fill="var(--ink-primary)" font-family="var(--font-mono)" font-size="9.2" font-weight="500">${esc(shortName)}</text>`);
        }
      });

    svg.innerHTML = grid + axes + circleEls.join('') + labelEls.join('');
    if (cap) {
      cap.textContent = IS_ZH
        ? '图例：深绿点 = NVIDIA/昇腾 · 铜红点 = AMD · 炭黑点 = Apple · 点击任意散点查看完整规格与双轨价'
        : 'Legend: Emerald = NVIDIA/Ascend · Copper = AMD · Ink = Apple · Click any dot for full spec sheet';
    }
  }

  function renderComputeInsights(rows, metric) {
    const el = document.getElementById('compute-insights');
    if (!el || !rows.length) return;
    const leader = rows[0];
    const isDC = STATE.cTier === 'datacenter';
    let bestValItem = null;
    let bestValLabel = '';
    if (isDC) {
      const priced = rows.filter((h) => h.hourlyUsd > 0 && getComputeMetricVal(h, metric.id) > 0);
      bestValItem = priced.slice().sort((a, b) => getComputeMetricVal(b, metric.id) / b.hourlyUsd - getComputeMetricVal(a, metric.id) / a.hourlyUsd)[0];
      if (bestValItem) {
        const ratio = getComputeMetricVal(bestValItem, metric.id) / bestValItem.hourlyUsd;
        bestValLabel = `${ratio >= 100 ? Math.round(ratio) : ratio.toFixed(1)} ${metric.unit} / ($/h) · $${bestValItem.hourlyUsd}/h`;
      }
    } else {
      const priced = rows.filter((h) => !h.isCloud && h.priceUsd > 0 && getComputeMetricVal(h, metric.id) > 0);
      bestValItem = priced.slice().sort((a, b) => getComputeMetricVal(b, metric.id) / b.priceUsd - getComputeMetricVal(a, metric.id) / a.priceUsd)[0];
      if (bestValItem) {
        const ratio = (getComputeMetricVal(bestValItem, metric.id) / bestValItem.priceUsd) * 1000;
        bestValLabel = `${ratio >= 100 ? Math.round(ratio) : ratio.toFixed(1)} ${metric.unit} / $1k · ${IS_ZH ? bestValItem.globalPriceZh : bestValItem.globalPriceEn}`;
      }
    }

    el.innerHTML = `
      <div class="insight-kpi-row">
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? '本组算力榜首' : 'Tier Leader'}</span>
          <span class="insight-kpi-v">${esc(leader.name)}</span>
          <span class="insight-kpi-s">${esc(fmtComputeMetricVal(leader, metric.id))} · ${leader.memoryGb}GB</span>
        </div>
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${isDC ? (IS_ZH ? '云租单位算力最值' : 'Best Cloud Compute/$') : (IS_ZH ? '每千美元算力最值' : 'Best Desktop Compute/$')}</span>
          <span class="insight-kpi-v">${bestValItem ? esc(bestValItem.name) : '—'}</span>
          <span class="insight-kpi-s">${esc(bestValLabel)}</span>
        </div>
      </div>
      <p class="insight-note">${esc(IS_ZH ? metric.insightZh : metric.insightEn)}</p>
    `;
  }

  function renderComputeTable() {
    const container = document.getElementById('compute-table-container');
    if (!container) return;

    document.querySelectorAll('[data-cbrand]').forEach((b) => b.classList.toggle('is-active', b.dataset.cbrand === STATE.cBrand));
    document.querySelectorAll('[data-ctabletier]').forEach((b) => b.classList.toggle('is-active', b.dataset.ctabletier === STATE.cTableTier));

    const q = STATE.cSearch.trim().toLowerCase();
    const list = COMPUTE.filter((hw) => {
      if (STATE.cBrand !== 'all' && hw.brand !== STATE.cBrand) return false;
      if (STATE.cTableTier !== 'all' && hw.tier !== STATE.cTableTier) return false;
      if (!q) return true;
      const hay = `${hw.name} ${hw.brand} ${hw.arch} ${hw.config} ${hw.globalPriceZh} ${hw.chinaPriceZh} ${hw.computeFlops}`.toLowerCase();
      return hay.includes(q);
    }).sort((a, b) => {
      if (STATE.cSort === 'peakTops') return (b.peakTops || 0) - (a.peakTops || 0);
      if (STATE.cSort === 'bf16Tflops') return (b.bf16Tflops || 0) - (a.bf16Tflops || 0);
      if (STATE.cSort === 'bandwidthGbs') return b.bandwidthGbs - a.bandwidthGbs;
      if (STATE.cSort === 'memoryGb') return b.memoryGb - a.memoryGb;
      if (STATE.cSort === 'priceAsc') return (a.priceUsd || 999999) - (b.priceUsd || 999999);
      if (STATE.cSort === 'votes') return getVotes(b.id).up - getVotes(a.id).up;
      return (b.peakTops || 0) - (a.peakTops || 0);
    });

    if (!list.length) {
      container.innerHTML = `<div style="padding:2rem;text-align:center;color:var(--ink-muted);font-family:var(--font-mono);">${IS_ZH ? '未找到匹配的芯片，请清空筛选重试。' : 'No matching chips found.'}</div>`;
      return;
    }

    const isFiltered = STATE.cBrand !== 'all' || STATE.cTableTier !== 'all' || Boolean(q);
    const showLimit = !isFiltered && !STATE.cShowAll && list.length > 12;
    const visible = showLimit ? list.slice(0, 12) : list;

    const headHtml = IS_ZH
      ? `<tr><th style="width:40px">#</th><th>芯片型号与架构</th><th>峰值 AI 算力</th><th>BF16 稠密 / FP8</th><th>显存 / 带宽 / 功耗</th><th>国际价 (USD)</th><th>国内价 (CNY)</th><th style="width:168px">互动 / 详情</th></tr>`
      : `<tr><th style="width:40px">#</th><th>Silicon & Arch</th><th>Peak AI Compute</th><th>Dense BF16 / FP8</th><th>VRAM / BW / TDP</th><th>Global (USD)</th><th>China (CNY)</th><th style="width:168px">Actions</th></tr>`;

    const rowsHtml = visible
      .map((hw, idx) => {
        const gMain = IS_ZH ? hw.globalPriceZh : hw.globalPriceEn;
        const gSub = IS_ZH ? hw.globalPriceSubZh : hw.globalPriceSubEn;
        const cMain = IS_ZH ? hw.chinaPriceZh : hw.chinaPriceEn;
        const cSub = IS_ZH ? hw.chinaPriceSubZh : hw.chinaPriceSubEn;
        const fp8Txt = hw.fp8Tflops ? `FP8 ${hw.fp8Tflops.toLocaleString()} T` : (IS_ZH ? '无原生 FP8' : 'No native FP8');
        return `
        <tr>
          <td class="rank-cell${idx < 3 ? ' is-top' : ''}">${String(idx + 1).padStart(2, '0')}</td>
          <td>
            <div class="item-name-cell">
              <button type="button" class="item-title-btn" data-open-compute="${esc(hw.id)}">${brandChip(hw.brand)}${esc(hw.name)}</button>
              <span class="item-sub">${esc(tierLabel(hw.tier))} · ${esc(hw.arch)}</span>
            </div>
          </td>
          <td>
            <div class="dual-price-cell">
              <span class="dual-price-main" style="color:var(--accent-primary);">${esc(fmtTopsShort(hw.peakTops))}</span>
              <span class="dual-price-sub">${esc(IS_ZH ? hw.peakLabelZh : hw.peakLabelEn)}</span>
            </div>
          </td>
          <td>
            <div class="dual-price-cell">
              <span class="dual-price-main">${hw.bf16Tflops.toLocaleString()} TFLOPS</span>
              <span class="dual-price-sub">${esc(fp8Txt)}</span>
            </div>
          </td>
          <td>
            <div class="dual-price-cell">
              <span class="dual-price-main">${hw.memoryGb} GB · ${esc(fmtBw(hw.bandwidthGbs))}</span>
              <span class="dual-price-sub">${hw.powerW}W TDP · ${esc(hw.config.split('·')[0].trim())}</span>
            </div>
          </td>
          <td>
            <div class="dual-price-cell">
              <span class="dual-price-main">${esc(gMain)}</span>
              <span class="dual-price-sub">${esc(gSub)}</span>
            </div>
          </td>
          <td>
            <div class="dual-price-cell">
              <span class="dual-price-main" style="color:var(--accent-copper);">${esc(cMain)}</span>
              <span class="dual-price-sub">${esc(cSub)}</span>
            </div>
          </td>
          <td>
            <div class="action-cell">
              ${renderVoteHtml(hw.id)}
              <button type="button" class="mini-btn" data-pk-pick="${esc(hw.id)}">PK</button>
              <button type="button" class="mini-btn" data-open-compute="${esc(hw.id)}">${IS_ZH ? '详情' : 'Spec'}</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    const cardsHtml = visible
      .map((hw, idx) => {
        const gMain = IS_ZH ? hw.globalPriceZh : hw.globalPriceEn;
        const cMain = IS_ZH ? hw.chinaPriceZh : hw.chinaPriceEn;
        return `
        <article class="lb-mcard">
          <div class="lb-mcard-head">
            <div>
              <span class="mono" style="font-size:0.7rem;color:var(--accent-copper);">#${String(idx + 1).padStart(2, '0')} · ${esc(tierLabel(hw.tier))}</span>
              <div style="margin-top:0.2rem;">
                <button type="button" class="item-title-btn" data-open-compute="${esc(hw.id)}">${brandChip(hw.brand)}${esc(hw.name)}</button>
              </div>
              <div class="item-sub">${esc(hw.arch)} · ${hw.memoryGb}GB · ${esc(fmtBw(hw.bandwidthGbs))} · ${hw.powerW}W</div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div class="mono" style="font-size:0.95rem;font-weight:700;color:var(--accent-primary);">${esc(fmtTopsShort(hw.peakTops))}</div>
              <div class="mono" style="font-size:0.68rem;color:var(--ink-muted);">BF16 ${hw.bf16Tflops}T</div>
            </div>
          </div>
          <div class="lb-mcard-metrics">
            <div class="m-metric"><span class="m-metric-k">${IS_ZH ? '国际价 (USD)' : 'Global USD'}</span><span class="m-metric-v">${esc(gMain)}</span></div>
            <div class="m-metric"><span class="m-metric-k">${IS_ZH ? '国内价 (CNY)' : 'China CNY'}</span><span class="m-metric-v" style="color:var(--accent-copper);">${esc(cMain)}</span></div>
            <div class="m-metric"><span class="m-metric-k">${IS_ZH ? '峰值算力' : 'Peak AI'}</span><span class="m-metric-v">${esc(IS_ZH ? hw.peakLabelZh : hw.peakLabelEn)}</span></div>
          </div>
          <div class="lb-mcard-foot">
            ${renderVoteHtml(hw.id)}
            <div style="display:flex;gap:0.35rem;">
              <button type="button" class="mini-btn" data-pk-pick="${esc(hw.id)}">PK</button>
              <button type="button" class="mini-btn" data-open-compute="${esc(hw.id)}">${IS_ZH ? '规格卡' : 'Spec'}</button>
            </div>
          </div>
        </article>`;
      })
      .join('');

    const expandHtml = !isFiltered && list.length > 12
      ? `<div class="table-expand-row"><button type="button" class="btn btn-secondary" style="padding:0.46rem 1.15rem;font-size:0.82rem;" data-toggle-compute-all>${
          STATE.cShowAll
            ? (IS_ZH ? '收起至前 12 款' : 'Collapse to Top 12')
            : (IS_ZH ? `展开全部 ${list.length} 款芯片（含 5070 Ti / 5060 Ti / 4090 / 3090 / Mac Studio / H20 / 昇腾 910B） ↓` : `Show All ${list.length} GPUs & Nodes (5070 Ti / 4090 / 3090 / Mac / H20 / Ascend) ↓`)
        }</button></div>`
      : '';

    container.innerHTML = `<div class="lb-table-wrap"><table class="lb-table"><thead>${headHtml}</thead><tbody>${rowsHtml}</tbody></table>${expandHtml}</div><div class="lb-mobile-cards">${cardsHtml}${expandHtml}</div>`;
  }

  /* ==========================================================================
     SECTION 02: GLOBAL AI MODEL BENCHMARK INDEX (ARTIFICIAL ANALYSIS V5.1 STYLE)
     ========================================================================== */
  function getFilteredModels() {
    const q = STATE.mSearch.trim().toLowerCase();
    return MODELS.filter((m) => {
      if (STATE.mFilter === 'closed' && m.weights !== 'closed') return false;
      if (STATE.mFilter === 'open' && m.weights !== 'open') return false;
      if (STATE.mFilter === 'china' && m.origin !== 'china') return false;
      if (STATE.mFilter === 'local' && !m.localRunnable) return false;
      if (!q) return true;
      const hay = `${m.name} ${m.org} ${m.license} ${m.skillBadgeZh} ${m.skillBadgeEn} ${m.paramsZh} ${m.verdictZh}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderModelCharts() {
    const metric = MODEL_METRICS.find((m) => m.id === STATE.mMetric) || MODEL_METRICS[0];
    if (!metric) return;

    document.querySelectorAll('[data-mmetric]').forEach((b) => {
      const active = b.dataset.mmetric === metric.id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-mfilter]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.mfilter === STATE.mFilter);
    });

    const metaEl = document.getElementById('model-metric-meta');
    if (metaEl) metaEl.textContent = IS_ZH ? metric.metaZh : metric.metaEn;

    const m1Title = document.getElementById('model-chart1-title');
    if (m1Title) m1Title.textContent = IS_ZH ? metric.labelZh : metric.labelEn;

    const rows = getFilteredModels()
      .slice()
      .sort((a, b) => getModelMetricVal(b, metric.id) - getModelMetricVal(a, metric.id));
    const maxVal = Math.max(10, ...rows.map((m) => getModelMetricVal(m, metric.id)));

    const ladderEl = document.getElementById('model-ladder');
    if (ladderEl) {
      ladderEl.innerHTML = rows
        .map((m) => {
          const val = getModelMetricVal(m, metric.id);
          const pct = Math.max(5, Math.round((val / maxVal) * 100));
          const isOpen = m.weights === 'open';
          const priceStr = `$${m.inputPrice} / $${m.outputPrice}`;
          return `
          <button type="button" class="ladder-row" data-open-model="${esc(m.id)}">
            <div class="ladder-row-top">
              <div class="ladder-row-left">
                <span class="prov-tag ${isOpen ? 'is-est' : 'is-measured'}">${isOpen ? (IS_ZH ? '开源' : 'OPEN') : (IS_ZH ? '闭源' : 'API')}</span>
                <span class="ladder-name" style="white-space:nowrap;">${esc(m.name)}</span>
                <span class="ladder-sub-spec">${esc(m.org)} · ${esc(priceStr)}/1M</span>
              </div>
              <div class="ladder-val-group">
                <span class="ladder-tok">${val.toFixed(1)}</span>
              </div>
            </div>
            <div class="ladder-track">
              <div class="ladder-fill${isOpen ? ' is-open' : ''}" style="width:${pct}%"></div>
            </div>
            <div class="ladder-src">${esc(IS_ZH ? m.skillBadgeZh : m.skillBadgeEn)} · ${esc(m.context)} Context · ${esc(m.license)}</div>
          </button>`;
        })
        .join('');
    }

    renderModelScatter(rows, metric);
    renderModelInsights(rows, metric);
  }

  function renderModelScatter(rows, metric) {
    const svg = document.getElementById('model-scatter-svg');
    const cap = document.getElementById('model-scatter-caption');
    if (!svg) return;

    const W = 440, H = 300;
    const padL = 48, padR = 22, padT = 20, padB = 42;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // Log scale for blended API price ($0.10 to $25)
    const minLog = Math.log10(0.1);
    const maxLog = Math.log10(25);
    const sx = (price) => {
      const clamped = Math.max(0.1, Math.min(25, price));
      return padL + ((Math.log10(clamped) - minLog) / (maxLog - minLog)) * plotW;
    };

    const yValues = rows.map((m) => (metric.id === 'value' ? m.aaIndex : getModelMetricVal(m, metric.id)));
    const minY = Math.max(0, Math.floor((Math.min(...yValues, 25) - 5) / 10) * 10);
    const maxY = Math.ceil((Math.max(...yValues, 65) + 5) / 10) * 10;
    const sy = (v) => padT + plotH - ((v - minY) / Math.max(1, maxY - minY)) * plotH;

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const yv = minY + ((maxY - minY) / 4) * i;
      const y = sy(yv);
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--hairline)" stroke-dasharray="3 3"/>`;
      grid += `<text x="${padL - 7}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-family="var(--font-mono)" font-size="9.5">${Math.round(yv)}</text>`;
    }

    const xTicks = [0.15, 0.5, 1, 3, 8, 20];
    xTicks.forEach((xv) => {
      const x = sx(xv);
      grid += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${H - padB}" stroke="var(--hairline)" stroke-dasharray="3 3"/>`;
      grid += `<text x="${x.toFixed(1)}" y="${H - padB + 15}" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-mono)" font-size="9.5">$${xv}</text>`;
    });

    const yAxisTitle = metric.id === 'coding' ? 'Coding ↑' : metric.id === 'reasoning' ? 'Reasoning ↑' : 'AA Index v5.1 ↑';
    const xAxisTitle = IS_ZH ? 'API 混合单价 ($ / 1M tokens · 对数坐标) →' : 'Blended API Price ($/1M tokens · Log Scale) →';
    const axes = `
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="var(--hairline-strong)"/>
      <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--hairline-strong)"/>
      <text x="${padL + plotW / 2}" y="${H - 7}" text-anchor="middle" fill="var(--ink-secondary)" font-family="var(--font-mono)" font-size="10">${esc(xAxisTitle)}</text>
      <text x="14" y="${padT + plotH / 2}" text-anchor="middle" transform="rotate(-90 14 ${padT + plotH / 2})" fill="var(--ink-secondary)" font-family="var(--font-mono)" font-size="10">${esc(yAxisTitle)}</text>
    `;

    const placed = [];
    const circleEls = [];
    const labelEls = [];
    rows
      .slice()
      .sort((a, b) => b.aaIndex - a.aaIndex)
      .forEach((m) => {
        const yv = metric.id === 'value' ? m.aaIndex : getModelMetricVal(m, metric.id);
        const cx = sx(m.blendedPrice);
        const cy = sy(yv);
        const fill = m.weights === 'open' ? 'var(--accent-copper)' : 'var(--accent-primary)';
        const anchor = cx > W - 115 ? 'end' : 'start';
        const dx = anchor === 'end' ? -8 : 8;
        let ly = cy + 3;
        let showLabel = true;
        for (const prev of placed) {
          if (Math.abs(prev.x - cx) < 68 && Math.abs(prev.y - ly) < 13) {
            const altUp = cy - 11;
            const altDn = cy + 14;
            const okUp = altUp > padT + 10 && placed.every((q) => Math.abs(q.x - cx) >= 68 || Math.abs(q.y - altUp) >= 13);
            const okDn = altDn < H - padB - 4 && placed.every((q) => Math.abs(q.x - cx) >= 68 || Math.abs(q.y - altDn) >= 13);
            if (okUp) ly = altUp;
            else if (okDn) ly = altDn;
            else showLabel = false;
            break;
          }
        }
        const label = m.name.replace(/\s*\(1214\)/, '').replace(/^Claude\s+/, '').slice(0, 14);
        if (showLabel) placed.push({ x: cx, y: ly });
        circleEls.push(`<g class="scatter-dot" data-open-model="${esc(m.id)}"><title>${esc(m.name)}: ${yv} · $${m.inputPrice}/$${m.outputPrice} per 1M</title><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="${fill}" stroke="var(--bg-surface)" stroke-width="1.6"/></g>`);
        if (showLabel) {
          labelEls.push(`<text class="scatter-dot" data-open-model="${esc(m.id)}" x="${(cx + dx).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" fill="var(--ink-primary)" font-family="var(--font-mono)" font-size="9.1" font-weight="500">${esc(label)}</text>`);
        }
      });

    svg.innerHTML = grid + axes + circleEls.join('') + labelEls.join('');
    if (cap) {
      cap.textContent = IS_ZH
        ? '对数坐标（参考 Artificial Analysis 帕累托前沿）：深绿 = 闭源旗舰 · 铜红 = 开源权重 · 越靠左上角性价比越高'
        : 'Log-scale Pareto frontier (Artificial Analysis style): Emerald = Proprietary · Copper = Open Weights · Top-left = Best Value';
    }
  }

  function renderModelInsights(rows, metric) {
    const el = document.getElementById('model-insights');
    if (!el || !rows.length) return;
    const topAll = MODELS.slice().sort((a, b) => b.aaIndex - a.aaIndex)[0];
    const topOpen = MODELS.filter((m) => m.weights === 'open').sort((a, b) => b.aaIndex - a.aaIndex)[0];
    const topCode = MODELS.slice().sort((a, b) => b.coding - a.coding)[0];
    const topSci = MODELS.slice().sort((a, b) => b.reasoning - a.reasoning)[0];
    el.innerHTML = `
      <div class="insight-kpi-row">
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? '全球综合智力 #1' : '#1 Overall (AA v5.1)'}</span>
          <span class="insight-kpi-v">${esc(topAll.name)}</span>
          <span class="insight-kpi-s">AA v5.1: ${topAll.aaIndex} · $${topAll.inputPrice}/$${topAll.outputPrice}</span>
        </div>
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? '开源权重领先阵营' : 'Top Open Weights'}</span>
          <span class="insight-kpi-v">${esc(topOpen.name)} / Kimi K3.1</span>
          <span class="insight-kpi-s">AA: ${topOpen.aaIndex} / 43.1 · MIT #1: DeepSeek V4.1</span>
        </div>
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? '工程编程领跑' : 'Coding Leader'}</span>
          <span class="insight-kpi-v">${esc(topCode.name)}</span>
          <span class="insight-kpi-s">${IS_ZH ? '闭源 #1 · 终端运维开源 #1: Kimi K3.1 Pro' : 'Closed #1 · Terminal Open #1: Kimi K3.1'}</span>
        </div>
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? '科学推理 & ARC-AGI-2' : 'Science & ARC-AGI-2'}</span>
          <span class="insight-kpi-v">${esc(topSci.name)}</span>
          <span class="insight-kpi-s">ARC-AGI-2: 95.8% · Sci: 78.9%</span>
        </div>
      </div>
      <p class="insight-note">${esc(IS_ZH ? metric.insightZh : metric.insightEn)}</p>
    `;
  }

  function renderModelTable() {
    const container = document.getElementById('model-table-container');
    if (!container) return;

    const list = getFilteredModels().slice().sort((a, b) => {
      if (STATE.mSort === 'aaIndex') return b.aaIndex - a.aaIndex;
      if (STATE.mSort === 'coding') return b.coding - a.coding;
      if (STATE.mSort === 'reasoning') return b.reasoning - a.reasoning;
      if (STATE.mSort === 'priceAsc') return a.blendedPrice - b.blendedPrice;
      if (STATE.mSort === 'votes') return getVotes(b.id).up - getVotes(a.id).up;
      return b.aaIndex - a.aaIndex;
    });

    if (!list.length) {
      container.innerHTML = `<div style="padding:2rem;text-align:center;color:var(--ink-muted);font-family:var(--font-mono);">${IS_ZH ? '未找到匹配模型。' : 'No matching models found.'}</div>`;
      return;
    }

    const headHtml = IS_ZH
      ? `<tr><th style="width:42px">#</th><th>模型与厂商</th><th>核心领跑技能</th><th>AA 智力 v5.1</th><th>编程 / 推理</th><th>上下文 / 规格</th><th>API 单价 (/1M)</th><th>本地部署门槛</th><th style="width:140px">互动 / 详情</th></tr>`
      : `<tr><th style="width:42px">#</th><th>Model & Lab</th><th>Leading Specialty</th><th>AA v5.1</th><th>Code / Sci</th><th>Context / Specs</th><th>API ($/1M)</th><th>Local VRAM</th><th style="width:140px">Actions</th></tr>`;

    const rowsHtml = list
      .map((m, idx) => {
        const isOpen = m.weights === 'open';
        return `
        <tr>
          <td class="rank-cell${idx < 3 ? ' is-top' : ''}">${String(idx + 1).padStart(2, '0')}</td>
          <td>
            <div class="item-name-cell">
              <button type="button" class="item-title-btn" data-open-model="${esc(m.id)}">
                <span class="prov-tag ${isOpen ? 'is-est' : 'is-measured'}" style="margin-right:0.35rem;">${isOpen ? (IS_ZH ? '开源' : 'OPEN') : (IS_ZH ? '闭源' : 'API')}</span>${esc(m.name)}
              </button>
              <span class="item-sub">${esc(m.org)} · ${esc(m.released)} · ${esc(m.license)}</span>
            </div>
          </td>
          <td><span class="skill-badge${isOpen ? ' is-open' : ''}">${esc(IS_ZH ? m.skillBadgeZh : m.skillBadgeEn)}</span></td>
          <td class="mono" style="font-weight:700;font-size:0.96rem;color:${isOpen ? 'var(--accent-copper)' : 'var(--accent-primary)'};">${m.aaIndex.toFixed(1)}</td>
          <td>
            <div class="dual-price-cell">
              <span class="dual-price-main">${IS_ZH ? '编' : 'C'} ${m.coding} · ${IS_ZH ? '推' : 'R'} ${m.reasoning}</span>
              <span class="dual-price-sub">Arena ~${m.arenaElo}</span>
            </div>
          </td>
          <td>
            <div class="dual-price-cell">
              <span class="dual-price-main">${esc(m.context)}</span>
              <span class="dual-price-sub">${esc(IS_ZH ? m.paramsZh : m.paramsEn)}</span>
            </div>
          </td>
          <td>
            <div class="dual-price-cell">
              <span class="dual-price-main">$${m.inputPrice} / $${m.outputPrice}</span>
              <span class="dual-price-sub">${IS_ZH ? '混合' : 'Blend'} $${m.blendedPrice.toFixed(2)}</span>
            </div>
          </td>
          <td class="mono" style="font-size:0.75rem;color:var(--ink-secondary);">${esc(IS_ZH ? m.localVramZh : m.localVramEn)}</td>
          <td>
            <div class="action-cell">
              ${renderVoteHtml(m.id)}
              <button type="button" class="mini-btn" data-open-model="${esc(m.id)}">${IS_ZH ? '详情' : 'Eval'}</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    const cardsHtml = list
      .map((m, idx) => {
        const isOpen = m.weights === 'open';
        return `
        <article class="lb-mcard">
          <div class="lb-mcard-head">
            <div>
              <span class="mono" style="font-size:0.7rem;color:var(--accent-copper);">#${String(idx + 1).padStart(2, '0')} · ${esc(m.org)} · ${esc(m.license)}</span>
              <div style="margin-top:0.2rem;">
                <button type="button" class="item-title-btn" data-open-model="${esc(m.id)}">${esc(m.name)}</button>
              </div>
              <div style="margin-top:0.35rem;"><span class="skill-badge${isOpen ? ' is-open' : ''}">${esc(IS_ZH ? m.skillBadgeZh : m.skillBadgeEn)}</span></div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div class="mono" style="font-size:1.05rem;font-weight:700;color:${isOpen ? 'var(--accent-copper)' : 'var(--accent-primary)'};">${m.aaIndex.toFixed(1)}</div>
              <div class="mono" style="font-size:0.66rem;color:var(--ink-muted);">AA v5.1</div>
            </div>
          </div>
          <div class="lb-mcard-metrics">
            <div class="m-metric"><span class="m-metric-k">${IS_ZH ? '编程 / 推理' : 'Code / Sci'}</span><span class="m-metric-v">${m.coding} / ${m.reasoning}</span></div>
            <div class="m-metric"><span class="m-metric-k">API (/1M)</span><span class="m-metric-v">$${m.inputPrice} / $${m.outputPrice}</span></div>
            <div class="m-metric"><span class="m-metric-k">${IS_ZH ? '上下文' : 'Context'}</span><span class="m-metric-v">${esc(m.context)}</span></div>
          </div>
          <div class="lb-mcard-foot">
            ${renderVoteHtml(m.id)}
            <button type="button" class="mini-btn" data-open-model="${esc(m.id)}">${IS_ZH ? '评测详情' : 'Details'}</button>
          </div>
        </article>`;
      })
      .join('');

    container.innerHTML = `<div class="lb-table-wrap"><table class="lb-table"><thead>${headHtml}</thead><tbody>${rowsHtml}</tbody></table></div><div class="lb-mobile-cards">${cardsHtml}</div>`;
  }

  /* ==========================================================================
     SECTION 03: HEAD-TO-HEAD HARDWARE PK COMPARATOR
     ========================================================================== */
  const pkSelectA = document.getElementById('pk-select-a');
  const pkSelectB = document.getElementById('pk-select-b');
  const pkGridEl = document.getElementById('pk-grid');
  const pkSummaryEl = document.getElementById('pk-summary-line');

  function initPkSelectors() {
    if (!pkSelectA || !pkSelectB) return;
    const opts = COMPUTE.map((h) => `<option value="${esc(h.id)}">${esc(h.name)} (${h.memoryGb}GB · ${esc(fmtTopsShort(h.peakTops))})</option>`).join('');
    pkSelectA.innerHTML = opts;
    pkSelectB.innerHTML = opts;
    pkSelectA.value = STATE.pkA;
    pkSelectB.value = STATE.pkB;
  }

  function renderPk() {
    const a = COMPUTE_MAP.get(STATE.pkA) || COMPUTE[0];
    const b = COMPUTE_MAP.get(STATE.pkB) || COMPUTE[1];
    if (!a || !b || !pkGridEl) return;

    const specs = [
      { label: IS_ZH ? '峰值 AI 算力 (P/TOPS)' : 'Peak AI TOPS', va: fmtTops(a.peakTops), vb: fmtTops(b.peakTops), na: a.peakTops, nb: b.peakTops, higher: true },
      { label: IS_ZH ? 'BF16 稠密算力' : 'Dense BF16 TFLOPS', va: `${a.bf16Tflops} TFLOPS`, vb: `${b.bf16Tflops} TFLOPS`, na: a.bf16Tflops, nb: b.bf16Tflops, higher: true },
      { label: IS_ZH ? '显存带宽' : 'Memory Bandwidth', va: fmtBw(a.bandwidthGbs), vb: fmtBw(b.bandwidthGbs), na: a.bandwidthGbs, nb: b.bandwidthGbs, higher: true },
      { label: IS_ZH ? '显存 / 统一内存' : 'Memory Capacity', va: `${a.memoryGb} GB`, vb: `${b.memoryGb} GB`, na: a.memoryGb, nb: b.memoryGb, higher: true },
      { label: IS_ZH ? '国际参考价 (USD)' : 'Global Price (USD)', va: IS_ZH ? a.globalPriceZh : a.globalPriceEn, vb: IS_ZH ? b.globalPriceZh : b.globalPriceEn, na: a.priceUsd, nb: b.priceUsd, higher: false },
      { label: IS_ZH ? '国内参考价 (CNY)' : 'China Price (CNY)', va: IS_ZH ? a.chinaPriceZh : a.chinaPriceEn, vb: IS_ZH ? b.chinaPriceZh : b.chinaPriceEn, na: 0, nb: 0, higher: false },
      { label: IS_ZH ? 'TDP 功耗' : 'Power (TDP)', va: `${a.powerW} W`, vb: `${b.powerW} W`, na: a.powerW, nb: b.powerW, higher: false },
    ];

    const renderCol = (hw, other, side) => `
      <div class="pk-col">
        <div class="pk-col-head">
          <div>
            ${brandChip(hw.brand)}<span class="mono" style="font-size:0.72rem;color:var(--accent-copper);">${esc(tierLabel(hw.tier))}</span>
            <h3>${esc(hw.name)}</h3>
            <div class="item-sub">${esc(hw.arch)} · ${esc(hw.config)}</div>
          </div>
          <div class="pk-col-score">${overallRating(hw)}<span>/10</span></div>
        </div>
        <div class="pk-rows">
          ${specs
            .map((sp) => {
              const val = side === 'a' ? sp.va : sp.vb;
              const mine = side === 'a' ? sp.na : sp.nb;
              const opp = side === 'a' ? sp.nb : sp.na;
              const win = mine > 0 && opp > 0 && (sp.higher ? mine > opp : mine < opp);
              return `<div class="pk-row"><span class="pk-row-k">${esc(sp.label)}</span><span class="pk-row-v${win ? ' is-win' : ''}">${esc(val)}${win ? ' ★' : ''}</span></div>`;
            })
            .join('')}
        </div>
        <p style="margin:0.85rem 0 0;font-size:0.84rem;line-height:1.58;color:var(--ink-secondary);">${esc(IS_ZH ? hw.verdictZh : hw.verdictEn)}</p>
      </div>`;

    pkGridEl.innerHTML = renderCol(a, b, 'a') + renderCol(b, a, 'b');

    if (pkSummaryEl) {
      pkSummaryEl.textContent = IS_ZH
        ? `${a.name} (${fmtTopsShort(a.peakTops)}, ${a.memoryGb}GB, ${fmtBw(a.bandwidthGbs)}) VS ${b.name} (${fmtTopsShort(b.peakTops)}, ${b.memoryGb}GB, ${fmtBw(b.bandwidthGbs)})`
        : `${a.name} (${fmtTopsShort(a.peakTops)}, ${a.memoryGb}GB) VS ${b.name} (${fmtTopsShort(b.peakTops)}, ${b.memoryGb}GB)`;
    }

    document.querySelectorAll('[data-pk-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.a === a.id && btn.dataset.b === b.id);
    });
  }

  /* ==========================================================================
     SECTION 04: EDGE AI & SHENZHEN OPEN HARDWARE TABLE
     ========================================================================== */
  function renderEdgeTable() {
    const container = document.getElementById('edge-table-container');
    if (!container) return;
    const headHtml = IS_ZH
      ? `<tr><th>开发板 / 边缘模组</th><th>算力 / 功耗</th><th>内存与接口</th><th>国际价 / 国内价</th><th>典型场景</th><th style="width:110px">投票</th></tr>`
      : `<tr><th>Edge Kit / Board</th><th>AI TOPS / TDP</th><th>Memory & I/O</th><th>Global / China</th><th>Best Use Case</th><th style="width:110px">Vote</th></tr>`;
    const rowsHtml = EDGE.map(
      (e) => `
      <tr>
        <td>
          <div class="item-name-cell">
            <a class="item-title-btn" href="${esc(e.sourceUrl)}"${e.sourceUrl.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(e.name)} ↗</a>
            <span class="item-sub">${esc(e.origin)}</span>
          </div>
        </td>
        <td class="mono" style="font-size:0.8rem;font-weight:600;color:var(--accent-primary);">${esc(e.aiSpec)}</td>
        <td class="mono" style="font-size:0.78rem;">${esc(e.memorySpecs)}</td>
        <td>
          <div class="dual-price-cell">
            <span class="dual-price-main">${esc(e.priceGlobal)}</span>
            <span class="dual-price-sub" style="color:var(--accent-copper);">${esc(e.priceChina)}</span>
          </div>
        </td>
        <td style="font-size:0.83rem;color:var(--ink-secondary);max-width:300px;">${esc(IS_ZH ? e.bestForZh : e.bestForEn)}</td>
        <td>${renderVoteHtml(e.id)}</td>
      </tr>`
    ).join('');

    const cardsHtml = EDGE.map(
      (e) => `
      <article class="lb-mcard">
        <div class="lb-mcard-head">
          <div>
            <span class="mono" style="font-size:0.7rem;color:var(--accent-copper);">${esc(e.origin)}</span>
            <div style="margin-top:0.2rem;"><a class="item-title-btn" href="${esc(e.sourceUrl)}"${e.sourceUrl.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(e.name)} ↗</a></div>
          </div>
          <div style="text-align:right;">
            <div class="mono" style="font-size:0.86rem;font-weight:700;">${esc(e.priceChina)}</div>
            <div class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${esc(e.priceGlobal)}</div>
          </div>
        </div>
        <div class="item-sub" style="margin:0.4rem 0;">${esc(e.aiSpec)} · ${esc(e.memorySpecs)}</div>
        <p style="margin:0 0 0.6rem;font-size:0.82rem;color:var(--ink-secondary);">${esc(IS_ZH ? e.bestForZh : e.bestForEn)}</p>
        <div class="lb-mcard-foot">${renderVoteHtml(e.id)}</div>
      </article>`
    ).join('');

    container.innerHTML = `<div class="lb-table-wrap"><table class="lb-table"><thead>${headHtml}</thead><tbody>${rowsHtml}</tbody></table></div><div class="lb-mobile-cards">${cardsHtml}</div>`;
  }

  /* ==========================================================================
     UNIFIED DETAIL DRAWER (COMPUTE SILICON OR AI MODEL)
     ========================================================================== */
  const detailModal = document.getElementById('detail-modal');
  const detailBody = document.getElementById('detail-drawer-body');
  const drawerKicker = document.getElementById('drawer-kicker');
  const drawerCommentsList = document.getElementById('drawer-comments-list');

  function openComputeDrawer(hwId) {
    const hw = COMPUTE_MAP.get(hwId);
    if (!hw || !detailModal || !detailBody) return;
    STATE.drawerItemId = hwId;
    STATE.drawerKind = 'compute';
    if (drawerKicker) drawerKicker.textContent = 'AgentPCB Lab · Compute Silicon Spec Sheet';

    const meters = [
      { k: IS_ZH ? '峰值算力与速度' : 'Compute & Speed', v: hw.ratings.speed },
      { k: IS_ZH ? '显存容量优势' : 'Memory Capacity', v: hw.ratings.capacity },
      { k: IS_ZH ? '能效与性价比' : 'Efficiency & Value', v: hw.ratings.efficiency },
      { k: IS_ZH ? '软件与驱动生态' : 'Software Ecosystem', v: hw.ratings.ecosystem },
    ];

    detailBody.innerHTML = `
      <div>
        <div style="margin-bottom:0.35rem;">${brandChip(hw.brand)}<span class="mono" style="font-size:0.74rem;color:var(--accent-copper);">${esc(tierLabel(hw.tier))} · ${esc(hw.arch)}</span></div>
        <h2 style="margin:0;font-family:var(--font-display);font-size:1.45rem;">${esc(hw.name)}</h2>
        <div class="item-sub" style="margin-top:0.25rem;">${esc(hw.config)} · ${esc(hw.runtime)}</div>
      </div>

      <div class="insight-kpi-row">
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? '国际参考价 (USD)' : 'Global Price (USD)'}</span>
          <span class="insight-kpi-v">${esc(IS_ZH ? hw.globalPriceZh : hw.globalPriceEn)}</span>
          <span class="insight-kpi-s">${esc(IS_ZH ? hw.globalPriceSubZh : hw.globalPriceSubEn)}</span>
        </div>
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? '国内参考价 (CNY)' : 'China Price (CNY)'}</span>
          <span class="insight-kpi-v" style="color:var(--accent-copper);">${esc(IS_ZH ? hw.chinaPriceZh : hw.chinaPriceEn)}</span>
          <span class="insight-kpi-s">${esc(IS_ZH ? hw.chinaPriceSubZh : hw.chinaPriceSubEn)}</span>
        </div>
      </div>

      <div class="pk-rows">
        <div class="pk-row"><span class="pk-row-k">${IS_ZH ? '峰值 AI 算力' : 'Peak AI Compute'}</span><span class="pk-row-v is-win">${esc(IS_ZH ? hw.peakLabelZh : hw.peakLabelEn)}</span></div>
        <div class="pk-row"><span class="pk-row-k">${IS_ZH ? 'BF16/FP16 稠密' : 'Dense BF16/FP16'}</span><span class="pk-row-v">${hw.bf16Tflops.toLocaleString()} TFLOPS</span></div>
        <div class="pk-row"><span class="pk-row-k">${IS_ZH ? 'FP8 稠密' : 'Dense FP8'}</span><span class="pk-row-v">${hw.fp8Tflops ? hw.fp8Tflops.toLocaleString() + ' TFLOPS' : '—'}</span></div>
        <div class="pk-row"><span class="pk-row-k">${IS_ZH ? '显存 / 带宽 / 功耗' : 'VRAM / BW / TDP'}</span><span class="pk-row-v">${hw.memoryGb} GB · ${esc(fmtBw(hw.bandwidthGbs))} · ${hw.powerW}W</span></div>
        <div class="pk-row"><span class="pk-row-k">${IS_ZH ? '大模型推理参考' : 'LLM Decode Ref'}</span><span class="pk-row-v">${hw.repDecode?.tok ? `${hw.repDecode.tok.toFixed(1)} tok/s (${esc(IS_ZH ? hw.repDecode.labelZh : hw.repDecode.labelEn)})` : '—'}</span></div>
      </div>

      <div class="meter-grid">
        ${meters
          .map(
            (m) => `
          <div class="meter-row">
            <div class="meter-head"><span>${esc(m.k)}</span><strong>${m.v.toFixed(1)} / 10</strong></div>
            <div class="meter-bar"><span style="width:${Math.round(m.v * 10)}%"></span></div>
          </div>`
          )
          .join('')}
      </div>

      <p style="margin:0;font-size:0.9rem;line-height:1.65;color:var(--ink-secondary);">${esc(IS_ZH ? hw.verdictZh : hw.verdictEn)}</p>

      <div class="pros-cons-grid">
        <div class="pc-box is-pro">
          <h4>${IS_ZH ? '核心优势' : 'Strengths'}</h4>
          <ul>${(IS_ZH ? hw.prosZh : hw.prosEn).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
        <div class="pc-box is-con">
          <h4>${IS_ZH ? '局限与避坑' : 'Trade-offs'}</h4>
          <ul>${(IS_ZH ? hw.consZh : hw.consEn).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;">
        ${renderVoteHtml(hw.id)}
        <div style="display:flex;gap:0.5rem;">
          <button type="button" class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.8rem;" data-pk-pick="${esc(hw.id)}">${IS_ZH ? '加入两两 PK' : 'Add to PK'}</button>
          <a class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.8rem;" href="${esc(hw.sourceUrl)}" target="_blank" rel="noopener noreferrer">${IS_ZH ? '参考来源 ↗' : 'Source ↗'}</a>
        </div>
      </div>
    `;

    detailModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    loadItemComments(hwId);
  }

  function openModelDrawer(modelId) {
    const m = MODEL_MAP.get(modelId);
    if (!m || !detailModal || !detailBody) return;
    STATE.drawerItemId = modelId;
    STATE.drawerKind = 'model';
    if (drawerKicker) drawerKicker.textContent = 'AgentPCB Lab · AI Model Benchmark Card';

    const isOpen = m.weights === 'open';
    const meters = [
      { k: 'AA Intelligence v5.1', v: Math.min(10, m.aaIndex / 7), txt: `${m.aaIndex.toFixed(1)} / 70` },
      { k: IS_ZH ? '编程与 Agent' : 'Coding & Agents', v: m.coding / 10, txt: `${m.coding} / 100` },
      { k: IS_ZH ? '科学推理与数学' : 'Science & Math', v: m.reasoning / 10, txt: `${m.reasoning} / 100` },
      { k: IS_ZH ? 'Arena 人类盲测' : 'Arena ELO', v: Math.min(10, (m.arenaElo - 1100) / 40), txt: `~${m.arenaElo}` },
    ];

    detailBody.innerHTML = `
      <div>
        <div style="margin-bottom:0.35rem;">
          <span class="prov-tag ${isOpen ? 'is-est' : 'is-measured'}" style="margin-right:0.4rem;">${isOpen ? (IS_ZH ? '开源权重' : 'OPEN WEIGHTS') : (IS_ZH ? '闭源旗舰' : 'PROPRIETARY')}</span>
          <span class="mono" style="font-size:0.74rem;color:var(--accent-copper);">${esc(m.org)} · ${esc(m.released)} · ${esc(m.license)}</span>
        </div>
        <h2 style="margin:0;font-family:var(--font-display);font-size:1.45rem;">${esc(m.name)}</h2>
        <div style="margin-top:0.4rem;"><span class="skill-badge${isOpen ? ' is-open' : ''}">${esc(IS_ZH ? m.skillBadgeZh : m.skillBadgeEn)}</span></div>
      </div>

      <div class="insight-kpi-row">
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? 'API 单价 (输入 / 输出)' : 'API Pricing (In / Out)'}</span>
          <span class="insight-kpi-v">$${m.inputPrice} / $${m.outputPrice}</span>
          <span class="insight-kpi-s">${IS_ZH ? '每百万 tokens · 混合' : 'per 1M tokens · Blend'} $${m.blendedPrice.toFixed(2)}</span>
        </div>
        <div class="insight-kpi-box">
          <span class="insight-kpi-k">${IS_ZH ? '本地部署显存门槛' : 'Local Deployment'}</span>
          <span class="insight-kpi-v" style="font-size:0.84rem;">${esc(IS_ZH ? m.localVramZh : m.localVramEn)}</span>
          <span class="insight-kpi-s">${esc(m.context)} Context · ${esc(IS_ZH ? m.paramsZh : m.paramsEn)}</span>
        </div>
      </div>

      <div class="meter-grid">
        ${meters
          .map(
            (mt) => `
          <div class="meter-row">
            <div class="meter-head"><span>${esc(mt.k)}</span><strong>${esc(mt.txt)}</strong></div>
            <div class="meter-bar"><span style="width:${Math.min(100, Math.round(mt.v * 10))}%"></span></div>
          </div>`
          )
          .join('')}
      </div>

      <p style="margin:0;font-size:0.9rem;line-height:1.65;color:var(--ink-secondary);">${esc(IS_ZH ? m.verdictZh : m.verdictEn)}</p>

      <div class="pros-cons-grid">
        <div class="pc-box is-pro">
          <h4>${IS_ZH ? '核心亮点' : 'Strengths'}</h4>
          <ul>${(IS_ZH ? m.prosZh : m.prosEn).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
        <div class="pc-box is-con">
          <h4>${IS_ZH ? '短板与注意' : 'Limitations'}</h4>
          <ul>${(IS_ZH ? m.consZh : m.consEn).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;">
        ${renderVoteHtml(m.id)}
        <a class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.8rem;" href="${esc(m.sourceUrl)}" target="_blank" rel="noopener noreferrer">${IS_ZH ? '评测原始来源 ↗' : 'Benchmark Source ↗'}</a>
      </div>
    `;

    detailModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    loadItemComments(modelId);
  }

  function closeDetailDrawer() {
    if (!detailModal) return;
    detailModal.classList.remove('is-open');
    document.body.style.overflow = '';
    STATE.drawerItemId = null;
  }

  /* ==========================================================================
     LIVE SQLITE API: VOTES, COMMENTS & SUBMISSIONS
     ========================================================================== */
  function renderCommentCard(c, showItemName) {
    const item = ALL_BY_ID.get(c.item_id);
    const tagLabel = TAG_LABELS[c.tag] || c.tag || '';
    return `
      <article class="comment-card">
        <div class="comment-head">
          <div class="comment-meta">
            <span class="comment-author">${esc(c.author)}</span>
            ${tagLabel ? `<span class="comment-tag">${esc(tagLabel)}</span>` : ''}
            ${showItemName && item ? `<span class="comment-item-ref">${esc(item.name)}</span>` : ''}
          </div>
          <span class="comment-time">${esc(fmtTime(c.created_at))}</span>
        </div>
        <p class="comment-body">${esc(c.body)}</p>
      </article>`;
  }

  function renderCommunityFeed() {
    const feedEl = document.getElementById('community-feed');
    if (!feedEl) return;
    if (!STATE.recentComments.length) {
      feedEl.innerHTML = `<div class="comment-card" style="color:var(--ink-muted);">${IS_ZH ? '暂无社区记录，欢迎在右侧发布你的第一条实测或评价。' : 'No field logs yet. Post the first one on the right!'}</div>`;
      return;
    }
    feedEl.innerHTML = STATE.recentComments.map((c) => renderCommentCard(c, true)).join('');
  }

  function populateCommentItemSelect() {
    const sel = document.getElementById('comment-item-select');
    if (!sel) return;
    const g1 = COMPUTE.map((h) => `<option value="${esc(h.id)}">[GPU] ${esc(h.name)}</option>`).join('');
    const g2 = MODELS.map((m) => `<option value="${esc(m.id)}">[Model] ${esc(m.name)}</option>`).join('');
    const g3 = EDGE.map((e) => `<option value="${esc(e.id)}">[Edge] ${esc(e.name)}</option>`).join('');
    sel.innerHTML = `<optgroup label="${IS_ZH ? '01 算力芯片' : '01 Compute GPUs'}">${g1}</optgroup><optgroup label="${IS_ZH ? '02 AI 大模型' : '02 AI Models'}">${g2}</optgroup><optgroup label="${IS_ZH ? '03 边缘开发板' : '03 Edge Kits'}">${g3}</optgroup>`;
  }

  async function loadSummary() {
    try {
      const res = await fetch('/api/summary');
      if (!res.ok) return;
      const d = await res.json();
      if (!d.ok) return;
      STATE.votes = d.votes || {};
      STATE.myVotes = d.my_votes || {};
      STATE.commentCounts = d.comment_counts || {};
      STATE.recentComments = d.recent_comments || [];
      renderComputeTable();
      renderModelTable();
      renderEdgeTable();
      renderCommunityFeed();
    } catch (_) {}
  }

  async function loadItemComments(itemId) {
    if (!drawerCommentsList) return;
    drawerCommentsList.innerHTML = `<div class="mono" style="font-size:0.78rem;color:var(--ink-muted);">${IS_ZH ? '加载社区记录...' : 'Loading notes...'}</div>`;
    try {
      const res = await fetch(`/api/comments?item_id=${encodeURIComponent(itemId)}`);
      if (!res.ok) throw new Error();
      const d = await res.json();
      const list = d.comments || [];
      drawerCommentsList.innerHTML = list.length
        ? list.map((c) => renderCommentCard(c, false)).join('')
        : `<div class="mono" style="font-size:0.78rem;color:var(--ink-muted);">${IS_ZH ? '暂无评论，欢迎在下方补充你的实测或行情。' : 'No notes yet. Add yours below!'}</div>`;
    } catch (_) {
      drawerCommentsList.innerHTML = `<div class="mono" style="font-size:0.78rem;color:var(--ink-muted);">${IS_ZH ? '离线预览模式（部署后连接 SQLite）' : 'Offline preview mode'}</div>`;
    }
  }

  async function submitVote(itemId, direction) {
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id: itemId, direction }),
      });
      const d = await res.json();
      if (!res.ok || !d.ok) return;
      STATE.votes[itemId] = { up: d.up, down: d.down };
      STATE.myVotes[itemId] = d.my_vote;
      renderComputeTable();
      renderModelTable();
      renderEdgeTable();
      if (STATE.drawerItemId === itemId) {
        if (STATE.drawerKind === 'compute') openComputeDrawer(itemId);
        else if (STATE.drawerKind === 'model') openModelDrawer(itemId);
      }
    } catch (_) {}
  }

  async function postComment(itemId, formEl, statusEl) {
    const fd = new FormData(formEl);
    const payload = {
      item_id: itemId,
      author: String(fd.get('author') || '').trim() || (IS_ZH ? '匿名工程师' : 'Anonymous'),
      tag: String(fd.get('tag') || 'review'),
      body: String(fd.get('body') || '').trim(),
      website: String(fd.get('website') || ''),
    };
    if (payload.body.length < 3) {
      statusEl.textContent = IS_ZH ? '请至少输入 3 个字。' : 'Please write at least 3 characters.';
      statusEl.className = 'form-status is-err';
      return;
    }
    statusEl.textContent = IS_ZH ? '提交中...' : 'Posting...';
    statusEl.className = 'form-status';
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!res.ok || !d.ok) {
        statusEl.textContent = d.error || (IS_ZH ? '提交失败' : 'Failed');
        statusEl.className = 'form-status is-err';
        return;
      }
      formEl.querySelector('textarea').value = '';
      statusEl.textContent = IS_ZH ? '已发布并实时同步！' : 'Posted live!';
      statusEl.className = 'form-status is-ok';
      await loadSummary();
      if (STATE.drawerItemId === itemId) await loadItemComments(itemId);
    } catch (_) {
      statusEl.textContent = IS_ZH ? '网络异常，请稍后再试。' : 'Network error.';
      statusEl.className = 'form-status is-err';
    }
  }

  /* ==========================================================================
     EVENT WIRING
     ========================================================================== */
  document.addEventListener('click', (e) => {
    const cMetricBtn = e.target.closest('[data-cmetric]');
    if (cMetricBtn) { STATE.cMetric = cMetricBtn.dataset.cmetric; renderComputeCharts(); return; }

    const cTierBtn = e.target.closest('[data-ctier]');
    if (cTierBtn) { STATE.cTier = cTierBtn.dataset.ctier; renderComputeCharts(); return; }

    const cBrandBtn = e.target.closest('[data-cbrand]');
    if (cBrandBtn) { STATE.cBrand = cBrandBtn.dataset.cbrand; renderComputeTable(); return; }

    const cTableTierBtn = e.target.closest('[data-ctabletier]');
    if (cTableTierBtn) { STATE.cTableTier = cTableTierBtn.dataset.ctabletier; renderComputeTable(); return; }

    const toggleAllBtn = e.target.closest('[data-toggle-compute-all]');
    if (toggleAllBtn) { STATE.cShowAll = !STATE.cShowAll; renderComputeTable(); return; }

    const mMetricBtn = e.target.closest('[data-mmetric]');
    if (mMetricBtn) { STATE.mMetric = mMetricBtn.dataset.mmetric; renderModelCharts(); return; }

    const mFilterBtn = e.target.closest('[data-mfilter]');
    if (mFilterBtn) { STATE.mFilter = mFilterBtn.dataset.mfilter; renderModelCharts(); renderModelTable(); return; }

    const voteBtn = e.target.closest('[data-vote-item]');
    if (voteBtn) { submitVote(voteBtn.dataset.voteItem, voteBtn.dataset.voteDir); return; }

    const openComputeBtn = e.target.closest('[data-open-compute]');
    if (openComputeBtn) { openComputeDrawer(openComputeBtn.dataset.openCompute); return; }

    const openModelBtn = e.target.closest('[data-open-model]');
    if (openModelBtn) { openModelDrawer(openModelBtn.dataset.openModel); return; }

    const pkPickBtn = e.target.closest('[data-pk-pick]');
    if (pkPickBtn) {
      const id = pkPickBtn.dataset.pkPick;
      if (STATE.pkA !== id) { STATE.pkB = STATE.pkA; STATE.pkA = id; }
      if (pkSelectA) pkSelectA.value = STATE.pkA;
      if (pkSelectB) pkSelectB.value = STATE.pkB;
      renderPk();
      closeDetailDrawer();
      document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const presetBtn = e.target.closest('[data-pk-preset], [data-jump-pk]');
    if (presetBtn) {
      STATE.pkA = presetBtn.dataset.a;
      STATE.pkB = presetBtn.dataset.b;
      if (pkSelectA) pkSelectA.value = STATE.pkA;
      if (pkSelectB) pkSelectB.value = STATE.pkB;
      renderPk();
      if (presetBtn.hasAttribute('data-jump-pk')) {
        document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
  });

  document.getElementById('compute-search')?.addEventListener('input', (e) => { STATE.cSearch = e.target.value; renderComputeTable(); });
  document.getElementById('compute-sort')?.addEventListener('change', (e) => { STATE.cSort = e.target.value; renderComputeTable(); });

  document.getElementById('model-search')?.addEventListener('input', (e) => { STATE.mSearch = e.target.value; renderModelCharts(); renderModelTable(); });
  document.getElementById('model-sort')?.addEventListener('change', (e) => { STATE.mSort = e.target.value; renderModelTable(); });

  pkSelectA?.addEventListener('change', (e) => { STATE.pkA = e.target.value; renderPk(); });
  pkSelectB?.addEventListener('change', (e) => { STATE.pkB = e.target.value; renderPk(); });

  document.getElementById('pk-copy-x')?.addEventListener('click', async (e) => {
    const a = COMPUTE_MAP.get(STATE.pkA);
    const b = COMPUTE_MAP.get(STATE.pkB);
    if (!a || !b) return;
    const text = IS_ZH
      ? `【AgentPCB 算力横评】${a.name} (${fmtTopsShort(a.peakTops)} / ${a.memoryGb}GB / ${fmtBw(a.bandwidthGbs)} / 国际${a.globalPriceZh} · 国内${a.chinaPriceZh}) VS ${b.name} (${fmtTopsShort(b.peakTops)} / ${b.memoryGb}GB / ${fmtBw(b.bandwidthGbs)} / 国际${b.globalPriceZh} · 国内${b.chinaPriceZh}) → https://agentpcb.com/#compare`
      : `[AgentPCB Compute PK] ${a.name} (${fmtTopsShort(a.peakTops)}, ${a.memoryGb}GB, ${fmtBw(a.bandwidthGbs)}, ${a.globalPriceEn}) vs ${b.name} (${fmtTopsShort(b.peakTops)}, ${b.memoryGb}GB, ${fmtBw(b.bandwidthGbs)}, ${b.globalPriceEn}) → https://agentpcb.com/en/#compare`;
    const btn = e.currentTarget;
    const orig = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = IS_ZH ? '已复制 ✓' : 'Copied ✓'; } catch (_) {}
    setTimeout(() => { btn.textContent = orig; }, 1600);
  });

  document.getElementById('detail-close-btn')?.addEventListener('click', closeDetailDrawer);
  detailModal?.addEventListener('click', (e) => { if (e.target === detailModal) closeDetailDrawer(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && detailModal?.classList.contains('is-open')) closeDetailDrawer(); });

  document.getElementById('community-comment-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const itemId = form.querySelector('[name="item_id"]').value;
    postComment(itemId, form, document.getElementById('community-comment-status'));
  });

  document.getElementById('drawer-comment-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!STATE.drawerItemId) return;
    postComment(STATE.drawerItemId, e.currentTarget, document.getElementById('drawer-comment-status'));
  });

  document.getElementById('submission-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const statusEl = document.getElementById('submission-status');
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get('name') || '').trim(),
      category: String(fd.get('category') || 'compute'),
      price: String(fd.get('price') || '').trim(),
      url: String(fd.get('url') || '').trim(),
      note: String(fd.get('note') || '').trim(),
      website: String(fd.get('website') || ''),
    };
    if (payload.name.length < 2) return;
    statusEl.textContent = IS_ZH ? '提交中...' : 'Submitting...';
    statusEl.className = 'form-status';
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!res.ok || !d.ok) {
        statusEl.textContent = d.error || 'Error';
        statusEl.className = 'form-status is-err';
        return;
      }
      form.reset();
      statusEl.textContent = IS_ZH ? '已收到提交，核实后入库！' : 'Submitted for verification!';
      statusEl.className = 'form-status is-ok';
    } catch (_) {
      statusEl.textContent = IS_ZH ? '网络异常' : 'Network error';
      statusEl.className = 'form-status is-err';
    }
  });

  /* ---------- Initial Boot ---------- */
  initPkSelectors();
  populateCommentItemSelect();
  renderComputeCharts();
  renderComputeTable();
  renderModelCharts();
  renderModelTable();
  renderPk();
  renderEdgeTable();
  loadSummary();
})();
