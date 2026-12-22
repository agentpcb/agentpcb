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
     AgentPCB Lab — Benchmark Charts, Separated Databases, PK & Live SQLite API
     ========================================================================== */
  const payloadEl = document.getElementById('bench-payload');
  if (!payloadEl) return;

  let DATA = { workloads: [], compute: [], models: [], edge: [], presets: [] };
  try {
    DATA = JSON.parse(payloadEl.textContent || '{}');
  } catch (_) {
    return;
  }

  const WORKLOADS = DATA.workloads || [];
  const COMPUTE = DATA.compute || [];
  const MODELS = DATA.models || [];
  const EDGE = DATA.edge || [];
  const PRESETS = DATA.presets || [];

  const COMPUTE_MAP = new Map(COMPUTE.map((h) => [h.id, h]));
  const ALL_BY_ID = new Map([...COMPUTE, ...MODELS, ...EDGE].map((x) => [x.id, x]));

  const STATE = {
    workloadId: WORKLOADS[0]?.id || 'qwen4_35b_a3b',
    tableTab: 'compute', // compute | models | edge
    computeSort: 'qwen4',
    search: '',
    pkA: PRESETS[0]?.a || COMPUTE[0]?.id || '',
    pkB: PRESETS[0]?.b || COMPUTE[1]?.id || '',
    drawerHwId: null,
    votes: {},
    myVotes: {},
    commentCounts: {},
    recentComments: [],
    submissionCount: 0,
  };

  const TAG_LABELS = IS_ZH
    ? { benchmark: '实测日志', review: '使用评价', warning: '避坑提醒', question: '选型咨询' }
    : { benchmark: 'Benchmark Log', review: 'Review', warning: 'Heads-up', question: 'Question' };

  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts * 1000);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function provBadge(type) {
    if (type === 'measured') {
      return `<span class="prov-tag is-measured">${IS_ZH ? '实测' : 'MEASURED'}</span>`;
    }
    if (type === 'est') {
      return `<span class="prov-tag is-est">${IS_ZH ? '估算' : 'EST.'}</span>`;
    }
    return `<span class="prov-tag is-oom">OOM</span>`;
  }

  function overallRating(hw) {
    const r = hw.ratings;
    if (!r) return '8.0';
    return ((r.speed * 0.35 + r.capacity * 0.25 + r.efficiency * 0.2 + r.ecosystem * 0.2)).toFixed(1);
  }

  function getVotes(id) {
    return STATE.votes[id] || { up: 0, down: 0 };
  }

  function renderVoteHtml(id) {
    const v = getVotes(id);
    const mine = STATE.myVotes[id];
    return `
      <div class="vote-group">
        <button type="button" class="vote-btn${mine === 'up' ? ' is-voted-up' : ''}" data-vote-item="${esc(id)}" data-vote-dir="up" title="${IS_ZH ? '推荐' : 'Recommend'}">▲ <span>${v.up}</span></button>
        <button type="button" class="vote-btn${mine === 'down' ? ' is-voted-down' : ''}" data-vote-item="${esc(id)}" data-vote-dir="down" title="${IS_ZH ? '偏贵/不推荐' : 'Skip'}">▼ <span>${v.down}</span></button>
      </div>`;
  }

  /* ---------- 1. Render Above-the-Fold Ladder Chart + Price vs Speed Scatter Plot ---------- */
  const wlTabsEl = document.getElementById('workload-tabs');
  const wlMetaEl = document.getElementById('workload-meta');
  const ladderEl = document.getElementById('ladder-list');
  const scatterSvgEl = document.getElementById('scatter-svg');
  const scatterCapEl = document.getElementById('scatter-caption');

  function renderCharts() {
    const wl = WORKLOADS.find((w) => w.id === STATE.workloadId) || WORKLOADS[0];
    if (!wl) return;

    if (wlTabsEl) {
      wlTabsEl.querySelectorAll('[data-wl]').forEach((b) => {
        const active = b.dataset.wl === wl.id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
    }
    if (wlMetaEl) {
      wlMetaEl.textContent = IS_ZH ? wl.metaZh : wl.metaEn;
    }

    const rows = COMPUTE.map((hw) => {
      const b = hw.benchmarks[wl.id] || { tok: 0, type: 'oom', src: '' };
      return { hw, b };
    }).sort((a, b) => {
      if (a.b.type === 'oom' && b.b.type !== 'oom') return 1;
      if (b.b.type === 'oom' && a.b.type !== 'oom') return -1;
      return b.b.tok - a.b.tok;
    });

    const maxTok = Math.max(10, ...rows.map((r) => r.b.tok));

    if (ladderEl) {
      ladderEl.innerHTML = rows
        .map(({ hw, b }) => {
          const pct = b.type === 'oom' ? 0 : Math.max(4, Math.round((b.tok / maxTok) * 100));
          const price = IS_ZH ? hw.priceZh : hw.priceEn;
          const tokStr = b.type === 'oom' ? (IS_ZH ? '显存不足' : 'OOM') : `${b.tok.toFixed(1)} tok/s`;
          return `
          <button type="button" class="ladder-row" data-open-hw="${esc(hw.id)}">
            <div class="ladder-row-top">
              <div class="ladder-row-left">
                <span class="ladder-name" style="white-space:nowrap;">${esc(hw.name)}</span>
                <span class="ladder-sub-spec">${hw.memoryGb}GB · ${esc(price)}</span>
              </div>
              <div class="ladder-val-group">
                ${provBadge(b.type)}
                <span class="ladder-tok">${esc(tokStr)}</span>
              </div>
            </div>
            <div class="ladder-track">
              <div class="ladder-fill${b.type === 'est' ? ' is-est' : ''}" style="width:${pct}%"></div>
            </div>
            <div class="ladder-src">${esc(b.src)}</div>
          </button>`;
        })
        .join('');
    }

    /* Populate Right-Column Workload Key Findings Panel */
    const insightsEl = document.getElementById('scatter-insights');
    if (insightsEl) {
      const localRuns = rows.filter((r) => !r.hw.isCloud && r.b.type !== 'oom');
      const fastest = localRuns[0];
      const bestVal = localRuns.slice().sort((a, b) => b.b.tok / b.hw.priceUsd - a.b.tok / a.hw.priceUsd)[0];
      const valRatio = bestVal ? ((bestVal.b.tok / bestVal.hw.priceUsd) * 1000).toFixed(1) : '—';
      insightsEl.innerHTML = `
        <div class="insight-kpi-row">
          <div class="insight-kpi-box">
            <span class="insight-kpi-k">${IS_ZH ? '最快本地单机' : 'Fastest Local Box'}</span>
            <span class="insight-kpi-v">${fastest ? esc(fastest.hw.name) : '—'}</span>
            <span class="insight-kpi-s">${fastest ? `${fastest.b.tok.toFixed(1)} tok/s · ${esc(IS_ZH ? fastest.hw.priceZh : fastest.hw.priceEn)}` : ''}</span>
          </div>
          <div class="insight-kpi-box">
            <span class="insight-kpi-k">${IS_ZH ? '每千美元速度冠军' : 'Best tok/s per $1k'}</span>
            <span class="insight-kpi-v">${bestVal ? esc(bestVal.hw.name) : '—'}</span>
            <span class="insight-kpi-s">${bestVal ? `${valRatio} tok/s / $1k` : ''}</span>
          </div>
        </div>
        <p class="insight-note">${esc(IS_ZH ? wl.insightZh : wl.insightEn)}</p>
        <div class="insight-cmd-row">
          <span>${esc(wl.ollama)}</span>
          <button type="button" class="mini-btn" data-copy-text="${esc(wl.ollama)}">${IS_ZH ? '复制' : 'Copy'}</button>
        </div>`;
    }

    /* Render Clean SVG Price vs Speed Quadrant Scatter Plot (Local Buyable Systems) */
    if (scatterSvgEl) {
      const points = rows.filter((r) => !r.hw.isCloud && r.b.type !== 'oom');
      const W = 440;
      const H = 310;
      const padL = 46;
      const padR = 24;
      const padT = 26;
      const padB = 38;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const maxX = Math.max(7500, ...points.map((p) => p.hw.priceUsd)) * 1.08;
      const maxY = Math.max(50, ...points.map((p) => p.b.tok)) * 1.15;

      const xScale = (usd) => padL + (usd / maxX) * plotW;
      const yScale = (tok) => padT + plotH - (tok / maxY) * plotH;

      const midX = xScale(4500);
      const midY = yScale(maxY * 0.45);

      const xTicks = [2000, 4000, 6000, 8000, 10000].filter((v) => v <= maxX);
      const yStep = maxY > 200 ? 50 : maxY > 80 ? 25 : 20;
      const yTicks = [];
      for (let v = 0; v <= maxY; v += yStep) yTicks.push(v);

      const shortName = (name) =>
        name
          .replace('NVIDIA ', '')
          .replace('AMD Ryzen ', '')
          .replace('Mac Studio ', '')
          .replace(' (GB10)', '');

      const svgContent = `
        <rect x="${padL}" y="${padT}" width="${midX - padL}" height="${midY - padT}" fill="var(--accent-primary-soft)" opacity="0.65" />
        <text x="${padL + 8}" y="${padT + 15}" font-family="var(--font-mono)" font-size="9.5" fill="var(--accent-primary)" font-weight="600">${IS_ZH ? '高性价比甜点区' : 'SWEET SPOT'}</text>
        <text x="${W - padR - 6}" y="${padT + plotH - 8}" text-anchor="end" font-family="var(--font-mono)" font-size="9" fill="var(--ink-muted)">${IS_ZH ? '高价 / 特色区' : 'PREMIUM / SPECIALTY'}</text>

        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--hairline-strong)" stroke-width="1"/>
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--hairline-strong)" stroke-width="1"/>
        <line x1="${midX}" y1="${padT}" x2="${midX}" y2="${padT + plotH}" stroke="var(--hairline)" stroke-dasharray="3 3"/>
        <line x1="${padL}" y1="${midY}" x2="${W - padR}" y2="${midY}" stroke="var(--hairline)" stroke-dasharray="3 3"/>

        ${xTicks
          .map(
            (v) => `
          <text x="${xScale(v)}" y="${H - 18}" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--ink-muted)">$${v / 1000}k</text>`
          )
          .join('')}
        ${yTicks
          .map(
            (v) => `
          <text x="${padL - 7}" y="${yScale(v) + 3}" text-anchor="end" font-family="var(--font-mono)" font-size="9.5" fill="var(--ink-muted)">${v}</text>`
          )
          .join('')}

        <text x="${padL + plotW / 2}" y="${H - 3}" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--ink-secondary)">${IS_ZH ? '参考售价 (USD · 越左越便宜)' : 'Street Price (USD · Lower is Left)'}</text>
        <text x="12" y="${padT + plotH / 2}" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--ink-secondary)" transform="rotate(-90 12 ${padT + plotH / 2})">tok/s</text>

        ${points
          .map(({ hw, b }) => {
            const cx = xScale(hw.priceUsd);
            const cy = yScale(b.tok);
            const isMeasured = b.type === 'measured';
            const fill = isMeasured ? 'var(--accent-primary)' : 'var(--accent-copper)';
            const labelRight = cx < W - 120;
            const lx = labelRight ? cx + 9 : cx - 9;
            const anchor = labelRight ? 'start' : 'end';
            return `
            <g class="scatter-dot" data-open-hw="${esc(hw.id)}">
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="${fill}" stroke="var(--bg-surface)" stroke-width="2">
                <title>${esc(hw.name)}: ${b.tok} tok/s @ $${hw.priceUsd}</title>
              </circle>
              <text x="${lx.toFixed(1)}" y="${(cy + 3.5).toFixed(1)}" text-anchor="${anchor}" font-family="var(--font-mono)" font-size="9.5" font-weight="600" fill="var(--ink-primary)">${esc(shortName(hw.name))}</text>
            </g>`;
          })
          .join('')}
      `;

      scatterSvgEl.innerHTML = svgContent;
      if (scatterCapEl) {
        scatterCapEl.textContent = IS_ZH
          ? `越靠左上角性价比越高（点击圆点看完整评测卡 · 实心绿=实测，铜色=估算）`
          : `Top-left = highest tok/s per dollar (Click any dot for full review sheet · Emerald=Measured, Copper=Est.)`;
      }
    }
  }

  if (wlTabsEl) {
    wlTabsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wl]');
      if (!b) return;
      STATE.workloadId = b.dataset.wl;
      renderCharts();
    });
  }

  /* ---------- 2. Render Separated Category Benchmark Databases ---------- */
  const dbTabsEl = document.getElementById('db-tabs');
  const dbSearchEl = document.getElementById('db-search');
  const dbSortEl = document.getElementById('db-sort');
  const dbContainer = document.getElementById('db-table-container');

  function renderDatabase() {
    if (!dbContainer) return;
    const q = STATE.search.trim().toLowerCase();

    if (dbSortEl) {
      dbSortEl.style.display = STATE.tableTab === 'compute' ? '' : 'none';
    }

    if (STATE.tableTab === 'compute') {
      let list = COMPUTE.filter((hw) => {
        if (!q) return true;
        return `${hw.name} ${hw.config} ${hw.runtime} ${hw.verdictZh} ${hw.verdictEn}`.toLowerCase().includes(q);
      });

      list = list.slice().sort((a, b) => {
        if (STATE.computeSort === 'qwen32') return (b.benchmarks.qwen3_32b?.tok || 0) - (a.benchmarks.qwen3_32b?.tok || 0);
        if (STATE.computeSort === 'bw') return b.bandwidthGbs - a.bandwidthGbs;
        if (STATE.computeSort === 'mem') return b.memoryGb - a.memoryGb;
        if (STATE.computeSort === 'price') return (a.isCloud ? 99999 : a.priceUsd) - (b.isCloud ? 99999 : b.priceUsd);
        if (STATE.computeSort === 'votes') {
          const va = getVotes(a.id);
          const vb = getVotes(b.id);
          return vb.up - vb.down - (va.up - va.down);
        }
        return (b.benchmarks.qwen4_35b_a3b?.tok || 0) - (a.benchmarks.qwen4_35b_a3b?.tok || 0);
      });

      const ths = IS_ZH
        ? ['硬件型号', '2026-12 参考价', '显存 / 带宽', 'Qwen4-35B (MoE)', 'Qwen3-32B (稠密)', '综合分', '社区投票 / 详情']
        : ['Hardware', 'Dec 2026 Price', 'Memory & BW', 'Qwen4-35B MoE', 'Qwen3-32B Dense', 'Rating', 'Vote / Review'];

      const rowsHtml = list
        .map((hw) => {
          const q4 = hw.benchmarks.qwen4_35b_a3b;
          const q32 = hw.benchmarks.qwen3_32b;
          const inPk = STATE.pkA === hw.id || STATE.pkB === hw.id;
          const cCnt = STATE.commentCounts[hw.id] || 0;
          return `
          <tr>
            <td>
              <button type="button" class="lb-item-btn" data-open-hw="${esc(hw.id)}">
                <span class="lb-item-name">${esc(hw.name)}</span>
                <span class="lb-item-sub">${esc(IS_ZH ? hw.formFactorZh : hw.formFactorEn)} · ${esc(hw.runtime)}</span>
              </button>
            </td>
            <td>
              <span class="lb-spec-main">${esc(IS_ZH ? hw.priceZh : hw.priceEn)}</span>
              <span class="lb-spec-sub">${esc(IS_ZH ? hw.priceNoteZh : hw.priceNoteEn)}</span>
            </td>
            <td>
              <span class="lb-spec-main">${hw.memoryGb} GB</span>
              <span class="lb-spec-sub">${hw.bandwidthGbs.toLocaleString()} GB/s · ${hw.powerW}W</span>
            </td>
            <td>
              <span class="lb-spec-main">${q4.tok ? `${q4.tok.toFixed(1)} t/s` : 'OOM'}</span>
              <span class="lb-spec-sub">${provBadge(q4.type)}</span>
            </td>
            <td>
              <span class="lb-spec-main">${q32.tok ? `${q32.tok.toFixed(1)} t/s` : 'OOM'}</span>
              <span class="lb-spec-sub">${provBadge(q32.type)}</span>
            </td>
            <td>
              <span class="score-pill">${overallRating(hw)}<span style="font-size:0.7rem;color:var(--ink-muted);font-weight:400;">/10</span></span>
            </td>
            <td>
              <div class="row-actions">
                ${renderVoteHtml(hw.id)}
                <button type="button" class="mini-btn${inPk ? ' is-selected' : ''}" data-pick-pk="${esc(hw.id)}">PK</button>
                <button type="button" class="mini-btn" data-open-hw="${esc(hw.id)}">${IS_ZH ? '评测' : 'Review'}${cCnt ? ` (${cCnt})` : ''}</button>
              </div>
            </td>
          </tr>`;
        })
        .join('');

      const mobileHtml = list
        .map((hw) => {
          const q4 = hw.benchmarks.qwen4_35b_a3b;
          const q32 = hw.benchmarks.qwen3_32b;
          const cCnt = STATE.commentCounts[hw.id] || 0;
          return `
          <article class="lb-mcard">
            <div class="lb-mcard-head">
              <button type="button" class="lb-item-btn" data-open-hw="${esc(hw.id)}">
                <span class="lb-item-name">${esc(hw.name)}</span>
                <span class="lb-item-sub">${esc(hw.config)} · ${esc(hw.bandwidthGbs.toLocaleString())} GB/s</span>
              </button>
              <span class="score-pill">${overallRating(hw)}/10</span>
            </div>
            <div class="lb-mcard-specs">
              <div><span class="spec-item-label">${IS_ZH ? '2026-12 参考价' : 'Price'}</span><span class="lb-spec-main">${esc(IS_ZH ? hw.priceZh : hw.priceEn)}</span></div>
              <div><span class="spec-item-label">Qwen4-35B</span><span class="lb-spec-main">${q4.tok ? `${q4.tok.toFixed(1)} t/s` : 'OOM'} ${provBadge(q4.type)}</span></div>
              <div><span class="spec-item-label">Qwen3-32B</span><span class="lb-spec-main">${q32.tok ? `${q32.tok.toFixed(1)} t/s` : 'OOM'} ${provBadge(q32.type)}</span></div>
              <div><span class="spec-item-label">${IS_ZH ? '功耗' : 'TDP'}</span><span class="lb-spec-main">${hw.powerW}W</span></div>
            </div>
            <div class="lb-mcard-foot">
              ${renderVoteHtml(hw.id)}
              <div class="row-actions">
                <button type="button" class="mini-btn" data-pick-pk="${esc(hw.id)}">PK</button>
                <button type="button" class="mini-btn" data-open-hw="${esc(hw.id)}">${IS_ZH ? '完整评测' : 'Full Review'}${cCnt ? ` (${cCnt})` : ''}</button>
              </div>
            </div>
          </article>`;
        })
        .join('');

      dbContainer.innerHTML = `
        <div class="lb-table-wrap"><table class="lb-table"><thead><tr>${ths.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rowsHtml}</tbody></table></div>
        <div class="lb-mobile-list">${mobileHtml}</div>`;
      return;
    }

    if (STATE.tableTab === 'models') {
      const list = MODELS.filter((m) => !q || `${m.name} ${m.org} ${m.archZh} ${m.archEn} ${m.highlightZh} ${m.highlightEn}`.toLowerCase().includes(q));
      const ths = IS_ZH
        ? ['模型名称 / 发布时间', '架构与激活参数', 'Q4 显存门槛', '开源协议', '实测亮点与推荐场景', '投票']
        : ['Model / Released', 'Architecture & Active', 'Q4 VRAM', 'License', 'Verified Notes & Best Fit', 'Vote'];

      const rowsHtml = list
        .map(
          (m) => `
          <tr>
            <td>
              <a class="lb-item-name" href="${esc(m.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(m.name)} ↗</a>
              <span class="lb-item-sub">${esc(m.org)} · ${esc(m.released)}</span>
            </td>
            <td><span class="lb-spec-main" style="white-space:normal;">${esc(IS_ZH ? m.archZh : m.archEn)}</span></td>
            <td><span class="lb-spec-main" style="white-space:normal;">${esc(m.vramQ4)}</span></td>
            <td><span class="status-tag is-active">${esc(m.license)}</span></td>
            <td>
              <span style="display:block;font-size:0.84rem;color:var(--ink-secondary);line-height:1.5;max-width:40ch;">${esc(IS_ZH ? m.highlightZh : m.highlightEn)}</span>
              <span class="mono" style="display:block;margin-top:0.25rem;font-size:0.72rem;color:var(--accent-copper);">${esc(m.cmd)}</span>
            </td>
            <td>${renderVoteHtml(m.id)}</td>
          </tr>`
        )
        .join('');

      const mobileHtml = list
        .map(
          (m) => `
          <article class="lb-mcard">
            <div class="lb-mcard-head">
              <div>
                <a class="lb-item-name" href="${esc(m.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(m.name)} ↗</a>
                <span class="lb-item-sub">${esc(m.org)} · ${esc(m.released)}</span>
              </div>
              <span class="status-tag is-active">${esc(m.license)}</span>
            </div>
            <div class="lb-mcard-specs">
              <div><span class="spec-item-label">${IS_ZH ? '架构' : 'Arch'}</span><span style="font-size:0.8rem;">${esc(IS_ZH ? m.archZh : m.archEn)}</span></div>
              <div><span class="spec-item-label">Q4 VRAM</span><span class="mono" style="font-size:0.8rem;">${esc(m.vramQ4)}</span></div>
            </div>
            <p style="margin:0;font-size:0.84rem;color:var(--ink-secondary);line-height:1.55;">${esc(IS_ZH ? m.highlightZh : m.highlightEn)}</p>
            <div class="lb-mcard-foot">
              <span class="mono" style="font-size:0.72rem;color:var(--accent-copper);">${esc(m.cmd)}</span>
              ${renderVoteHtml(m.id)}
            </div>
          </article>`
        )
        .join('');

      dbContainer.innerHTML = `
        <div class="lb-table-wrap"><table class="lb-table"><thead><tr>${ths.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rowsHtml}</tbody></table></div>
        <div class="lb-mobile-list">${mobileHtml}</div>`;
      return;
    }

    // Edge & Maker Kits Table
    const list = EDGE.filter((e) => !q || `${e.name} ${e.origin} ${e.bestForZh} ${e.bestForEn}`.toLowerCase().includes(q));
    const ths = IS_ZH
      ? ['开发板 / 套件', '参考价格', '内存与接口', 'AI 算力 / 功耗', '最适合怎么玩', '投票']
      : ['Board / Kit', 'Ref Price', 'Memory', 'AI TOPS / Power', 'Best Local Use Case', 'Vote'];

    const rowsHtml = list
      .map(
        (e) => `
        <tr>
          <td>
            <a class="lb-item-name" href="${esc(e.sourceUrl)}"${e.sourceUrl.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(e.name)} ↗</a>
            <span class="lb-item-sub">${esc(e.origin)}</span>
          </td>
          <td><span class="lb-spec-main">${esc(IS_ZH ? e.priceZh : e.priceEn)}</span></td>
          <td><span class="lb-spec-main" style="white-space:normal;">${esc(e.memorySpecs)}</span></td>
          <td><span class="lb-spec-sub" style="margin:0;color:var(--ink-primary);white-space:normal;">${esc(e.aiSpec)}</span></td>
          <td><span style="font-size:0.84rem;color:var(--ink-secondary);display:block;max-width:36ch;line-height:1.5;">${esc(IS_ZH ? e.bestForZh : e.bestForEn)}</span></td>
          <td>${renderVoteHtml(e.id)}</td>
        </tr>`
      )
      .join('');

    const mobileHtml = list
      .map(
        (e) => `
        <article class="lb-mcard">
          <div class="lb-mcard-head">
            <div>
              <a class="lb-item-name" href="${esc(e.sourceUrl)}"${e.sourceUrl.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(e.name)} ↗</a>
              <span class="lb-item-sub">${esc(e.origin)}</span>
            </div>
            <span class="lb-spec-main">${esc(IS_ZH ? e.priceZh : e.priceEn)}</span>
          </div>
          <div class="lb-mcard-specs">
            <div><span class="spec-item-label">${IS_ZH ? '内存' : 'Memory'}</span><span style="font-size:0.8rem;">${esc(e.memorySpecs)}</span></div>
            <div><span class="spec-item-label">${IS_ZH ? '算力/功耗' : 'AI/Power'}</span><span style="font-size:0.8rem;">${esc(e.aiSpec)}</span></div>
          </div>
          <p style="margin:0;font-size:0.84rem;color:var(--ink-secondary);line-height:1.55;">${esc(IS_ZH ? e.bestForZh : e.bestForEn)}</p>
          <div class="lb-mcard-foot">${renderVoteHtml(e.id)}</div>
        </article>`
      )
      .join('');

    dbContainer.innerHTML = `
      <div class="lb-table-wrap"><table class="lb-table"><thead><tr>${ths.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rowsHtml}</tbody></table></div>
      <div class="lb-mobile-list">${mobileHtml}</div>`;
  }

  if (dbTabsEl) {
    dbTabsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-db-tab]');
      if (!b) return;
      STATE.tableTab = b.dataset.dbTab;
      dbTabsEl.querySelectorAll('[data-db-tab]').forEach((x) => x.classList.toggle('is-active', x === b));
      renderDatabase();
    });
  }
  if (dbSearchEl) dbSearchEl.addEventListener('input', () => { STATE.search = dbSearchEl.value; renderDatabase(); });
  if (dbSortEl) dbSortEl.addEventListener('change', () => { STATE.computeSort = dbSortEl.value; renderDatabase(); });

  /* ---------- 3. Head-to-Head Hardware PK Comparator ---------- */
  const pkSelectA = document.getElementById('pk-select-a');
  const pkSelectB = document.getElementById('pk-select-b');
  const pkGrid = document.getElementById('pk-grid');
  const pkSummaryEl = document.getElementById('pk-summary-line');
  const pkCopyBtn = document.getElementById('pk-copy-x');
  const pkPresetsEl = document.getElementById('pk-presets');

  function renderRatingsGrid(hw) {
    const r = hw.ratings;
    const labels = IS_ZH
      ? [['生成速度', r.speed], ['内存容量', r.capacity], ['静音能效', r.efficiency], ['软件生态', r.ecosystem]]
      : [['Speed', r.speed], ['Capacity', r.capacity], ['Efficiency', r.efficiency], ['Ecosystem', r.ecosystem]];
    return `
      <div class="meter-grid">
        ${labels
          .map(
            ([k, v]) => `
          <div class="meter-row">
            <div class="meter-head"><span>${k}</span><strong>${v.toFixed(1)} / 10</strong></div>
            <div class="meter-bar"><span style="width:${Math.round(v * 10)}%"></span></div>
          </div>`
          )
          .join('')}
      </div>`;
  }

  function renderPk() {
    const a = COMPUTE_MAP.get(STATE.pkA) || COMPUTE[0];
    const b = COMPUTE_MAP.get(STATE.pkB) || COMPUTE[1];
    if (!a || !b || !pkGrid) return;
    if (pkSelectA) pkSelectA.value = a.id;
    if (pkSelectB) pkSelectB.value = b.id;

    if (pkPresetsEl) {
      pkPresetsEl.querySelectorAll('[data-pk-preset]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.a === a.id && btn.dataset.b === b.id);
      });
    }

    const col = (hw, other) => {
      const q4 = hw.benchmarks.qwen4_35b_a3b;
      const q32 = hw.benchmarks.qwen3_32b;
      const oq4 = other.benchmarks.qwen4_35b_a3b;
      const oq32 = other.benchmarks.qwen3_32b;
      return `
      <div class="pk-col">
        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:0.75rem;">
          <h3 class="pk-col-title">${esc(hw.name)}</h3>
          <span class="score-pill">${overallRating(hw)}/10</span>
        </div>
        <p class="pk-col-sub">${esc(hw.config)} · ${esc(hw.bandwidthGbs.toLocaleString())} GB/s · ${hw.powerW}W</p>
        <div class="pk-metrics">
          <div class="pk-metric-box">
            <span class="pk-metric-k">${IS_ZH ? '2026-12 参考价' : 'Dec 2026 Price'}</span>
            <span class="pk-metric-v">${esc(IS_ZH ? hw.priceZh : hw.priceEn)}</span>
          </div>
          <div class="pk-metric-box">
            <span class="pk-metric-k">Qwen4-35B (MoE)</span>
            <span class="pk-metric-v${q4.tok > oq4.tok ? ' is-winner' : ''}">${q4.tok ? `${q4.tok.toFixed(1)} t/s` : 'OOM'} ${provBadge(q4.type)}</span>
          </div>
          <div class="pk-metric-box">
            <span class="pk-metric-k">Qwen3-32B (Dense)</span>
            <span class="pk-metric-v${q32.tok > oq32.tok ? ' is-winner' : ''}">${q32.tok ? `${q32.tok.toFixed(1)} t/s` : 'OOM'} ${provBadge(q32.type)}</span>
          </div>
          <div class="pk-metric-box">
            <span class="pk-metric-k">gpt-oss-120b</span>
            <span class="pk-metric-v">${hw.benchmarks.gpt_oss_120b.tok ? `${hw.benchmarks.gpt_oss_120b.tok.toFixed(1)} t/s` : 'OOM'} ${provBadge(hw.benchmarks.gpt_oss_120b.type)}</span>
          </div>
        </div>
        ${renderRatingsGrid(hw)}
        <p class="pk-verdict-text" style="margin-top:1rem;">${esc(IS_ZH ? hw.verdictZh : hw.verdictEn)}</p>
      </div>`;
    };

    pkGrid.innerHTML = col(a, b) + col(b, a);
    if (pkSummaryEl) {
      pkSummaryEl.textContent = IS_ZH
        ? `${a.name} (${a.bandwidthGbs} GB/s) vs ${b.name} (${b.bandwidthGbs} GB/s) · 数据含实测/估算标注`
        : `${a.name} (${a.bandwidthGbs} GB/s) vs ${b.name} (${b.bandwidthGbs} GB/s) · Measured & Est. clearly marked`;
    }
  }

  if (pkSelectA && pkSelectB) {
    const opts = COMPUTE.map((hw) => `<option value="${esc(hw.id)}">${esc(hw.name)} (${esc(hw.config)})</option>`).join('');
    pkSelectA.innerHTML = opts;
    pkSelectB.innerHTML = opts;
    pkSelectA.addEventListener('change', () => { STATE.pkA = pkSelectA.value; renderPk(); renderDatabase(); });
    pkSelectB.addEventListener('change', () => { STATE.pkB = pkSelectB.value; renderPk(); renderDatabase(); });
  }

  if (pkPresetsEl) {
    pkPresetsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pk-preset]');
      if (!b) return;
      STATE.pkA = b.dataset.a;
      STATE.pkB = b.dataset.b;
      renderPk();
      renderDatabase();
    });
  }

  if (pkCopyBtn) {
    pkCopyBtn.addEventListener('click', async () => {
      const a = COMPUTE_MAP.get(STATE.pkA);
      const b = COMPUTE_MAP.get(STATE.pkB);
      if (!a || !b) return;
      const text = IS_ZH
        ? `实测对比 ${a.name} (${a.priceZh}, ${a.bandwidthGbs}GB/s, Qwen4-35B ${a.benchmarks.qwen4_35b_a3b.tok} t/s) vs ${b.name} (${b.priceZh}, ${b.bandwidthGbs}GB/s, Qwen4-35B ${b.benchmarks.qwen4_35b_a3b.tok} t/s) — 完整天梯与来源：https://agentpcb.com/#compare`
        : `Local LLM benchmark: ${a.name} (${a.priceEn}, ${a.bandwidthGbs}GB/s, Qwen4-35B ${a.benchmarks.qwen4_35b_a3b.tok} tok/s) vs ${b.name} (${b.priceEn}, ${b.bandwidthGbs}GB/s, Qwen4-35B ${b.benchmarks.qwen4_35b_a3b.tok} tok/s) — Full charts: https://agentpcb.com/en/#compare`;
      const orig = pkCopyBtn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        pkCopyBtn.textContent = IS_ZH ? '已复制 X 文案' : 'Copied for X';
      } catch (_) {}
      setTimeout(() => { pkCopyBtn.textContent = orig; }, 1600);
    });
  }

  /* ---------- 4. Hardware Review Sheet Slide-Over Drawer ---------- */
  const drawerBackdrop = document.getElementById('detail-modal');
  const drawerBody = document.getElementById('detail-drawer-body');
  const drawerCommentsList = document.getElementById('drawer-comments-list');
  const drawerCommentForm = document.getElementById('drawer-comment-form');
  const drawerCommentStatus = document.getElementById('drawer-comment-status');
  const drawerCloseBtn = document.getElementById('detail-close-btn');

  function renderCommentsHtml(comments) {
    if (!comments || !comments.length) {
      return `<p style="font-size:0.86rem;color:var(--ink-muted);margin:0;">${IS_ZH ? '暂无社区实测留言，欢迎贴出你的 llama-bench / MLX 实测速度。' : 'No community logs yet—share your llama-bench or MLX run below!'}</p>`;
    }
    return comments
      .map((c) => {
        const target = ALL_BY_ID.get(c.item_id);
        const tagLabel = TAG_LABELS[c.tag] || c.tag;
        const tagCls = c.tag === 'warning' ? ' is-warning' : c.is_editorial ? ' is-editorial' : '';
        return `
        <div class="comment-card">
          <div class="comment-head">
            <span class="comment-author">${esc(c.author)}</span>
            <div class="comment-badges">
              ${target ? `<span class="comment-tag">${esc(target.name)}</span>` : ''}
              <span class="comment-tag${tagCls}">${c.is_editorial ? (IS_ZH ? '编辑注记 · ' : 'Editorial · ') : ''}${esc(tagLabel)}</span>
              <span class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${fmtTime(c.created_at)}</span>
            </div>
          </div>
          <p class="comment-body">${esc(c.body)}</p>
        </div>`;
      })
      .join('');
  }

  async function openHwDrawer(hwId) {
    const hw = COMPUTE_MAP.get(hwId);
    if (!hw || !drawerBackdrop || !drawerBody) return;
    STATE.drawerHwId = hwId;

    const benchRows = WORKLOADS.map((wl) => {
      const b = hw.benchmarks[wl.id] || { tok: 0, type: 'oom', src: '' };
      return `
        <tr>
          <td>${esc(IS_ZH ? wl.labelZh : wl.labelEn)}</td>
          <td class="mono" style="font-weight:600;color:var(--ink-primary);">${b.tok ? `${b.tok.toFixed(1)} t/s` : 'OOM'}</td>
          <td>${provBadge(b.type)}</td>
          <td style="font-size:0.78rem;">${esc(b.src)}</td>
        </tr>`;
    }).join('');

    drawerBody.innerHTML = `
      <div>
        <span class="mono" style="font-size:0.74rem;color:var(--accent-copper);">${esc(IS_ZH ? hw.formFactorZh : hw.formFactorEn)} · ${esc(hw.runtime)}</span>
        <h2 class="drawer-title">${esc(hw.name)}</h2>
        <p style="margin:0;font-size:0.88rem;color:var(--ink-muted);">${esc(hw.config)} · ${hw.bandwidthGbs.toLocaleString()} GB/s · ${hw.powerW}W · ${esc(IS_ZH ? hw.priceZh : hw.priceEn)}</p>
      </div>

      ${renderRatingsGrid(hw)}

      <div class="callout" style="margin:0;">
        <span class="callout-title">${IS_ZH ? '综合实测结论' : 'Lab Verdict'} · ${overallRating(hw)} / 10</span>
        <p>${esc(IS_ZH ? hw.verdictZh : hw.verdictEn)}</p>
      </div>

      <div class="table-wrap" style="margin:0;">
        <table class="spec-table" style="font-size:0.82rem;">
          <thead><tr><th>${IS_ZH ? '模型基准' : 'Workload'}</th><th>tok/s</th><th>${IS_ZH ? '口径' : 'Type'}</th><th>${IS_ZH ? '来源与备注' : 'Source'}</th></tr></thead>
          <tbody>${benchRows}</tbody>
        </table>
      </div>

      <div class="pros-cons-grid">
        <div class="pc-box">
          <h4>${IS_ZH ? '实测优势' : 'Pros'}</h4>
          <ul>${(IS_ZH ? hw.prosZh : hw.prosEn).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>
        <div class="pc-box is-cons">
          <h4>${IS_ZH ? '实测短板 / 避坑' : 'Cons / Caveats'}</h4>
          <ul>${(IS_ZH ? hw.consZh : hw.consEn).map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;">
        <div id="drawer-vote-slot">${renderVoteHtml(hw.id)}</div>
        <div style="display:flex;gap:0.5rem;">
          <button type="button" class="mini-btn" data-pick-pk="${esc(hw.id)}">${IS_ZH ? '加入两两对比' : 'Compare'}</button>
          <a class="mini-btn" href="${esc(hw.sourceUrl)}" target="_blank" rel="noopener noreferrer">${IS_ZH ? '原始来源 ↗' : 'Ref Source ↗'}</a>
        </div>
      </div>
    `;

    drawerBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (drawerCommentsList) {
      drawerCommentsList.innerHTML = `<p style="font-size:0.84rem;color:var(--ink-muted);">${IS_ZH ? '正在加载实测评论...' : 'Loading logs...'}</p>`;
      try {
        const res = await fetch(`/api/comments?item_id=${encodeURIComponent(hwId)}&limit=20`);
        const json = await res.json();
        drawerCommentsList.innerHTML = renderCommentsHtml(json.comments || []);
      } catch (_) {
        drawerCommentsList.innerHTML = renderCommentsHtml(STATE.recentComments.filter((c) => c.item_id === hwId));
      }
    }
  }

  function closeHwDrawer() {
    if (!drawerBackdrop) return;
    drawerBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    STATE.drawerHwId = null;
  }

  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeHwDrawer);
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', (e) => { if (e.target === drawerBackdrop) closeHwDrawer(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawerBackdrop.classList.contains('is-open')) closeHwDrawer(); });
  }

  /* ---------- 5. Global Click Delegation ---------- */
  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-copy-text]');
    if (copyBtn) {
      const orig = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(copyBtn.dataset.copyText || '');
        copyBtn.textContent = IS_ZH ? '已复制' : 'Copied';
      } catch (_) {}
      setTimeout(() => { copyBtn.textContent = orig; }, 1400);
      return;
    }

    const hwBtn = e.target.closest('[data-open-hw]');
    if (hwBtn) {
      openHwDrawer(hwBtn.dataset.openHw);
      return;
    }

    const reviewPk = e.target.closest('[data-jump-pk]');
    if (reviewPk) {
      STATE.pkA = reviewPk.dataset.a;
      STATE.pkB = reviewPk.dataset.b;
      renderPk();
      renderDatabase();
      const sec = document.getElementById('compare');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const pkBtn = e.target.closest('[data-pick-pk]');
    if (pkBtn) {
      const id = pkBtn.dataset.pickPk;
      if (STATE.pkA !== id) {
        STATE.pkB = STATE.pkA;
        STATE.pkA = id;
      }
      renderPk();
      renderDatabase();
      closeHwDrawer();
      const sec = document.getElementById('compare');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const voteBtn = e.target.closest('[data-vote-item]');
    if (voteBtn) {
      const itemId = voteBtn.dataset.voteItem;
      const dir = voteBtn.dataset.voteDir;
      try {
        const res = await fetch('/api/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ item_id: itemId, vote: dir }),
        });
        const json = await res.json();
        if (json.ok) {
          STATE.votes[itemId] = { up: json.up, down: json.down };
          if (json.user_vote) STATE.myVotes[itemId] = json.user_vote;
          else delete STATE.myVotes[itemId];
          renderDatabase();
          const slot = document.getElementById('drawer-vote-slot');
          if (slot && STATE.drawerHwId === itemId) slot.innerHTML = renderVoteHtml(itemId);
        }
      } catch (_) {}
    }
  });

  /* ---------- 6. Live Community Feed & Forms ---------- */
  const communityFeedEl = document.getElementById('community-feed');
  const communityItemSelect = document.getElementById('comment-item-select');
  const communityCommentForm = document.getElementById('community-comment-form');
  const communityCommentStatus = document.getElementById('community-comment-status');
  const submissionForm = document.getElementById('submission-form');
  const submissionStatus = document.getElementById('submission-status');

  if (communityItemSelect) {
    communityItemSelect.innerHTML =
      `<option value="general">${IS_ZH ? '综合讨论 / 数据纠错' : 'General / Data Correction'}</option>` +
      [...COMPUTE, ...MODELS, ...EDGE].map((it) => `<option value="${esc(it.id)}">${esc(it.name)}</option>`).join('');
  }

  async function postComment(form, statusEl, forcedItemId) {
    const fd = new FormData(form);
    const item_id = forcedItemId || String(fd.get('item_id') || 'general');
    const author = String(fd.get('author') || '').trim();
    const tag = String(fd.get('tag') || 'benchmark');
    const body = String(fd.get('body') || '').trim();
    const website = String(fd.get('website') || '');
    if (body.length < 3) {
      if (statusEl) {
        statusEl.textContent = IS_ZH ? '请至少输入 3 个字。' : 'Please write at least 3 characters.';
        statusEl.classList.add('is-error');
      }
      return;
    }
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id, author, tag, body, website }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Failed');
      form.reset();
      STATE.recentComments = [json.comment, ...STATE.recentComments].slice(0, 12);
      STATE.commentCounts[item_id] = json.item_count || (STATE.commentCounts[item_id] || 0) + 1;
      if (communityFeedEl) communityFeedEl.innerHTML = renderCommentsHtml(STATE.recentComments);
      renderDatabase();
      if (forcedItemId && drawerCommentsList) {
        const resList = await fetch(`/api/comments?item_id=${encodeURIComponent(forcedItemId)}&limit=20`);
        const lj = await resList.json();
        drawerCommentsList.innerHTML = renderCommentsHtml(lj.comments || []);
      }
      if (statusEl) {
        statusEl.classList.remove('is-error');
        statusEl.textContent = IS_ZH ? '已发布并实时写入数据库。' : 'Posted live!';
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message || 'Error';
        statusEl.classList.add('is-error');
      }
    }
  }

  if (communityCommentForm) {
    communityCommentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      postComment(communityCommentForm, communityCommentStatus, null);
    });
  }
  if (drawerCommentForm) {
    drawerCommentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (STATE.drawerHwId) postComment(drawerCommentForm, drawerCommentStatus, STATE.drawerHwId);
    });
  }
  if (submissionForm) {
    submissionForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(submissionForm);
      const payload = {
        name: String(fd.get('name') || '').trim(),
        category: String(fd.get('category') || 'compute'),
        price: String(fd.get('price') || '').trim(),
        url: String(fd.get('url') || '').trim(),
        note: String(fd.get('note') || '').trim(),
        website: String(fd.get('website') || ''),
      };
      if (payload.name.length < 2) return;
      try {
        const res = await fetch('/api/submissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || !json.ok) throw new Error(json.error || 'Error');
        submissionForm.reset();
        STATE.submissionCount = json.submission_count || STATE.submissionCount + 1;
        if (submissionStatus) {
          submissionStatus.classList.remove('is-error');
          submissionStatus.textContent = IS_ZH
            ? `已收到实测/纠错提交（累计 ${STATE.submissionCount} 条），核实后会更新到天梯表！`
            : `Received (${STATE.submissionCount} submissions). We will verify and add it to the charts!`;
        }
      } catch (err) {
        if (submissionStatus) {
          submissionStatus.textContent = err.message || 'Error';
          submissionStatus.classList.add('is-error');
        }
      }
    });
  }

  /* ---------- Initial Render + Hydrate SQLite State ---------- */
  renderCharts();
  renderDatabase();
  renderPk();

  fetch('/api/summary')
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      if (!json || !json.ok) return;
      STATE.votes = json.votes || {};
      STATE.myVotes = json.my_votes || {};
      STATE.commentCounts = json.comment_counts || {};
      STATE.recentComments = json.recent_comments || [];
      STATE.submissionCount = json.submission_count || 0;
      renderDatabase();
      if (communityFeedEl) communityFeedEl.innerHTML = renderCommentsHtml(STATE.recentComments);
    })
    .catch(() => {
      if (communityFeedEl) communityFeedEl.innerHTML = renderCommentsHtml(STATE.recentComments);
    });
})();
