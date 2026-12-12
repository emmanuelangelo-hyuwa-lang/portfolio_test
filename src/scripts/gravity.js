const plate = document.querySelector('#gravity-plate');
const canvas = document.querySelector('#gravity');
const ctx = canvas.getContext('2d');
if (ctx) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.querySelector('#pause-gravity');
  let paused = reduced.matches,
    visible = true,
    raf = 0,
    previous = 0;
  let width = 0,
    height = 0,
    pointer = null;
  const dots = [];
  function seed() {
    const a = Math.random() * Math.PI * 2,
      r = (0.15 + Math.random() * 0.44) * Math.min(width, height);
    return {
      x: width / 2 + Math.cos(a) * r,
      y: height / 2 + Math.sin(a) * r,
      vx: -Math.sin(a) * 0.8,
      vy: Math.cos(a) * 0.8,
      size: 0.6 + Math.random(),
    };
  }
  function fit() {
    width = plate.clientWidth;
    height = plate.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    dots.splice(0, dots.length, ...Array.from({ length: width < 400 ? 68 : 110 }, seed));
    paint(0, 0);
  }
  function paint(t, step) {
    ctx.clearRect(0, 0, width, height);
    const ax = pointer?.x ?? width * (0.5 + 0.065 * Math.sin(t / 5000));
    const ay = pointer?.y ?? height * (0.5 + 0.045 * Math.cos(t / 4300));
    ctx.fillStyle = getComputedStyle(plate).getPropertyValue('--particle');
    // Equal and opposite impulses keep the mutual pull of each particle pair balanced.
    if (step > 0) {
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const softened = dx * dx + dy * dy + 400;
          const impulse = (0.9 * step) / (softened * Math.sqrt(softened));
          a.vx += dx * impulse;
          a.vy += dy * impulse;
          b.vx -= dx * impulse;
          b.vy -= dy * impulse;
        }
      }
    }
    for (const p of dots) {
      const dx = ax - p.x,
        dy = ay - p.y,
        d = dx * dx + dy * dy;
      const acc = 650 / (d + 4000) / Math.max(1, Math.sqrt(d));
      p.vx += dx * acc * step;
      p.vy += dy * acc * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      if (p.x < 0 || p.y < 0 || p.x > width || p.y > height) Object.assign(p, seed());
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  function frame(t) {
    paint(t, Math.min(2, previous ? (t - previous) / 16.67 : 0));
    previous = t;
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(raf);
    previous = 0;
    if (!paused && visible && !document.hidden) raf = requestAnimationFrame(frame);
    document.querySelector('.ticker').classList.toggle('scrolling', !paused);
    control.textContent = paused ? 'Play ▷' : 'Pause Ⅱ';
    control.setAttribute(
      'aria-label',
      paused ? 'Play gravity and scrolling tools' : 'Pause gravity and scrolling tools',
    );
  }
  // The field sits behind the page content, so listen on its container.
  const area = plate.parentElement;
  area.addEventListener('pointermove', (e) => {
    const r = plate.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  area.addEventListener('pointerleave', () => {
    pointer = null;
  });
  // Opening the name menu kicks every particle outward, then gravity pulls them back.
  plate.addEventListener('burst', () => {
    if (paused) return;
    for (const p of dots) {
      const dx = p.x - width / 2,
        dy = p.y - height / 2,
        d = Math.hypot(dx, dy) || 1;
      p.vx += (dx / d) * 2.4;
      p.vy += (dy / d) * 2.4;
    }
  });
  control.hidden = false;
  control.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(() => {
    if (paused) paint(0, 0);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new ResizeObserver(fit).observe(plate);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(plate);
  fit();
  sync();
}
