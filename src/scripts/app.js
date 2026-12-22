(() => {
  'use strict';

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

  const currentTheme = root.getAttribute('data-theme') || 'light';
  applyTheme(currentTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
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

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeDrawer();
      }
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

  /* ---------- Interactive Control Loop (Home) ---------- */
  const loopButtons = document.querySelectorAll('[data-loop-step]');
  const loopInput = document.getElementById('loop-detail-input');
  const loopAction = document.getElementById('loop-detail-action');
  const loopOutput = document.getElementById('loop-detail-output');

  if (loopButtons.length && loopInput && loopAction && loopOutput) {
    const activateStep = (btn) => {
      loopButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      loopInput.textContent = btn.dataset.input || '';
      loopAction.textContent = btn.dataset.action || '';
      loopOutput.textContent = btn.dataset.output || '';
    };

    loopButtons.forEach((btn) => {
      btn.addEventListener('click', () => activateStep(btn));
    });
  }

  /* ---------- Interactive ESP32-S3 Rule & KiCad Workbench (Home) ---------- */
  const wbRoot = document.getElementById('kicad-workbench');
  if (wbRoot) {
    const dataEl = document.getElementById('workbench-data');
    let rules = [];
    try {
      rules = JSON.parse(dataEl ? dataEl.textContent : '[]');
    } catch (_) {
      rules = [];
    }

    const tabs = wbRoot.querySelectorAll('[data-wb-tab]');
    const yamlEl = document.getElementById('wb-yaml-code');
    const ruleFileEl = document.getElementById('wb-rule-file');
    const findingsEl = document.getElementById('wb-findings');
    const specEl = document.getElementById('wb-status-spec');
    const checkEl = document.getElementById('wb-status-check');
    const evEl = document.getElementById('wb-status-evidence');

    function escapeHtml(str) {
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    function highlightYaml(yaml) {
      return yaml
        .split('\n')
        .map((line) => {
          const commentIdx = line.indexOf('#');
          if (commentIdx === 0) {
            return `<span class="tok-c">${escapeHtml(line)}</span>`;
          }
          const m = line.match(/^(\s*)([a-zA-Z0-9_-]+)(:)(.*)$/);
          if (m) {
            const [, indent, key, colon, rest] = m;
            const trimmed = rest.trim();
            let valHtml = escapeHtml(rest);
            if (trimmed.startsWith('[')) {
              valHtml = rest.replace(/([a-zA-Z0-9_.-]+)/g, '<span class="tok-s">$1</span>');
            } else if (trimmed.length > 0) {
              valHtml = ` <span class="tok-v">${escapeHtml(trimmed)}</span>`;
            }
            return `${indent}<span class="tok-k">${escapeHtml(key)}</span>${colon}${valHtml}`;
          }
          return escapeHtml(line);
        })
        .join('\n');
    }

    function renderRule(index) {
      const rule = rules[index];
      if (!rule) return;

      tabs.forEach((tab, idx) => {
        const active = idx === index;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      if (ruleFileEl) ruleFileEl.textContent = rule.file;
      if (yamlEl) yamlEl.innerHTML = highlightYaml(rule.yaml);
      if (findingsEl) {
        findingsEl.innerHTML = rule.findings
          .map(
            (f) => `
          <div class="wb-finding-row">
            <div class="wb-finding-meta">
              <span class="wb-net">${escapeHtml(f.target)}</span>
              <span class="wb-severity">${escapeHtml(f.kind)}</span>
            </div>
            <p class="wb-finding-text">${escapeHtml(f.message)}</p>
          </div>`
          )
          .join('');
      }
      if (specEl) specEl.textContent = rule.status.spec;
      if (checkEl) checkEl.textContent = rule.status.check;
      if (evEl) evEl.textContent = rule.status.evidence;
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => renderRule(idx));
    });

    if (rules.length) {
      renderRule(0);
    }
  }

  /* ---------- Code Block Copy Buttons ---------- */
  document.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const block = btn.closest('.code-block');
      const code = block ? block.querySelector('pre code') : null;
      if (!code) return;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(code.textContent || '');
        btn.textContent = btn.dataset.copiedLabel || 'Copied';
      } catch (_) {
        btn.textContent = 'Copy failed';
      }
      setTimeout(() => {
        btn.textContent = original;
      }, 1500);
    });
  });

  /* ---------- On-Page TOC Scroll Spy ---------- */
  const tocLinks = Array.from(document.querySelectorAll('.toc-list a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const headings = tocLinks
      .map((a) => document.getElementById((a.getAttribute('href') || '').slice(1)))
      .filter(Boolean);

    const setActive = (id) => {
      tocLinks.forEach((a) => {
        a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: '-84px 0px -65% 0px', threshold: 0 }
    );

    headings.forEach((h) => observer.observe(h));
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
})();
