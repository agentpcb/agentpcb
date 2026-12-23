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

  function safeUrl(url) {
    const s = String(url || '').trim();
    if (s.startsWith('https://') || s.startsWith('http://') || s.startsWith('/')) return s;
    return '';
  }

  function fmtDate(ts) {
    if (!ts) return '';
    const d = new Date(ts * 1000);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  const CAT_MAP = IS_ZH
    ? { note: '随笔感悟', article: '深度文章', wechat: '公众号同步', review: '测评笔记' }
    : { note: 'Note', article: 'Essay', wechat: 'WeChat Archive', review: 'Review Note' };

  function catLabel(cat) {
    return CAT_MAP[cat] || (IS_ZH ? '文章' : 'Post');
  }

  /* ---------- Lightweight Safe Markdown Renderer ---------- */
  function renderInline(line) {
    let s = esc(line);
    // Inline code
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Images ![alt](url)
    s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
      const u = safeUrl(url);
      return u ? `<figure class="art-figure"><img src="${esc(u)}" alt="${alt}" loading="lazy">${alt ? `<figcaption>${alt}</figcaption>` : ''}</figure>` : '';
    });
    // Links [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, txt, url) => {
      const u = safeUrl(url);
      if (!u) return txt;
      const ext = u.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${esc(u)}"${ext}>${txt}</a>`;
    });
    // Bold & italic
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return s;
  }

  function renderMarkdown(md) {
    const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let inCode = false;
    let codeBuf = [];
    let listType = null; // 'ul' | 'ol'
    let quoteBuf = [];

    const flushList = () => {
      if (listType) {
        out.push(`</${listType}>`);
        listType = null;
      }
    };
    const flushQuote = () => {
      if (quoteBuf.length) {
        out.push(`<blockquote>${quoteBuf.map((l) => `<p>${renderInline(l)}</p>`).join('')}</blockquote>`);
        quoteBuf = [];
      }
    };

    for (const raw of lines) {
      const line = raw;
      if (line.trim().startsWith('```')) {
        flushList();
        flushQuote();
        if (!inCode) {
          inCode = true;
          codeBuf = [];
        } else {
          out.push(`<pre class="art-code"><code>${esc(codeBuf.join('\n'))}</code></pre>`);
          inCode = false;
          codeBuf = [];
        }
        continue;
      }
      if (inCode) {
        codeBuf.push(line);
        continue;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        flushList();
        flushQuote();
        continue;
      }

      if (/^---+$/.test(trimmed) || /^\*\*\*+$/.test(trimmed)) {
        flushList();
        flushQuote();
        out.push('<hr>');
        continue;
      }

      const qm = trimmed.match(/^>\s?(.*)$/);
      if (qm) {
        flushList();
        quoteBuf.push(qm[1]);
        continue;
      } else {
        flushQuote();
      }

      const hm = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (hm) {
        flushList();
        const lvl = Math.min(4, hm[1].length + 1);
        out.push(`<h${lvl}>${renderInline(hm[2])}</h${lvl}>`);
        continue;
      }

      const ulm = trimmed.match(/^[-*+]\s+(.+)$/);
      if (ulm) {
        if (listType !== 'ul') {
          flushList();
          out.push('<ul>');
          listType = 'ul';
        }
        out.push(`<li>${renderInline(ulm[1])}</li>`);
        continue;
      }

      const olm = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olm) {
        if (listType !== 'ol') {
          flushList();
          out.push('<ol>');
          listType = 'ol';
        }
        out.push(`<li>${renderInline(olm[1])}</li>`);
        continue;
      }

      flushList();
      // Standalone image line
      if (/^!\[[^\]]*\]\([^)]+\)$/.test(trimmed)) {
        out.push(renderInline(trimmed));
      } else {
        out.push(`<p>${renderInline(trimmed)}</p>`);
      }
    }

    if (inCode && codeBuf.length) {
      out.push(`<pre class="art-code"><code>${esc(codeBuf.join('\n'))}</code></pre>`);
    }
    flushList();
    flushQuote();
    return out.join('\n');
  }

  // Expose markdown renderer for admin live preview reuse
  window.AgentPCBMarkdown = renderMarkdown;

  /* ==========================================================================
     1. HOMEPAGE PERSONAL WRITING STRIP (#home-writing-grid)
     ========================================================================== */
  const homeGrid = document.getElementById('home-writing-grid');
  if (homeGrid) {
    const bioNameEl = document.getElementById('home-author-name');
    const bioDescEl = document.getElementById('home-author-bio');
    const articleBase = IS_ZH ? '/articles/' : '/en/articles/';

    fetch('/api/articles?limit=3')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !d.ok) return;
        if (d.profile) {
          if (bioNameEl && d.profile.author_name) bioNameEl.textContent = d.profile.author_name;
          if (bioDescEl && d.profile.author_bio) bioDescEl.textContent = d.profile.author_bio;
        }
        const list = d.articles || [];
        if (!list.length) {
          homeGrid.innerHTML = `<div class="writing-empty">${IS_ZH ? '暂未发布文章，前往 <a href="/admin/">管理后台</a> 写下第一篇随笔吧。' : 'No articles yet. Write your first note in <a href="/admin/">Admin</a>.'}</div>`;
          return;
        }
        homeGrid.innerHTML = list
          .map(
            (a) => `
          <a class="writing-card" href="${articleBase}?slug=${encodeURIComponent(a.slug)}">
            <div class="writing-card-meta">
              <span class="writing-cat${a.category === 'wechat' ? ' is-wechat' : ''}">${esc(catLabel(a.category))}</span>
              ${a.is_pinned ? `<span class="writing-pin">${IS_ZH ? '置顶' : 'PIN'}</span>` : ''}
              <span class="mono" style="margin-left:auto;font-size:0.72rem;color:var(--ink-muted);">${esc(fmtDate(a.created_at))}</span>
            </div>
            <h3 class="writing-card-title">${esc(a.title)}</h3>
            <p class="writing-card-sum">${esc(a.summary)}</p>
            <div class="writing-card-foot">
              <span class="mono">${a.views || 0} ${IS_ZH ? '阅读' : 'views'}</span>
              <span class="writing-read-more">${IS_ZH ? '阅读全文 →' : 'Read →'}</span>
            </div>
          </a>`
          )
          .join('');
      })
      .catch(() => {
        homeGrid.innerHTML = `<div class="writing-empty">${IS_ZH ? '文章专栏连接中，可点击右侧进入 <a href="/articles/">全部文章页</a>。' : 'Visit <a href="/en/articles/">Articles</a>.'}</div>`;
      });
  }

  /* ==========================================================================
     2. DEDICATED ARTICLES PORTAL (/articles/ & /en/articles/)
     ========================================================================== */
  const portalEl = document.getElementById('articles-portal');
  if (!portalEl) return;

  const listViewEl = document.getElementById('articles-list-view');
  const readerViewEl = document.getElementById('articles-reader-view');
  const feedEl = document.getElementById('articles-feed');
  const searchInput = document.getElementById('articles-search');

  const PSTATE = {
    articles: [],
    profile: null,
    category: 'all',
    search: '',
    activeSlug: new URLSearchParams(window.location.search).get('slug') || '',
  };

  function renderProfileBanner(profile) {
    if (!profile) return;
    const nameEl = document.getElementById('profile-author-name');
    const bioEl = document.getElementById('profile-author-bio');
    const wechatEl = document.getElementById('profile-wechat-badge');
    const xEl = document.getElementById('profile-x-badge');
    const avatarEl = document.getElementById('profile-avatar-char');
    if (nameEl) nameEl.textContent = profile.author_name || 'AgentPCB';
    if (bioEl) bioEl.textContent = profile.author_bio || '';
    if (avatarEl) avatarEl.textContent = (profile.author_name || 'A').trim().slice(0, 1).toUpperCase();
    if (wechatEl) {
      wechatEl.style.display = profile.wechat_name ? 'inline-flex' : 'none';
      wechatEl.textContent = `${IS_ZH ? '公众号：' : 'WeChat: '}${profile.wechat_name}`;
    }
    if (xEl) {
      xEl.style.display = profile.x_handle ? 'inline-flex' : 'none';
      xEl.textContent = `X: ${profile.x_handle}`;
    }
  }

  function renderArticleList() {
    if (!feedEl) return;
    document.querySelectorAll('[data-art-cat]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.artCat === PSTATE.category);
    });
    const q = PSTATE.search.trim().toLowerCase();
    const list = PSTATE.articles.filter((a) => {
      if (PSTATE.category !== 'all' && a.category !== PSTATE.category) return false;
      if (!q) return true;
      return `${a.title} ${a.summary} ${a.tags}`.toLowerCase().includes(q);
    });

    if (!list.length) {
      feedEl.innerHTML = `<div class="writing-empty">${IS_ZH ? '当前分类下还没有文章，去 <a href="/admin/">管理后台</a> 写一篇吧。' : 'No articles match this filter yet.'}</div>`;
      return;
    }

    feedEl.innerHTML = list
      .map((a) => {
        const tags = (a.tags || '')
          .split(/[,，]/)
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 4);
        const cover = safeUrl(a.cover_url);
        return `
        <article class="article-row-card" data-open-slug="${esc(a.slug)}">
          <div class="article-row-body">
            <div class="writing-card-meta">
              <span class="writing-cat${a.category === 'wechat' ? ' is-wechat' : ''}">${esc(catLabel(a.category))}</span>
              ${a.is_pinned ? `<span class="writing-pin">${IS_ZH ? '置顶' : 'PINNED'}</span>` : ''}
              ${a.source_url ? `<span class="writing-wechat-tag">${IS_ZH ? '附公众号原文' : 'WeChat Original'}</span>` : ''}
              <span class="mono" style="margin-left:auto;font-size:0.74rem;color:var(--ink-muted);">${esc(fmtDate(a.created_at))} · ${a.views || 0} ${IS_ZH ? '阅读' : 'views'}</span>
            </div>
            <h2 class="article-row-title">${esc(a.title)}</h2>
            <p class="article-row-sum">${esc(a.summary)}</p>
            ${tags.length ? `<div class="article-tags-row">${tags.map((tg) => `<span class="article-tag">#${esc(tg)}</span>`).join('')}</div>` : ''}
          </div>
          ${cover ? `<div class="article-row-thumb"><img src="${esc(cover)}" alt="" loading="lazy"></div>` : ''}
        </article>`;
      })
      .join('');
  }

  async function openArticle(slug, pushHistory = true) {
    if (!slug || !listViewEl || !readerViewEl) return;
    PSTATE.activeSlug = slug;
    if (pushHistory) {
      const url = new URL(window.location.href);
      url.searchParams.set('slug', slug);
      window.history.pushState({ slug }, '', url.toString());
    }
    listViewEl.style.display = 'none';
    readerViewEl.style.display = 'block';
    readerViewEl.innerHTML = `<div class="writing-empty">${IS_ZH ? '正在加载文章...' : 'Loading article...'}</div>`;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`);
      const d = await res.json();
      if (!res.ok || !d.ok || !d.article) {
        readerViewEl.innerHTML = `
          <div class="writing-empty">
            ${IS_ZH ? '文章不存在或已下线。' : 'Article not found.'}
            <div style="margin-top:0.85rem;"><button type="button" class="btn btn-secondary" data-back-list>← ${IS_ZH ? '返回文章列表' : 'Back to Articles'}</button></div>
          </div>`;
        return;
      }
      const a = d.article;
      if (d.profile) renderProfileBanner(d.profile);
      document.title = `${a.title} | AgentPCB`;

      const cover = safeUrl(a.cover_url);
      const srcUrl = safeUrl(a.source_url);
      const tags = (a.tags || '').split(/[,，]/).map((x) => x.trim()).filter(Boolean);
      const itemId = `art-${a.slug}`.slice(0, 79);

      readerViewEl.innerHTML = `
        <div class="reader-topbar">
          <button type="button" class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.82rem;" data-back-list>← ${IS_ZH ? '返回文章列表' : 'All Articles'}</button>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.82rem;" id="reader-copy-link">${IS_ZH ? '复制文章链接' : 'Copy Link'}</button>
            <a class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.82rem;" href="/admin/?edit=${encodeURIComponent(a.id)}">${IS_ZH ? '后台编辑' : 'Edit'}</a>
          </div>
        </div>

        <article class="reader-article">
          <div class="writing-card-meta" style="margin-bottom:0.85rem;">
            <span class="writing-cat${a.category === 'wechat' ? ' is-wechat' : ''}">${esc(catLabel(a.category))}</span>
            <span class="mono" style="font-size:0.76rem;color:var(--ink-muted);">${esc(fmtDate(a.created_at))}</span>
            <span class="mono" style="font-size:0.76rem;color:var(--ink-muted);">· ${a.views || 1} ${IS_ZH ? '次阅读' : 'views'}</span>
          </div>

          <h1 class="reader-title">${esc(a.title)}</h1>
          ${a.summary ? `<p class="reader-lead">${esc(a.summary)}</p>` : ''}

          ${
            srcUrl
              ? `<div class="wechat-origin-banner">
                  <div>
                    <strong>${IS_ZH ? '本文同步自微信公众号' : 'Synced from WeChat Official Account'}</strong>
                    <div class="mono" style="font-size:0.72rem;color:var(--ink-muted);margin-top:0.15rem;">${esc(srcUrl)}</div>
                  </div>
                  <a class="btn btn-primary" style="padding:0.42rem 0.9rem;font-size:0.8rem;" href="${esc(srcUrl)}" target="_blank" rel="noopener noreferrer">${IS_ZH ? '查看公众号原文 ↗' : 'Open Original ↗'}</a>
                </div>`
              : ''
          }

          ${cover ? `<div class="reader-cover"><img src="${esc(cover)}" alt=""></div>` : ''}

          <div class="reader-prose">${renderMarkdown(a.content)}</div>

          ${tags.length ? `<div class="article-tags-row" style="margin-top:1.75rem;padding-top:1rem;border-top:1px solid var(--hairline);">${tags.map((tg) => `<span class="article-tag">#${esc(tg)}</span>`).join('')}</div>` : ''}
        </article>

        <section class="reader-comments-box">
          <h3>${IS_ZH ? '读者留言与讨论' : 'Reader Comments'}</h3>
          <div id="art-comments-list" class="comment-feed" style="margin-bottom:1.1rem;"></div>
          <form id="art-comment-form" class="form-panel" data-art-item-id="${esc(itemId)}">
            <input type="text" name="website" tabindex="-1" autocomplete="off" style="display:none;">
            <div class="field-row">
              <div class="field-group">
                <label>${IS_ZH ? '你的昵称' : 'Name'}</label>
                <input name="author" class="field-input" maxlength="32" placeholder="${IS_ZH ? '留个称呼（选填）' : 'Your name (optional)'}">
              </div>
              <div class="field-group">
                <label>${IS_ZH ? '类型' : 'Tag'}</label>
                <select name="tag" class="field-select">
                  <option value="review">${IS_ZH ? '读后感 / 讨论' : 'Comment'}</option>
                  <option value="question">${IS_ZH ? '提问交流' : 'Question'}</option>
                </select>
              </div>
            </div>
            <div class="field-group">
              <label>${IS_ZH ? '留言内容' : 'Message'}</label>
              <textarea name="body" class="field-textarea" maxlength="600" required placeholder="${IS_ZH ? '欢迎写下你的想法...' : 'Share your thoughts...'}"></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="padding:0.55rem 1.2rem;">${IS_ZH ? '发布留言' : 'Post Comment'}</button>
            <div id="art-comment-status" class="form-status" aria-live="polite"></div>
          </form>
        </section>
      `;

      loadArticleComments(itemId);
    } catch (_) {
      readerViewEl.innerHTML = `<div class="writing-empty">${IS_ZH ? '加载失败，请稍后刷新重试。' : 'Failed to load article.'}</div>`;
    }
  }

  async function loadArticleComments(itemId) {
    const listEl = document.getElementById('art-comments-list');
    if (!listEl) return;
    try {
      const r = await fetch(`/api/comments?item_id=${encodeURIComponent(itemId)}`);
      const d = await r.json();
      const rows = (d && d.comments) || [];
      if (!rows.length) {
        listEl.innerHTML = `<div class="mono" style="font-size:0.8rem;color:var(--ink-muted);">${IS_ZH ? '还没有留言，欢迎成为第一个评论的读者。' : 'No comments yet.'}</div>`;
        return;
      }
      listEl.innerHTML = rows
        .map(
          (c) => `
        <article class="comment-card">
          <div class="comment-head">
            <span class="comment-author">${esc(c.author)}</span>
            <span class="comment-time">${esc(fmtDate(c.created_at))}</span>
          </div>
          <p class="comment-body">${esc(c.body)}</p>
        </article>`
        )
        .join('');
    } catch (_) {}
  }

  function showListView(pushHistory = true) {
    PSTATE.activeSlug = '';
    if (pushHistory) {
      const url = new URL(window.location.href);
      url.searchParams.delete('slug');
      window.history.pushState({}, '', url.toString());
    }
    if (readerViewEl) readerViewEl.style.display = 'none';
    if (listViewEl) listViewEl.style.display = 'block';
    renderArticleList();
  }

  async function bootPortal() {
    try {
      const res = await fetch('/api/articles?limit=100');
      const d = await res.json();
      if (d && d.ok) {
        PSTATE.articles = d.articles || [];
        PSTATE.profile = d.profile || null;
        renderProfileBanner(PSTATE.profile);
      }
    } catch (_) {}

    if (PSTATE.activeSlug) {
      openArticle(PSTATE.activeSlug, false);
    } else {
      renderArticleList();
    }
  }

  document.addEventListener('click', (e) => {
    const catBtn = e.target.closest('[data-art-cat]');
    if (catBtn) {
      PSTATE.category = catBtn.dataset.artCat;
      renderArticleList();
      return;
    }
    const card = e.target.closest('[data-open-slug]');
    if (card) {
      openArticle(card.dataset.openSlug, true);
      return;
    }
    if (e.target.closest('[data-back-list]')) {
      showListView(true);
      return;
    }
    const copyBtn = e.target.closest('#reader-copy-link');
    if (copyBtn) {
      const orig = copyBtn.textContent;
      navigator.clipboard?.writeText(window.location.href).then(() => {
        copyBtn.textContent = IS_ZH ? '已复制 ✓' : 'Copied ✓';
        setTimeout(() => { copyBtn.textContent = orig; }, 1500);
      });
    }
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('#art-comment-form');
    if (!form) return;
    e.preventDefault();
    const statusEl = document.getElementById('art-comment-status');
    const itemId = form.dataset.artItemId;
    const fd = new FormData(form);
    const payload = {
      item_id: itemId,
      author: String(fd.get('author') || '').trim() || (IS_ZH ? '读者' : 'Reader'),
      tag: String(fd.get('tag') || 'review'),
      body: String(fd.get('body') || '').trim(),
      website: String(fd.get('website') || ''),
    };
    if (payload.body.length < 3) {
      statusEl.textContent = IS_ZH ? '留言至少需要 3 个字。' : 'At least 3 characters.';
      statusEl.className = 'form-status is-err';
      return;
    }
    statusEl.textContent = IS_ZH ? '发布中...' : 'Posting...';
    statusEl.className = 'form-status';
    try {
      const r = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        statusEl.textContent = d.error || 'Error';
        statusEl.className = 'form-status is-err';
        return;
      }
      form.querySelector('textarea').value = '';
      statusEl.textContent = IS_ZH ? '留言已发布！' : 'Posted!';
      statusEl.className = 'form-status is-ok';
      loadArticleComments(itemId);
    } catch (_) {
      statusEl.textContent = IS_ZH ? '网络异常' : 'Network error';
      statusEl.className = 'form-status is-err';
    }
  });

  searchInput?.addEventListener('input', (e) => {
    PSTATE.search = e.target.value;
    renderArticleList();
  });

  window.addEventListener('popstate', () => {
    const slug = new URLSearchParams(window.location.search).get('slug') || '';
    if (slug) openArticle(slug, false);
    else showListView(false);
  });

  bootPortal();
})();
