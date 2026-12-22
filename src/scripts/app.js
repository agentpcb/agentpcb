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
    try {
      localStorage.setItem('agentpcb-theme', theme);
    } catch (_) {}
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

  /* ---------- Mobile Header Drawer ---------- */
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

  /* ---------- Mobile Docs Sub-Nav ---------- */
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
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(code.textContent || '');
        btn.textContent = btn.dataset.copiedLabel || (IS_ZH ? '已复制' : 'Copied');
      } catch (_) {
        btn.textContent = 'Error';
      }
      setTimeout(() => {
        btn.textContent = original;
      }, 1500);
    });
  });

  /* ---------- Docs On-Page TOC Scroll Spy ---------- */
  const tocLinks = Array.from(document.querySelectorAll('.toc-list a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const headings = tocLinks
      .map((a) => document.getElementById((a.getAttribute('href') || '').slice(1)))
      .filter(Boolean);
    const setActive = (id) => {
      tocLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
    };
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-84px 0px -65% 0px', threshold: 0 }
    );
    headings.forEach((h) => obs.observe(h));
  }

  /* ---------- Subtle Reveal Observer ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px 100px 0px', threshold: 0.01 }
      );
      reveals.forEach((el) => revObs.observe(el));
    }
  }

  /* ==========================================================================
     AgentPCB Flagship Index App (Home Page)
     ========================================================================== */
  const payloadEl = document.getElementById('index-payload');
  if (!payloadEl) return;

  let PAYLOAD = { items: [], models: [], presets: [] };
  try {
    PAYLOAD = JSON.parse(payloadEl.textContent || '{}');
  } catch (_) {
    return;
  }

  const ITEMS = PAYLOAD.items || [];
  const MODELS = PAYLOAD.models || [];
  const PRESETS = PAYLOAD.presets || [];
  const ITEM_BY_ID = new Map(ITEMS.map((it) => [it.id, it]));

  const STATE = {
    activeModelId: MODELS[0]?.id || '',
    category: 'all',
    search: '',
    sortBy: 'score',
    pkA: PRESETS[0]?.a || ITEMS[0]?.id || '',
    pkB: PRESETS[0]?.b || ITEMS[1]?.id || '',
    drawerItemId: null,
    votes: {},
    myVotes: {},
    commentCounts: {},
    recentComments: [],
    submissionCount: 0,
  };

  const CAT_LABELS = IS_ZH
    ? { all: '全部', compute: '本地主机 & GPU', edge: '开源 & 边缘硬件', model: '国产/开源模型', tool: 'AI 硬件工具' }
    : { all: 'All', compute: 'Local Compute & GPU', edge: 'Edge & Maker Kits', model: 'Open Models', tool: 'AI EDA Tools' };

  const TAG_LABELS = IS_ZH
    ? { review: '选购评价', benchmark: '实测跑分', question: '咨询求助', warning: '避坑提醒' }
    : { review: 'Review', benchmark: 'Benchmark', question: 'Question', warning: 'Heads-up' };

  function formatTime(ts) {
    if (!ts) return '';
    const d = new Date(ts * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function estimateTokPerSec(hw, model) {
    if (!hw || !model || !hw.bandwidthGbs || !hw.usableVramGb) {
      return { fits: 'oom', tok: 0 };
    }
    if (hw.usableVramGb < model.vramQ4) {
      return { fits: 'oom', tok: 0 };
    }
    const raw = (hw.bandwidthGbs * (hw.effFactor || 0.75)) / model.activeGbQ4;
    const tok = Math.max(1, Math.min(360, Math.round(raw)));
    const fits = hw.usableVramGb < model.vramQ4 * 1.25 ? 'tight' : 'fit';
    return { fits, tok };
  }

  function getItemVotes(id) {
    return STATE.votes[id] || { up: 0, down: 0 };
  }

  /* ---------- 1. Render Live Speed Matcher ---------- */
  const matcherTabsEl = document.getElementById('matcher-model-tabs');
  const matcherNoteEl = document.getElementById('matcher-model-note');
  const matcherOllamaText = document.getElementById('matcher-ollama-text');
  const matcherOllamaCopy = document.getElementById('matcher-ollama-copy');
  const matcherResultsEl = document.getElementById('matcher-results');

  function renderMatcher() {
    if (!matcherResultsEl) return;
    const model = MODELS.find((m) => m.id === STATE.activeModelId) || MODELS[0];
    if (!model) return;

    if (matcherTabsEl) {
      matcherTabsEl.querySelectorAll('[data-matcher-model]').forEach((btn) => {
        const active = btn.dataset.matcherModel === model.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }
    if (matcherNoteEl) {
      matcherNoteEl.textContent = IS_ZH ? model.noteZh : model.noteEn;
    }
    if (matcherOllamaText) {
      matcherOllamaText.textContent = model.ollama;
    }

    const hwList = ITEMS.filter((it) => it.usableVramGb > 0 && it.bandwidthGbs > 0)
      .map((hw) => {
        const est = estimateTokPerSec(hw, model);
        return { hw, ...est };
      })
      .sort((a, b) => {
        const rank = { fit: 0, tight: 1, oom: 2 };
        if (rank[a.fits] !== rank[b.fits]) return rank[a.fits] - rank[b.fits];
        if (a.fits !== 'oom') {
          // Prefer local buyable boxes first over cloud, then speed
          const aCloud = a.hw.priceUnit === 'hour' ? 1 : 0;
          const bCloud = b.hw.priceUnit === 'hour' ? 1 : 0;
          if (aCloud !== bCloud) return aCloud - bCloud;
          return b.tok - a.tok;
        }
        return b.hw.usableVramGb - a.hw.usableVramGb;
      })
      .slice(0, 6);

    const maxTok = Math.max(1, ...hwList.map((x) => x.tok));

    matcherResultsEl.innerHTML = hwList
      .map(({ hw, fits, tok }) => {
        const badgeText =
          fits === 'fit'
            ? IS_ZH ? '流畅运行' : 'Fits'
            : fits === 'tight'
              ? IS_ZH ? '显存较紧' : 'Tight'
              : IS_ZH ? '显存不足' : 'OOM';
        const badgeCls = fits === 'fit' ? '' : fits === 'tight' ? ' is-tight' : ' is-oom';
        const speedHtml =
          fits === 'oom'
            ? `<span class="matcher-speed-val is-oom">${IS_ZH ? `需 ≥${model.vramQ4} GB` : `Needs ≥${model.vramQ4} GB`}</span>`
            : `<span class="matcher-speed-val">~${tok} tok/s</span>`;
        const pct = fits === 'oom' ? 0 : Math.max(8, Math.round((tok / maxTok) * 100));
        const price = IS_ZH ? hw.priceLabelZh : hw.priceLabelEn;

        return `
        <div class="matcher-card">
          <div class="matcher-card-top">
            <button type="button" class="lb-item-btn" data-open-detail="${esc(hw.id)}">
              <span class="matcher-hw-name">${esc(hw.name)}</span>
            </button>
            <span class="matcher-fit-badge${badgeCls}">${badgeText}</span>
          </div>
          <div class="matcher-speed-row">
            ${speedHtml}
            <span class="matcher-price">${esc(price)}</span>
          </div>
          <div class="matcher-bar-track"><div class="matcher-bar-fill" style="width:${pct}%"></div></div>
          <div class="matcher-card-meta">${esc(hw.memoryLabel)} · ${hw.bandwidthGbs} GB/s</div>
        </div>`;
      })
      .join('');
  }

  if (matcherTabsEl) {
    matcherTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-matcher-model]');
      if (!btn) return;
      STATE.activeModelId = btn.dataset.matcherModel;
      renderMatcher();
    });
  }

  if (matcherOllamaCopy && matcherOllamaText) {
    matcherOllamaCopy.addEventListener('click', async () => {
      const orig = matcherOllamaCopy.textContent;
      try {
        await navigator.clipboard.writeText(matcherOllamaText.textContent || '');
        matcherOllamaCopy.textContent = IS_ZH ? '已复制' : 'Copied';
      } catch (_) {}
      setTimeout(() => {
        matcherOllamaCopy.textContent = orig;
      }, 1400);
    });
  }

  /* ---------- 2. Render Leaderboard (Desktop Table + Mobile Cards) ---------- */
  const lbTbody = document.getElementById('lb-tbody');
  const lbMobile = document.getElementById('lb-mobile-list');
  const lbCountEl = document.getElementById('lb-visible-count');
  const lbTabsEl = document.getElementById('lb-tabs');
  const lbSearchEl = document.getElementById('lb-search');
  const lbSortEl = document.getElementById('lb-sort');

  function getFilteredItems() {
    const q = STATE.search.trim().toLowerCase();
    let list = ITEMS.filter((it) => {
      if (STATE.category !== 'all' && it.category !== STATE.category) return false;
      if (!q) return true;
      const hay = `${it.name} ${it.subZh} ${it.subEn} ${it.origin} ${it.fitTagZh} ${it.fitTagEn} ${it.verdictZh} ${it.verdictEn}`.toLowerCase();
      return hay.includes(q);
    });

    list = list.slice().sort((a, b) => {
      if (STATE.sortBy === 'value') return b.valueScore - a.valueScore || b.score - a.score;
      if (STATE.sortBy === 'bandwidth') return (b.bandwidthGbs || 0) - (a.bandwidthGbs || 0) || b.score - a.score;
      if (STATE.sortBy === 'price_asc') {
        const pa = a.priceUnit === 'buy' ? a.priceUsd : a.priceUnit === 'free' ? 0 : 99999;
        const pb = b.priceUnit === 'buy' ? b.priceUsd : b.priceUnit === 'free' ? 0 : 99999;
        return pa - pb || b.score - a.score;
      }
      if (STATE.sortBy === 'votes') {
        const va = getItemVotes(a.id);
        const vb = getItemVotes(b.id);
        return vb.up - vb.down - (va.up - va.down) || b.score - a.score;
      }
      return b.score - a.score || b.valueScore - a.valueScore;
    });
    return list;
  }

  function renderVoteButtons(itemId) {
    const v = getItemVotes(itemId);
    const mine = STATE.myVotes[itemId];
    return `
      <div class="vote-group">
        <button type="button" class="vote-btn${mine === 'up' ? ' is-voted-up' : ''}" data-vote-item="${esc(itemId)}" data-vote-dir="up" title="${IS_ZH ? '投“值”' : 'Vote Worth It'}">
          ▲ <span>${v.up}</span>
        </button>
        <button type="button" class="vote-btn${mine === 'down' ? ' is-voted-down' : ''}" data-vote-item="${esc(itemId)}" data-vote-dir="down" title="${IS_ZH ? '投“偏贵/一般”' : 'Vote Skip'}">
          ▼ <span>${v.down}</span>
        </button>
      </div>`;
  }

  function renderLeaderboard() {
    const list = getFilteredItems();
    if (lbCountEl) {
      lbCountEl.textContent = String(list.length);
    }

    if (lbTbody) {
      if (!list.length) {
        lbTbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--ink-muted);">${IS_ZH ? '没有匹配项，换个关键词试试。' : 'No matching items found.'}</td></tr>`;
      } else {
        lbTbody.innerHTML = list
          .map((it, idx) => {
            const sub = IS_ZH ? it.subZh : it.subEn;
            const price = IS_ZH ? it.priceLabelZh : it.priceLabelEn;
            const fitTag = IS_ZH ? it.fitTagZh : it.fitTagEn;
            const catClass = it.category === 'model' ? ' cat-model' : it.category === 'edge' ? ' cat-edge' : '';
            const cCount = STATE.commentCounts[it.id] || 0;
            const inPk = STATE.pkA === it.id || STATE.pkB === it.id;

            return `
            <tr>
              <td class="lb-rank">#${String(idx + 1).padStart(2, '0')}</td>
              <td>
                <button type="button" class="lb-item-btn" data-open-detail="${esc(it.id)}">
                  <span class="lb-item-name">${esc(it.name)}</span>
                  <span class="lb-item-sub">${esc(sub)}</span>
                  <span class="lb-cat-chip${catClass}">${esc(CAT_LABELS[it.category] || it.category)}</span>
                </button>
              </td>
              <td>
                <span class="lb-spec-main">${esc(price)}</span>
                <span class="lb-spec-sub">${esc(it.origin)}</span>
              </td>
              <td>
                <span class="lb-spec-main">${esc(it.memoryLabel)}</span>
                <span class="lb-spec-sub">${it.bandwidthGbs ? `${it.bandwidthGbs} GB/s · ${esc(it.powerW)}` : esc(it.computeSpec)}</span>
              </td>
              <td><span class="lb-fit-note">${esc(fitTag)}</span></td>
              <td>
                <span class="score-pill">${it.score}</span>
                <span class="score-sub">${IS_ZH ? '性价比' : 'Value'} ${it.valueScore}</span>
              </td>
              <td>
                <div class="row-actions">
                  ${renderVoteButtons(it.id)}
                  <button type="button" class="mini-btn${inPk ? ' is-selected' : ''}" data-pick-pk="${esc(it.id)}">PK</button>
                  <button type="button" class="mini-btn" data-open-detail="${esc(it.id)}">${IS_ZH ? '评' : 'Info'}${cCount ? ` (${cCount})` : ''}</button>
                </div>
              </td>
            </tr>`;
          })
          .join('');
      }
    }

    if (lbMobile) {
      if (!list.length) {
        lbMobile.innerHTML = `<div class="lb-mcard" style="text-align:center;color:var(--ink-muted);">${IS_ZH ? '没有匹配项' : 'No matches'}</div>`;
      } else {
        lbMobile.innerHTML = list
          .map((it, idx) => {
            const sub = IS_ZH ? it.subZh : it.subEn;
            const price = IS_ZH ? it.priceLabelZh : it.priceLabelEn;
            const fitTag = IS_ZH ? it.fitTagZh : it.fitTagEn;
            const cCount = STATE.commentCounts[it.id] || 0;
            const inPk = STATE.pkA === it.id || STATE.pkB === it.id;

            return `
            <article class="lb-mcard">
              <div class="lb-mcard-head">
                <button type="button" class="lb-item-btn" data-open-detail="${esc(it.id)}">
                  <span class="mono" style="font-size:0.74rem;color:var(--accent-copper);">#${String(idx + 1).padStart(2, '0')} · ${esc(CAT_LABELS[it.category] || it.category)}</span>
                  <span class="lb-item-name">${esc(it.name)}</span>
                  <span class="lb-item-sub">${esc(sub)}</span>
                </button>
                <div style="text-align:right;flex-shrink:0;">
                  <span class="score-pill">${it.score}</span>
                  <span class="score-sub">${IS_ZH ? '性价比' : 'Val'} ${it.valueScore}</span>
                </div>
              </div>
              <div class="lb-mcard-specs">
                <div><span class="spec-item-label">${IS_ZH ? '参考价' : 'Price'}</span><span class="lb-spec-main">${esc(price)}</span></div>
                <div><span class="spec-item-label">${IS_ZH ? '内存 / 显存' : 'Memory'}</span><span class="lb-spec-main">${esc(it.memoryLabel)}</span></div>
                <div><span class="spec-item-label">${IS_ZH ? '带宽 / 算力' : 'Bandwidth'}</span><span class="lb-spec-sub" style="margin:0;color:var(--ink-primary);">${it.bandwidthGbs ? `${it.bandwidthGbs} GB/s` : esc(it.computeSpec)}</span></div>
                <div><span class="spec-item-label">${IS_ZH ? '人话定位' : 'Best For'}</span><span style="font-size:0.8rem;color:var(--ink-secondary);">${esc(fitTag)}</span></div>
              </div>
              <div class="lb-mcard-foot">
                ${renderVoteButtons(it.id)}
                <div class="row-actions">
                  <button type="button" class="mini-btn${inPk ? ' is-selected' : ''}" data-pick-pk="${esc(it.id)}">PK</button>
                  <button type="button" class="mini-btn" data-open-detail="${esc(it.id)}">${IS_ZH ? '详情与评论' : 'Details'}${cCount ? ` (${cCount})` : ''}</button>
                </div>
              </div>
            </article>`;
          })
          .join('');
      }
    }
  }

  if (lbTabsEl) {
    lbTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lb-cat]');
      if (!btn) return;
      STATE.category = btn.dataset.lbCat;
      lbTabsEl.querySelectorAll('[data-lb-cat]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderLeaderboard();
    });
  }

  if (lbSearchEl) {
    lbSearchEl.addEventListener('input', () => {
      STATE.search = lbSearchEl.value;
      renderLeaderboard();
    });
  }

  if (lbSortEl) {
    lbSortEl.addEventListener('change', () => {
      STATE.sortBy = lbSortEl.value;
      renderLeaderboard();
    });
  }

  /* ---------- 3. Side-by-Side PK Compare ---------- */
  const pkSelectA = document.getElementById('pk-select-a');
  const pkSelectB = document.getElementById('pk-select-b');
  const pkGrid = document.getElementById('pk-grid');
  const pkSummaryEl = document.getElementById('pk-summary-line');
  const pkCopyBtn = document.getElementById('pk-copy-x');
  const pkPresetsEl = document.getElementById('pk-presets');

  function renderPk() {
    const a = ITEM_BY_ID.get(STATE.pkA) || ITEMS[0];
    const b = ITEM_BY_ID.get(STATE.pkB) || ITEMS[1];
    if (!a || !b || !pkGrid) return;

    if (pkSelectA) pkSelectA.value = a.id;
    if (pkSelectB) pkSelectB.value = b.id;

    if (pkPresetsEl) {
      pkPresetsEl.querySelectorAll('[data-pk-preset]').forEach((btn) => {
        const match = btn.dataset.a === a.id && btn.dataset.b === b.id;
        btn.classList.toggle('is-active', match);
      });
    }

    const qwenMoE = MODELS[0];
    const qwen32 = MODELS[1];

    const colHtml = (it, other) => {
      const estMoE = estimateTokPerSec(it, qwenMoE);
      const est32 = estimateTokPerSec(it, qwen32);
      const price = IS_ZH ? it.priceLabelZh : it.priceLabelEn;
      const verdict = IS_ZH ? it.verdictZh : it.verdictEn;
      const pros = IS_ZH ? it.prosZh : it.prosEn;

      const scoreWin = it.score > other.score;
      const valWin = it.valueScore > other.valueScore;
      const bwWin = (it.bandwidthGbs || 0) > (other.bandwidthGbs || 0) && it.bandwidthGbs > 0;

      return `
      <div class="pk-col">
        <span class="lb-cat-chip">${esc(CAT_LABELS[it.category] || it.category)}</span>
        <h3 class="pk-col-title" style="margin-top:0.5rem;">${esc(it.name)}</h3>
        <p class="pk-col-sub">${esc(IS_ZH ? it.subZh : it.subEn)}</p>
        <div class="pk-metrics">
          <div class="pk-metric-box">
            <span class="pk-metric-k">${IS_ZH ? '参考价格' : 'Price'}</span>
            <span class="pk-metric-v">${esc(price)}</span>
          </div>
          <div class="pk-metric-box">
            <span class="pk-metric-k">${IS_ZH ? '综合 / 性价比' : 'Score / Value'}</span>
            <span class="pk-metric-v${scoreWin || valWin ? ' is-winner' : ''}">${it.score} / ${it.valueScore}</span>
          </div>
          <div class="pk-metric-box">
            <span class="pk-metric-k">${IS_ZH ? '内存与带宽' : 'Memory & BW'}</span>
            <span class="pk-metric-v${bwWin ? ' is-winner' : ''}">${esc(it.memoryLabel)}${it.bandwidthGbs ? ` · ${it.bandwidthGbs} GB/s` : ''}</span>
          </div>
          <div class="pk-metric-box">
            <span class="pk-metric-k">${it.bandwidthGbs ? 'Qwen3 30B-MoE / 32B' : (IS_ZH ? '核心特性' : 'Core Spec')}</span>
            <span class="pk-metric-v">${
              it.bandwidthGbs
                ? `${estMoE.tok ? `~${estMoE.tok}` : 'OOM'} / ${est32.tok ? `~${est32.tok}` : 'OOM'} tok/s`
                : esc(it.computeSpec)
            }</span>
          </div>
        </div>
        <p class="pk-verdict-text">${esc(verdict)}</p>
        <ul style="margin:0;padding-left:1.15rem;font-size:0.86rem;color:var(--ink-secondary);">
          ${pros.map((p) => `<li style="margin-bottom:0.3rem;">${esc(p)}</li>`).join('')}
        </ul>
      </div>`;
    };

    pkGrid.innerHTML = colHtml(a, b) + colHtml(b, a);

    if (pkSummaryEl) {
      const winner = a.valueScore >= b.valueScore ? a : b;
      pkSummaryEl.textContent = IS_ZH
        ? `性价比参考：${winner.name}（性价比 ${winner.valueScore} 分）· 点右侧按钮可一键复制发 X 对比文案`
        : `Value edge: ${winner.name} (${winner.valueScore}/100 value) · Copy a ready-to-post X comparison summary`;
    }
  }

  if (pkSelectA && pkSelectB) {
    const opts = ITEMS.map((it) => `<option value="${esc(it.id)}">${esc(it.name)}</option>`).join('');
    pkSelectA.innerHTML = opts;
    pkSelectB.innerHTML = opts;
    pkSelectA.addEventListener('change', () => {
      STATE.pkA = pkSelectA.value;
      renderPk();
      renderLeaderboard();
    });
    pkSelectB.addEventListener('change', () => {
      STATE.pkB = pkSelectB.value;
      renderPk();
      renderLeaderboard();
    });
  }

  if (pkPresetsEl) {
    pkPresetsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pk-preset]');
      if (!btn) return;
      STATE.pkA = btn.dataset.a;
      STATE.pkB = btn.dataset.b;
      renderPk();
      renderLeaderboard();
    });
  }

  if (pkCopyBtn) {
    pkCopyBtn.addEventListener('click', async () => {
      const a = ITEM_BY_ID.get(STATE.pkA);
      const b = ITEM_BY_ID.get(STATE.pkB);
      if (!a || !b) return;
      const text = IS_ZH
        ? `${a.name} (${a.priceLabelZh}, 评分 ${a.score}/性价比 ${a.valueScore}) vs ${b.name} (${b.priceLabelZh}, 评分 ${b.score}/性价比 ${b.valueScore}) — 本地跑 Qwen3 怎么选？完整对比与投票：https://agentpcb.com/#compare`
        : `${a.name} (${a.priceLabelEn}, Score ${a.score} / Value ${a.valueScore}) vs ${b.name} (${b.priceLabelEn}, Score ${b.score} / Value ${b.valueScore}) — Local AI & Qwen3 comparison on https://agentpcb.com/en/#compare`;
      const orig = pkCopyBtn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        pkCopyBtn.textContent = IS_ZH ? '已复制 X 文案' : 'Copied for X';
      } catch (_) {}
      setTimeout(() => {
        pkCopyBtn.textContent = orig;
      }, 1600);
    });
  }

  /* ---------- 4. Detail Slide-Over Drawer + Per-Item Comments ---------- */
  const drawerBackdrop = document.getElementById('detail-modal');
  const drawerContent = document.getElementById('detail-drawer-body');
  const drawerCommentsList = document.getElementById('drawer-comments-list');
  const drawerCommentForm = document.getElementById('drawer-comment-form');
  const drawerCommentStatus = document.getElementById('drawer-comment-status');
  const drawerCloseBtn = document.getElementById('detail-close-btn');

  function renderCommentsHtml(comments) {
    if (!comments || !comments.length) {
      return `<p style="font-size:0.88rem;color:var(--ink-muted);margin:0;">${IS_ZH ? '还没有人留言，欢迎分享你的实测体验或避坑建议。' : 'No notes yet. Share your real-world experience or benchmark!'}</p>`;
    }
    return comments
      .map((c) => {
        const targetItem = ITEM_BY_ID.get(c.item_id);
        const tagLabel = TAG_LABELS[c.tag] || c.tag;
        const tagCls = c.tag === 'warning' ? ' is-warning' : c.is_editorial ? ' is-editorial' : '';
        return `
        <div class="comment-card">
          <div class="comment-head">
            <span class="comment-author">${esc(c.author)}</span>
            <div class="comment-badges">
              ${targetItem ? `<span class="comment-tag">${esc(targetItem.name)}</span>` : ''}
              <span class="comment-tag${tagCls}">${c.is_editorial ? (IS_ZH ? '编辑注记 · ' : 'Editorial · ') : ''}${esc(tagLabel)}</span>
              <span class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${formatTime(c.created_at)}</span>
            </div>
          </div>
          <p class="comment-body">${esc(c.body)}</p>
        </div>`;
      })
      .join('');
  }

  async function openDetailDrawer(itemId) {
    const it = ITEM_BY_ID.get(itemId);
    if (!it || !drawerBackdrop || !drawerContent) return;
    STATE.drawerItemId = itemId;

    const price = IS_ZH ? it.priceLabelZh : it.priceLabelEn;
    const verdict = IS_ZH ? it.verdictZh : it.verdictEn;
    const pros = IS_ZH ? it.prosZh : it.prosEn;
    const cons = IS_ZH ? it.consZh : it.consEn;

    drawerContent.innerHTML = `
      <div>
        <span class="lb-cat-chip">${esc(CAT_LABELS[it.category] || it.category)} · ${esc(it.origin)}</span>
        <h2 class="drawer-title">${esc(it.name)}</h2>
        <p style="margin:0;color:var(--ink-muted);font-size:0.9rem;">${esc(IS_ZH ? it.subZh : it.subEn)}</p>
      </div>

      <div class="pk-metrics">
        <div class="pk-metric-box"><span class="pk-metric-k">${IS_ZH ? '参考价' : 'Price'}</span><span class="pk-metric-v">${esc(price)}</span></div>
        <div class="pk-metric-box"><span class="pk-metric-k">${IS_ZH ? '综合 / 性价比' : 'Score / Value'}</span><span class="pk-metric-v is-winner">${it.score} / ${it.valueScore}</span></div>
        <div class="pk-metric-box"><span class="pk-metric-k">${IS_ZH ? '内存 / 显存' : 'Memory'}</span><span class="pk-metric-v">${esc(it.memoryLabel)}</span></div>
        <div class="pk-metric-box"><span class="pk-metric-k">${IS_ZH ? '带宽 / 规格' : 'Bandwidth / Spec'}</span><span class="pk-metric-v">${it.bandwidthGbs ? `${it.bandwidthGbs} GB/s · ${esc(it.powerW)}` : esc(it.computeSpec)}</span></div>
      </div>

      <div class="callout" style="margin:0;">
        <span class="callout-title">${IS_ZH ? '大白话评测结论' : 'Plain-English Verdict'}</span>
        <p>${esc(verdict)}</p>
      </div>

      ${
        it.ollamaCmd
          ? `<div class="code-block" style="margin:0;">
              <div class="code-block-head"><span>local quick start</span></div>
              <pre><code>${esc(it.ollamaCmd)}</code></pre>
            </div>`
          : ''
      }

      <div class="pros-cons-grid">
        <div class="pc-box">
          <h4>${IS_ZH ? '核心亮点' : 'Strengths'}</h4>
          <ul>${pros.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>
        <div class="pc-box is-cons">
          <h4>${IS_ZH ? '注意与短板' : 'Trade-offs'}</h4>
          <ul>${cons.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;padding-top:0.4rem;">
        <div id="drawer-vote-slot">${renderVoteButtons(it.id)}</div>
        <div style="display:flex;gap:0.5rem;">
          <button type="button" class="mini-btn" data-pick-pk="${esc(it.id)}">${IS_ZH ? '加入两两 PK' : 'Add to PK'}</button>
          ${it.officialUrl ? `<a class="mini-btn" href="${esc(it.officialUrl)}"${it.officialUrl.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${IS_ZH ? '官方资料 ↗' : 'Source ↗'}</a>` : ''}
        </div>
      </div>
    `;

    drawerBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (drawerCommentsList) {
      drawerCommentsList.innerHTML = `<p style="font-size:0.85rem;color:var(--ink-muted);">${IS_ZH ? '正在加载评论...' : 'Loading comments...'}</p>`;
      try {
        const res = await fetch(`/api/comments?item_id=${encodeURIComponent(itemId)}&limit=20`);
        const json = await res.json();
        drawerCommentsList.innerHTML = renderCommentsHtml(json.comments || []);
      } catch (_) {
        drawerCommentsList.innerHTML = renderCommentsHtml(STATE.recentComments.filter((c) => c.item_id === itemId));
      }
    }
  }

  function closeDetailDrawer() {
    if (!drawerBackdrop) return;
    drawerBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    STATE.drawerItemId = null;
  }

  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDetailDrawer);
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', (e) => {
      if (e.target === drawerBackdrop) closeDetailDrawer();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawerBackdrop.classList.contains('is-open')) closeDetailDrawer();
    });
  }

  /* ---------- 5. Global Click Delegation (Votes, PK pick, Open Detail) ---------- */
  document.addEventListener('click', async (e) => {
    const detailBtn = e.target.closest('[data-open-detail]');
    if (detailBtn) {
      openDetailDrawer(detailBtn.dataset.openDetail);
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
      renderLeaderboard();
      const compareSec = document.getElementById('compare');
      if (compareSec) {
        closeDetailDrawer();
        compareSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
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
          renderLeaderboard();
          const slot = document.getElementById('drawer-vote-slot');
          if (slot && STATE.drawerItemId === itemId) {
            slot.innerHTML = renderVoteButtons(itemId);
          }
          updateHeroCounters();
        }
      } catch (_) {}
    }
  });

  /* ---------- 6. Live Community Feed + Forms ---------- */
  const communityFeedEl = document.getElementById('community-feed');
  const communityItemSelect = document.getElementById('comment-item-select');
  const communityCommentForm = document.getElementById('community-comment-form');
  const communityCommentStatus = document.getElementById('community-comment-status');
  const submissionForm = document.getElementById('submission-form');
  const submissionStatus = document.getElementById('submission-status');

  if (communityItemSelect) {
    communityItemSelect.innerHTML =
      `<option value="general">${IS_ZH ? '综合讨论 / 选型求助' : 'General Discussion'}</option>` +
      ITEMS.map((it) => `<option value="${esc(it.id)}">${esc(it.name)}</option>`).join('');
  }

  function renderCommunityFeed() {
    if (!communityFeedEl) return;
    communityFeedEl.innerHTML = renderCommentsHtml(STATE.recentComments);
  }

  function updateHeroCounters() {
    const totalVotes = Object.values(STATE.votes).reduce((acc, v) => acc + (v.up || 0) + (v.down || 0), 0);
    const totalComments = Object.values(STATE.commentCounts).reduce((acc, n) => acc + n, 0);
    const elVotes = document.getElementById('kpi-votes');
    const elComments = document.getElementById('kpi-comments');
    if (elVotes) elVotes.textContent = String(totalVotes);
    if (elComments) elComments.textContent = String(totalComments);
  }

  async function postComment(form, statusEl, forcedItemId) {
    const fd = new FormData(form);
    const item_id = forcedItemId || String(fd.get('item_id') || 'general');
    const author = String(fd.get('author') || '').trim();
    const tag = String(fd.get('tag') || 'review');
    const body = String(fd.get('body') || '').trim();
    const website = String(fd.get('website') || '');

    if (body.length < 3) {
      if (statusEl) {
        statusEl.textContent = IS_ZH ? '请至少输入 3 个字再发布。' : 'Please write at least 3 characters.';
        statusEl.classList.add('is-error');
      }
      return;
    }

    if (statusEl) {
      statusEl.textContent = IS_ZH ? '正在提交...' : 'Posting...';
      statusEl.classList.remove('is-error');
    }

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id, author, tag, body, website }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed');
      }
      form.reset();
      STATE.recentComments = [json.comment, ...STATE.recentComments].slice(0, 12);
      STATE.commentCounts[item_id] = json.item_count || (STATE.commentCounts[item_id] || 0) + 1;
      renderCommunityFeed();
      renderLeaderboard();
      updateHeroCounters();

      if (forcedItemId && drawerCommentsList) {
        const resList = await fetch(`/api/comments?item_id=${encodeURIComponent(forcedItemId)}&limit=20`);
        const listJson = await resList.json();
        drawerCommentsList.innerHTML = renderCommentsHtml(listJson.comments || []);
      }

      if (statusEl) {
        statusEl.textContent = IS_ZH ? '发布成功，已实时同步到榜单评论区。' : 'Posted live!';
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message || (IS_ZH ? '发布失败，请稍后重试。' : 'Failed to post.');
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
      if (STATE.drawerItemId) {
        postComment(drawerCommentForm, drawerCommentStatus, STATE.drawerItemId);
      }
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
        author: String(fd.get('author') || '').trim(),
        website: String(fd.get('website') || ''),
      };
      if (payload.name.length < 2) {
        if (submissionStatus) {
          submissionStatus.textContent = IS_ZH ? '请填写硬件、模型或项目名称。' : 'Please enter a name.';
          submissionStatus.classList.add('is-error');
        }
        return;
      }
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
            ? `已收到提交（累计 ${STATE.submissionCount} 条社区提议），审核后将加入榜单！`
            : `Received (${STATE.submissionCount} community submissions). Thank you!`;
        }
      } catch (err) {
        if (submissionStatus) {
          submissionStatus.textContent = err.message || (IS_ZH ? '提交失败，请重试。' : 'Submission failed.');
          submissionStatus.classList.add('is-error');
        }
      }
    });
  }

  /* ---------- Initial Hydration ---------- */
  renderMatcher();
  renderLeaderboard();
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
      renderLeaderboard();
      renderCommunityFeed();
      updateHeroCounters();
    })
    .catch(() => {
      renderCommunityFeed();
    });
})();
