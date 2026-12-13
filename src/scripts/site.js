const root = document.documentElement;
const toggle = document.querySelector('[data-theme-toggle]');
if (toggle) {
  toggle.hidden = false;
  const sync = () => {
    toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root)
      .getPropertyValue('--bg')
      .trim();
  };
  sync();
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('field-theme', root.dataset.theme);
    } catch {
      /* Private browsing */
    }
    sync();
  });
}
const alive = document.querySelector('[data-alive]');
if (alive) {
  const birth = Date.parse('2007-09-13T00:00:00+01:00');
  const update = () => {
    alive.textContent =
      'Alive for ' + Math.floor((Date.now() - birth) / 1000).toLocaleString('en-US') + ' seconds';
  };
  update();
  setInterval(() => {
    if (!document.hidden) update();
  }, 1000);
}
const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const target = Number(entry.target.textContent);
      const start = performance.now();
      function frame(time) {
        const progress = motion.matches ? 1 : Math.min(1, (time - start) / 600);
        entry.target.textContent = String(Math.round(target * progress));
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
  });
  document.querySelectorAll('[data-count]').forEach((el) => observer.observe(el));
}

const CREDIT_MIN_CHARS = 120;

const inExemptRegion = (node) => {
  const el = node && (node.nodeType === 1 ? node : node.parentElement);
  return Boolean(
    el && el.closest('pre, code, input, textarea, [contenteditable], footer, nav, .transport'),
  );
};

document.addEventListener('copy', (e) => {
  const sel = document.getSelection();
  if (!sel || sel.isCollapsed) return;

  const text = String(sel);
  // leave short copies alone: names, emails, a single line of a snippet
  if (text.trim().length < CREDIT_MIN_CHARS) return;
  // leave code and form fields alone: those get pasted somewhere it matters
  if (inExemptRegion(sel.anchorNode) || inExemptRegion(sel.focusNode)) return;
  if (!e.clipboardData) return;

  const url = document.querySelector('link[rel="canonical"]')?.href || location.href;
  const credit = `\n\nEmmanuel Angelo-Hyuwa\n${url}`;

  // keep the rich-text flavour working as well as plain text
  const wrapper = document.createElement('div');
  wrapper.appendChild(sel.getRangeAt(0).cloneContents());
  const html =
    `${wrapper.innerHTML}<p>Emmanuel Angelo-Hyuwa<br>` + `<a href="${url}">${url}</a></p>`;

  e.clipboardData.setData('text/plain', text + credit);
  e.clipboardData.setData('text/html', html);
  e.preventDefault();
});

// Warm an internal page when there is intent to open it. Never delay a click
// or prefetch external links, downloads or assets such as the résumé.
if (!navigator.connection?.saveData) {
  const warmed = new Set();
  function warm(event) {
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (
      url.origin !== location.origin ||
      url.pathname === location.pathname ||
      !/^\/(?:$|(?:projects|about|contact|experience|honours|journal)\.html$|music$|(?:projects|articles)\/[\w-]+(?:\.html)?$)/.test(
        url.pathname,
      ) ||
      warmed.has(url.pathname)
    )
      return;
    warmed.add(url.pathname);
    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.as = 'document';
    hint.href = url.href;
    document.head.append(hint);
  }
  document.addEventListener('pointerover', warm);
  document.addEventListener('focusin', warm);
}
