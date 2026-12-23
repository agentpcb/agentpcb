(() => {
  'use strict';

  const rootEl = document.getElementById('admin-app');
  if (!rootEl) return;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtDate(ts) {
    if (!ts) return '';
    const d = new Date(ts * 1000);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  const CAT_LABELS = { note: '随笔感悟', article: '深度文章', wechat: '公众号同步', review: '测评笔记' };

  const ASTATE = {
    authed: false,
    tab: 'articles', // articles | editor | community | settings
    filter: 'all', // all | published | draft
    articles: [],
    comments: [],
    submissions: [],
    profile: { author_name: '', author_bio: '', wechat_name: '', x_handle: '' },
    stats: { published: 0, drafts: 0, comments: 0, submissions: 0 },
    editing: null, // null for new, or article object
    previewMode: false,
  };

  /* ---------- HTML (WeChat Rich Text) to Clean Markdown Converter ---------- */
  function htmlToMarkdown(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    function walk(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent.replace(/\u00a0/g, ' ');
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return '';
      const tag = node.tagName.toLowerCase();
      if (['script', 'style', 'noscript', 'svg'].includes(tag)) return '';
      const inner = Array.from(node.childNodes).map(walk).join('');
      const trimmed = inner.trim();
      if (tag === 'h1') return `\n\n# ${trimmed}\n\n`;
      if (tag === 'h2') return `\n\n## ${trimmed}\n\n`;
      if (tag === 'h3' || tag === 'h4') return `\n\n### ${trimmed}\n\n`;
      if (tag === 'strong' || tag === 'b') return trimmed ? `**${trimmed}**` : '';
      if (tag === 'em' || tag === 'i') return trimmed ? `*${trimmed}*` : '';
      if (tag === 'code') return trimmed ? `\`${trimmed}\`` : '';
      if (tag === 'pre') return `\n\n\`\`\`\n${node.textContent.trim()}\n\`\`\`\n\n`;
      if (tag === 'blockquote') {
        const lines = trimmed.split('\n').filter(Boolean);
        return lines.length ? `\n\n${lines.map((l) => `> ${l}`).join('\n')}\n\n` : '';
      }
      if (tag === 'br') return '\n';
      if (tag === 'hr') return '\n\n---\n\n';
      if (tag === 'li') return `- ${trimmed}\n`;
      if (tag === 'ul' || tag === 'ol') return `\n${inner}\n`;
      if (tag === 'a') {
        const href = node.getAttribute('href') || '';
        return href.startsWith('http') && trimmed ? `[${trimmed}](${href})` : trimmed;
      }
      if (tag === 'img') {
        const src = node.getAttribute('data-src') || node.getAttribute('src') || '';
        return src.startsWith('http') || src.startsWith('/') ? `\n\n![](${src})\n\n` : '';
      }
      if (['p', 'section', 'div', 'article'].includes(tag)) {
        return trimmed ? `\n\n${trimmed}\n\n` : '';
      }
      return inner;
    }
    return walk(doc.body)
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /* ---------- API Helper ---------- */
  async function api(url, opts = {}) {
    try {
      const res = await fetch(url, {
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        ...opts,
      });
      const data = await res.json().catch(() => ({ ok: false, error: 'Invalid response' }));
      if (res.status === 401) {
        ASTATE.authed = false;
        render();
      }
      return { ok: res.ok && data.ok, status: res.status, data };
    } catch (_) {
      return { ok: false, status: 0, data: { ok: false, error: '网络连接异常，请稍后重试' } };
    }
  }

  /* ---------- Image Upload Helper (Phone & Desktop) ---------- */
  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function uploadImageFile(file, statusEl) {
    if (!file) return null;
    if (file.size > 6 * 1024 * 1024) {
      if (statusEl) {
        statusEl.textContent = '图片超过 6MB，请先压缩或换一张。';
        statusEl.className = 'form-status is-err';
      }
      return null;
    }
    if (statusEl) {
      statusEl.textContent = '正在上传图片...';
      statusEl.className = 'form-status';
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const r = await api('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, data_url: dataUrl }),
      });
      if (!r.ok) {
        if (statusEl) {
          statusEl.textContent = r.data.error || '上传失败';
          statusEl.className = 'form-status is-err';
        }
        return null;
      }
      if (statusEl) {
        statusEl.textContent = '图片已上传 ✓';
        statusEl.className = 'form-status is-ok';
      }
      return r.data.url;
    } catch (_) {
      if (statusEl) {
        statusEl.textContent = '读取图片失败';
        statusEl.className = 'form-status is-err';
      }
      return null;
    }
  }

  /* ---------- Data Loaders ---------- */
  async function loadAllData() {
    const me = await api('/api/admin/me');
    if (!me.ok) {
      ASTATE.authed = false;
      render();
      return;
    }
    ASTATE.authed = true;
    ASTATE.profile = me.data.profile || ASTATE.profile;
    ASTATE.stats = me.data.stats || ASTATE.stats;

    const [arts, comm] = await Promise.all([
      api('/api/admin/articles'),
      api('/api/admin/community'),
    ]);
    if (arts.ok) ASTATE.articles = arts.data.articles || [];
    if (comm.ok) {
      ASTATE.comments = comm.data.comments || [];
      ASTATE.submissions = comm.data.submissions || [];
    }

    // Check if URL requested editing a specific article ID (?edit=123)
    const editParam = new URLSearchParams(window.location.search).get('edit');
    if (editParam && !ASTATE.editing) {
      const found = ASTATE.articles.find((a) => String(a.id) === editParam);
      if (found) {
        ASTATE.editing = { ...found };
        ASTATE.tab = 'editor';
      }
    }

    render();
  }

  /* ---------- Render Views ---------- */
  function renderLogin() {
    return `
      <div class="admin-login-wrap">
        <form id="admin-login-form" class="form-panel admin-login-card">
          <span class="eyebrow" style="margin-bottom:0.45rem;">AGENTPCB PERSONAL CMS</span>
          <h1 style="margin:0 0 0.45rem;font-family:var(--font-display);font-size:1.5rem;">个人主页与文章后台</h1>
          <p class="form-panel-sub">管理你的文章、日常感悟、公众号归档与个人简介。登录状态自动保持 14 天，手机随时可写。</p>
          <div class="field-group">
            <label for="admin-pw">管理密码</label>
            <input id="admin-pw" name="password" type="password" class="field-input" required autocomplete="current-password" placeholder="输入管理密码">
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">进入后台</button>
          <div id="admin-login-status" class="form-status" aria-live="polite"></div>
          <div style="margin-top:0.85rem;text-align:center;">
            <a href="/articles/" class="mono" style="font-size:0.78rem;color:var(--ink-muted);">← 返回文章主页</a>
          </div>
        </form>
      </div>`;
  }

  function renderArticlesTab() {
    const list = ASTATE.articles.filter((a) => ASTATE.filter === 'all' || a.status === ASTATE.filter);
    return `
      <div class="admin-toolbar-row">
        <div class="filter-group">
          <button type="button" class="filter-pill${ASTATE.filter === 'all' ? ' is-active' : ''}" data-af="all">全部 (${ASTATE.articles.length})</button>
          <button type="button" class="filter-pill${ASTATE.filter === 'published' ? ' is-active' : ''}" data-af="published">已发布 (${ASTATE.stats.published})</button>
          <button type="button" class="filter-pill${ASTATE.filter === 'draft' ? ' is-active' : ''}" data-af="draft">草稿 (${ASTATE.stats.drafts})</button>
        </div>
        <button type="button" class="btn btn-primary" style="padding:0.5rem 1.05rem;font-size:0.86rem;" data-new-article>+ 写新文章 / 发感悟</button>
      </div>

      <div class="admin-art-list">
        ${
          list.length
            ? list
                .map(
                  (a) => `
              <div class="admin-art-item">
                <div class="admin-art-main">
                  <div class="writing-card-meta">
                    <span class="prov-tag ${a.status === 'published' ? 'is-measured' : 'is-oom'}">${a.status === 'published' ? '已发布' : '草稿'}</span>
                    <span class="writing-cat${a.category === 'wechat' ? ' is-wechat' : ''}">${esc(CAT_LABELS[a.category] || a.category)}</span>
                    ${a.is_pinned ? '<span class="writing-pin">置顶</span>' : ''}
                    <span class="mono" style="font-size:0.72rem;color:var(--ink-muted);margin-left:auto;">${esc(fmtDate(a.updated_at))} · ${a.views || 0} 读</span>
                  </div>
                  <h3>${esc(a.title)}</h3>
                  <p>${esc(a.summary)}</p>
                </div>
                <div class="admin-art-actions">
                  <button type="button" class="mini-btn" data-edit-art="${a.id}">编辑</button>
                  ${a.status === 'published' ? `<a class="mini-btn" href="/articles/?slug=${encodeURIComponent(a.slug)}" target="_blank">查看 ↗</a>` : ''}
                  <button type="button" class="mini-btn is-danger" data-del-art="${a.id}">删除</button>
                </div>
              </div>`
                )
                .join('')
            : '<div class="writing-empty">暂无文章，点击右上角「+ 写新文章 / 发感悟」开始写作。</div>'
        }
      </div>`;
  }

  function renderEditorTab() {
    const a = ASTATE.editing || {
      id: null,
      title: '',
      slug: '',
      summary: '',
      content: '',
      category: 'note',
      tags: '',
      cover_url: '',
      source_url: '',
      status: 'published',
      is_pinned: 0,
    };

    const previewHtml = ASTATE.previewMode && window.AgentPCBMarkdown
      ? window.AgentPCBMarkdown(a.content || '*正文为空*')
      : '';

    return `
      <div class="admin-toolbar-row">
        <button type="button" class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.82rem;" data-tab="articles">← 返回文章列表</button>
        <div class="filter-group">
          <button type="button" class="filter-pill${!ASTATE.previewMode ? ' is-active' : ''}" data-preview="0">编辑正文</button>
          <button type="button" class="filter-pill${ASTATE.previewMode ? ' is-active' : ''}" data-preview="1">实时预览</button>
        </div>
      </div>

      <form id="article-editor-form" class="form-panel admin-editor-card">
        <div class="field-group">
          <label for="ed-title">文章标题 *</label>
          <input id="ed-title" name="title" class="field-input" style="font-size:1.05rem;font-weight:600;" maxlength="140" required value="${esc(a.title)}" placeholder="输入文章或随笔标题...">
        </div>

        <div class="field-row">
          <div class="field-group">
            <label for="ed-cat">栏目分类</label>
            <select id="ed-cat" name="category" class="field-select">
              <option value="note"${a.category === 'note' ? ' selected' : ''}>随笔感悟</option>
              <option value="article"${a.category === 'article' ? ' selected' : ''}>深度文章</option>
              <option value="wechat"${a.category === 'wechat' ? ' selected' : ''}>公众号同步</option>
              <option value="review"${a.category === 'review' ? ' selected' : ''}>测评笔记</option>
            </select>
          </div>
          <div class="field-group">
            <label for="ed-tags">标签（逗号分隔，选填）</label>
            <input id="ed-tags" name="tags" class="field-input" maxlength="120" value="${esc(a.tags)}" placeholder="如：思考, AI硬件, 公众号">
          </div>
        </div>

        <div class="field-group">
          <label for="ed-summary">导语摘要（留空则自动截取正文前 140 字）</label>
          <input id="ed-summary" name="summary" class="field-input" maxlength="260" value="${esc(a.summary)}" placeholder="一两句话概括这篇文章的核心观点...">
        </div>

        <div class="field-row">
          <div class="field-group">
            <label for="ed-source">公众号原文链接（选填，填了会在文首展示跳转卡）</label>
            <input id="ed-source" name="source_url" class="field-input" maxlength="400" value="${esc(a.source_url)}" placeholder="https://mp.weixin.qq.com/s/...">
          </div>
          <div class="field-group">
            <label for="ed-cover">封面图 URL（或右侧直接传手机照片）</label>
            <div style="display:flex;gap:0.4rem;">
              <input id="ed-cover" name="cover_url" class="field-input" maxlength="400" value="${esc(a.cover_url)}" placeholder="/uploads/... 或 https://...">
              <label class="btn btn-secondary" style="padding:0.45rem 0.72rem;font-size:0.78rem;white-space:nowrap;cursor:pointer;">
                📷 传封面
                <input id="ed-cover-file" type="file" accept="image/*" style="display:none;">
              </label>
            </div>
          </div>
        </div>

        <div class="field-group">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.4rem;">
            <label for="ed-content" style="margin:0;">正文内容（支持 Markdown，可直接粘贴公众号文章）</label>
            <div class="md-toolbar">
              <button type="button" class="mini-btn" data-md="h2">H2</button>
              <button type="button" class="mini-btn" data-md="bold">加粗</button>
              <button type="button" class="mini-btn" data-md="quote">引用</button>
              <button type="button" class="mini-btn" data-md="list">列表</button>
              <button type="button" class="mini-btn" data-md="code">代码</button>
              <label class="mini-btn" style="cursor:pointer;">
                📷 插图
                <input id="ed-inline-file" type="file" accept="image/*" style="display:none;">
              </label>
              <button type="button" class="mini-btn" id="toggle-wechat-paste">📋 公众号粘贴转换</button>
            </div>
          </div>

          <div id="wechat-paste-box" class="wechat-paste-box" style="display:none;">
            <div class="mono" style="font-size:0.74rem;color:var(--accent-copper);margin-bottom:0.35rem;">把复制好的公众号/网页正文粘贴到下方虚线框，自动转换为干净的 Markdown 并追加到正文：</div>
            <div id="wechat-paste-area" class="wechat-paste-area" contenteditable="true" data-placeholder="在此长按粘贴（或 Ctrl+V）公众号正文..."></div>
          </div>

          ${
            ASTATE.previewMode
              ? `<div class="reader-prose admin-preview-box">${previewHtml}</div>`
              : `<textarea id="ed-content" name="content" class="field-textarea admin-md-textarea" required placeholder="在这里写下你的随笔、感悟，或直接粘贴公众号文章...">${esc(a.content)}</textarea>`
          }
        </div>

        <div class="admin-editor-foot">
          <label class="admin-check">
            <input type="checkbox" name="is_pinned" id="ed-pinned"${a.is_pinned ? ' checked' : ''}>
            <span>置顶这篇文章</span>
          </label>

          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-left:auto;">
            <button type="button" class="btn btn-secondary" data-save-status="draft">存为草稿</button>
            <button type="button" class="btn btn-primary" data-save-status="published">${a.id ? '保存并更新发布' : '立即发布'}</button>
          </div>
        </div>
        <div id="editor-status" class="form-status" aria-live="polite"></div>
      </form>`;
  }

  function renderCommunityTab() {
    return `
      <div class="admin-mod-grid">
        <div class="form-panel">
          <h3>社区留言管理 (${ASTATE.comments.length})</h3>
          <p class="form-panel-sub">包括算力榜、大模型榜与你的个人文章下的所有读者留言。</p>
          <div class="comment-feed">
            ${
              ASTATE.comments.length
                ? ASTATE.comments
                    .map(
                      (c) => `
                  <div class="comment-card">
                    <div class="comment-head">
                      <div class="comment-meta">
                        <span class="comment-author">${esc(c.author)}</span>
                        <span class="comment-item-ref">${esc(c.item_id)}</span>
                      </div>
                      <button type="button" class="mini-btn is-danger" data-del-comment="${c.id}">删除</button>
                    </div>
                    <p class="comment-body">${esc(c.body)}</p>
                  </div>`
                    )
                    .join('')
                : '<div class="mono" style="font-size:0.8rem;color:var(--ink-muted);">暂无留言</div>'
            }
          </div>
        </div>

        <div class="form-panel">
          <h3>网友投稿 / 纠错线索 (${ASTATE.submissions.length})</h3>
          <p class="form-panel-sub">来自首页底部「价格行情纠错 / 申请收录」表单的提交记录。</p>
          <div class="comment-feed">
            ${
              ASTATE.submissions.length
                ? ASTATE.submissions
                    .map(
                      (s) => `
                  <div class="comment-card">
                    <div class="comment-head">
                      <div class="comment-meta">
                        <span class="comment-author">${esc(s.name)}</span>
                        <span class="comment-tag">${esc(s.category)}</span>
                        ${s.price ? `<span class="mono" style="font-size:0.74rem;color:var(--accent-primary);">${esc(s.price)}</span>` : ''}
                      </div>
                      <button type="button" class="mini-btn is-danger" data-del-sub="${s.id}">归档删除</button>
                    </div>
                    <p class="comment-body">${esc(s.note || '（无补充说明）')}</p>
                    ${s.url ? `<a class="mono" style="font-size:0.72rem;color:var(--accent-primary);" href="${esc(s.url)}" target="_blank">${esc(s.url)} ↗</a>` : ''}
                  </div>`
                    )
                    .join('')
                : '<div class="mono" style="font-size:0.8rem;color:var(--ink-muted);">暂无新投稿</div>'
            }
          </div>
        </div>
      </div>`;
  }

  function renderSettingsTab() {
    const p = ASTATE.profile;
    return `
      <div class="admin-mod-grid">
        <form id="profile-settings-form" class="form-panel">
          <h3>个人主页信息设置</h3>
          <p class="form-panel-sub">修改后立即同步到首页专栏和 /articles/ 个人主页头部。</p>
          <div class="field-group">
            <label>站主昵称 / 专栏名</label>
            <input name="author_name" class="field-input" maxlength="48" required value="${esc(p.author_name)}">
          </div>
          <div class="field-group">
            <label>个人简介（一句话介绍你自己和网站定位）</label>
            <textarea name="author_bio" class="field-textarea" style="min-height:84px;" maxlength="260">${esc(p.author_bio)}</textarea>
          </div>
          <div class="field-row">
            <div class="field-group">
              <label>公众号名称</label>
              <input name="wechat_name" class="field-input" maxlength="60" value="${esc(p.wechat_name)}" placeholder="如：我的AI笔记">
            </div>
            <div class="field-group">
              <label>X / Twitter 账号</label>
              <input name="x_handle" class="field-input" maxlength="48" value="${esc(p.x_handle)}" placeholder="@yourhandle">
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">保存个人主页信息</button>
          <div id="profile-status" class="form-status" aria-live="polite"></div>
        </form>

        <form id="password-settings-form" class="form-panel">
          <h3>修改后台管理密码</h3>
          <p class="form-panel-sub">建议首次登录后修改为你自己好记的强密码（至少 6 位）。</p>
          <div class="field-group">
            <label>当前密码</label>
            <input name="current_password" type="password" class="field-input" required autocomplete="current-password">
          </div>
          <div class="field-group">
            <label>新密码（至少 6 位）</label>
            <input name="new_password" type="password" class="field-input" required minlength="6" maxlength="80" autocomplete="new-password">
          </div>
          <div class="field-group">
            <label>确认新密码</label>
            <input name="confirm_password" type="password" class="field-input" required minlength="6" maxlength="80" autocomplete="new-password">
          </div>
          <button type="submit" class="btn btn-secondary" style="width:100%;">更新管理密码</button>
          <div id="password-status" class="form-status" aria-live="polite"></div>
        </form>
      </div>`;
  }

  function render() {
    if (!ASTATE.authed) {
      rootEl.innerHTML = renderLogin();
      return;
    }

    let body = '';
    if (ASTATE.tab === 'articles') body = renderArticlesTab();
    else if (ASTATE.tab === 'editor') body = renderEditorTab();
    else if (ASTATE.tab === 'community') body = renderCommunityTab();
    else if (ASTATE.tab === 'settings') body = renderSettingsTab();

    rootEl.innerHTML = `
      <div class="admin-head-bar">
        <div>
          <span class="eyebrow" style="margin-bottom:0.25rem;">AGENTPCB PERSONAL CMS</span>
          <h1 style="margin:0;font-family:var(--font-display);font-size:1.45rem;">${esc(ASTATE.profile.author_name || '个人后台')}</h1>
        </div>
        <div class="admin-head-actions">
          <a class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.8rem;" href="/articles/" target="_blank">查看文章页 ↗</a>
          <button type="button" class="btn btn-secondary" style="padding:0.42rem 0.85rem;font-size:0.8rem;" id="admin-logout-btn">退出登录</button>
        </div>
      </div>

      <div class="admin-nav-tabs">
        <button type="button" class="wl-tab${ASTATE.tab === 'articles' || ASTATE.tab === 'editor' ? ' is-active' : ''}" data-tab="articles">文章与感悟 (${ASTATE.articles.length})</button>
        <button type="button" class="wl-tab${ASTATE.tab === 'community' ? ' is-active' : ''}" data-tab="community">留言与投稿 (${ASTATE.comments.length + ASTATE.submissions.length})</button>
        <button type="button" class="wl-tab${ASTATE.tab === 'settings' ? ' is-active' : ''}" data-tab="settings">个人主页与安全</button>
      </div>

      ${body}
    `;
  }

  /* ---------- Editor State Sync Helper ---------- */
  function syncEditorFormToState() {
    const form = document.getElementById('article-editor-form');
    if (!form) return;
    if (!ASTATE.editing) ASTATE.editing = { id: null };
    const q = (name) => form.querySelector(`[name="${name}"]`);
    if (q('title')) ASTATE.editing.title = q('title').value;
    if (q('category')) ASTATE.editing.category = q('category').value;
    if (q('tags')) ASTATE.editing.tags = q('tags').value;
    if (q('summary')) ASTATE.editing.summary = q('summary').value;
    if (q('source_url')) ASTATE.editing.source_url = q('source_url').value;
    if (q('cover_url')) ASTATE.editing.cover_url = q('cover_url').value;
    if (q('content')) ASTATE.editing.content = q('content').value;
    if (q('is_pinned')) ASTATE.editing.is_pinned = q('is_pinned').checked ? 1 : 0;
  }

  function insertAtCursor(ta, snippet) {
    if (!ta) return;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    ta.value = ta.value.slice(0, start) + snippet + ta.value.slice(end);
    ta.focus();
    const pos = start + snippet.length;
    ta.setSelectionRange(pos, pos);
    syncEditorFormToState();
  }

  /* ---------- Events ---------- */
  rootEl.addEventListener('click', async (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      ASTATE.tab = tabBtn.dataset.tab;
      ASTATE.previewMode = false;
      render();
      return;
    }

    const afBtn = e.target.closest('[data-af]');
    if (afBtn) {
      ASTATE.filter = afBtn.dataset.af;
      render();
      return;
    }

    if (e.target.closest('[data-new-article]')) {
      ASTATE.editing = { id: null, title: '', slug: '', summary: '', content: '', category: 'note', tags: '', cover_url: '', source_url: '', status: 'published', is_pinned: 0 };
      ASTATE.previewMode = false;
      ASTATE.tab = 'editor';
      render();
      return;
    }

    const editBtn = e.target.closest('[data-edit-art]');
    if (editBtn) {
      const found = ASTATE.articles.find((x) => String(x.id) === editBtn.dataset.editArt);
      if (found) {
        ASTATE.editing = { ...found };
        ASTATE.previewMode = false;
        ASTATE.tab = 'editor';
        render();
      }
      return;
    }

    const delArtBtn = e.target.closest('[data-del-art]');
    if (delArtBtn) {
      if (!window.confirm('确定删除这篇文章吗？删除后无法恢复。')) return;
      const r = await api(`/api/admin/articles/${delArtBtn.dataset.delArt}`, { method: 'DELETE' });
      if (r.ok) await loadAllData();
      return;
    }

    const delCommBtn = e.target.closest('[data-del-comment]');
    if (delCommBtn) {
      if (!window.confirm('确定删除这条留言吗？')) return;
      const r = await api(`/api/admin/comments/${delCommBtn.dataset.delComment}`, { method: 'DELETE' });
      if (r.ok) await loadAllData();
      return;
    }

    const delSubBtn = e.target.closest('[data-del-sub]');
    if (delSubBtn) {
      const r = await api(`/api/admin/submissions/${delSubBtn.dataset.delSub}`, { method: 'DELETE' });
      if (r.ok) await loadAllData();
      return;
    }

    const prevBtn = e.target.closest('[data-preview]');
    if (prevBtn) {
      syncEditorFormToState();
      ASTATE.previewMode = prevBtn.dataset.preview === '1';
      render();
      return;
    }

    const mdBtn = e.target.closest('[data-md]');
    if (mdBtn) {
      const ta = document.getElementById('ed-content');
      const map = {
        h2: '\n## 小节标题\n',
        bold: '**重点文字**',
        quote: '\n> 核心观点引用\n',
        list: '\n- 要点一\n- 要点二\n',
        code: '\n```\n代码或命令\n```\n',
      };
      insertAtCursor(ta, map[mdBtn.dataset.md] || '');
      return;
    }

    if (e.target.closest('#toggle-wechat-paste')) {
      const box = document.getElementById('wechat-paste-box');
      if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
      return;
    }

    const saveBtn = e.target.closest('[data-save-status]');
    if (saveBtn) {
      syncEditorFormToState();
      const statusEl = document.getElementById('editor-status');
      const a = ASTATE.editing || {};
      const payload = {
        title: (a.title || '').trim(),
        summary: (a.summary || '').trim(),
        content: (a.content || '').trim(),
        category: a.category || 'note',
        tags: (a.tags || '').trim(),
        cover_url: (a.cover_url || '').trim(),
        source_url: (a.source_url || '').trim(),
        is_pinned: Boolean(a.is_pinned),
        status: saveBtn.dataset.saveStatus,
      };
      if (payload.title.length < 2 || payload.content.length < 5) {
        statusEl.textContent = '请填写标题（至少 2 字）和正文（至少 5 字）。';
        statusEl.className = 'form-status is-err';
        return;
      }
      statusEl.textContent = '正在保存...';
      statusEl.className = 'form-status';
      const isEdit = Boolean(a.id);
      const r = await api(isEdit ? `/api/admin/articles/${a.id}` : '/api/admin/articles', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
      if (!r.ok) {
        statusEl.textContent = r.data.error || '保存失败';
        statusEl.className = 'form-status is-err';
        return;
      }
      ASTATE.editing = r.data.article;
      statusEl.innerHTML = payload.status === 'published'
        ? `已发布！<a href="/articles/?slug=${encodeURIComponent(r.data.article.slug)}" target="_blank" style="text-decoration:underline;margin-left:0.4rem;">立即查看文章 ↗</a>`
        : '草稿已保存 ✓';
      statusEl.className = 'form-status is-ok';
      // Refresh list in background
      const arts = await api('/api/admin/articles');
      if (arts.ok) ASTATE.articles = arts.data.articles || [];
      return;
    }

    if (e.target.closest('#admin-logout-btn')) {
      await api('/api/admin/logout', { method: 'POST' });
      ASTATE.authed = false;
      render();
    }
  });

  rootEl.addEventListener('change', async (e) => {
    if (e.target.id === 'ed-cover-file') {
      const file = e.target.files?.[0];
      const statusEl = document.getElementById('editor-status');
      const url = await uploadImageFile(file, statusEl);
      if (url) {
        const input = document.getElementById('ed-cover');
        if (input) input.value = url;
        syncEditorFormToState();
      }
      e.target.value = '';
    }
    if (e.target.id === 'ed-inline-file') {
      const file = e.target.files?.[0];
      const statusEl = document.getElementById('editor-status');
      const url = await uploadImageFile(file, statusEl);
      if (url) {
        insertAtCursor(document.getElementById('ed-content'), `\n\n![配图](${url})\n\n`);
      }
      e.target.value = '';
    }
  });

  rootEl.addEventListener('paste', (e) => {
    if (e.target.id !== 'wechat-paste-area') return;
    e.preventDefault();
    const html = e.clipboardData?.getData('text/html');
    const text = e.clipboardData?.getData('text/plain') || '';
    const md = html ? htmlToMarkdown(html) : text;
    if (md) {
      const ta = document.getElementById('ed-content');
      if (ta) {
        const prefix = ta.value.trim() ? '\n\n' : '';
        ta.value = ta.value + prefix + md;
        syncEditorFormToState();
      }
      const box = document.getElementById('wechat-paste-box');
      if (box) box.style.display = 'none';
      const statusEl = document.getElementById('editor-status');
      if (statusEl) {
        statusEl.textContent = '已将粘贴内容自动转换为 Markdown 并填入正文 ✓';
        statusEl.className = 'form-status is-ok';
      }
    }
  });

  rootEl.addEventListener('submit', async (e) => {
    if (e.target.id === 'admin-login-form') {
      e.preventDefault();
      const statusEl = document.getElementById('admin-login-status');
      const pw = e.target.querySelector('[name="password"]').value;
      statusEl.textContent = '验证中...';
      statusEl.className = 'form-status';
      const r = await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: pw }) });
      if (!r.ok) {
        statusEl.textContent = r.data.error || '密码错误';
        statusEl.className = 'form-status is-err';
        return;
      }
      await loadAllData();
      return;
    }

    if (e.target.id === 'profile-settings-form') {
      e.preventDefault();
      const statusEl = document.getElementById('profile-status');
      const fd = new FormData(e.target);
      const r = await api('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({
          author_name: fd.get('author_name'),
          author_bio: fd.get('author_bio'),
          wechat_name: fd.get('wechat_name'),
          x_handle: fd.get('x_handle'),
        }),
      });
      if (!r.ok) {
        statusEl.textContent = r.data.error || '保存失败';
        statusEl.className = 'form-status is-err';
        return;
      }
      ASTATE.profile = r.data.profile;
      statusEl.textContent = '个人主页信息已更新并实时生效 ✓';
      statusEl.className = 'form-status is-ok';
      return;
    }

    if (e.target.id === 'password-settings-form') {
      e.preventDefault();
      const statusEl = document.getElementById('password-status');
      const fd = new FormData(e.target);
      const np = String(fd.get('new_password') || '');
      const cp = String(fd.get('confirm_password') || '');
      if (np !== cp) {
        statusEl.textContent = '两次输入的新密码不一致';
        statusEl.className = 'form-status is-err';
        return;
      }
      const r = await api('/api/admin/password', {
        method: 'PUT',
        body: JSON.stringify({ current_password: fd.get('current_password'), new_password: np }),
      });
      if (!r.ok) {
        statusEl.textContent = r.data.error || '修改失败';
        statusEl.className = 'form-status is-err';
        return;
      }
      e.target.reset();
      statusEl.textContent = '管理密码已更新 ✓';
      statusEl.className = 'form-status is-ok';
    }
  });

  /* ---------- Boot ---------- */
  loadAllData();
})();
