const root = document.documentElement;
const track = document.querySelector('.journey');
const reel = track.querySelector('.reel');
const studio = document.querySelector('#studio');
const canvas = reel.querySelector('canvas');
const actor = reel.querySelector('.actor-target');
const pause = reel.querySelector('[data-pause-tour]');
const counter = reel.querySelector('.frame-index b');
const controls = [...reel.querySelectorAll('.orbit-foot nav button')];
const lines = [...reel.querySelectorAll('.line-up')];
const stripes = reel.querySelector('.ribbons');
const field = reel.querySelector('.sparkle-field');
const standin = reel.querySelector('.stand-in');
const header = reel.querySelector('.orbit-header');
const footer = reel.querySelector('.orbit-foot');
const audio = document.querySelector('#melody');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motionControl = document.querySelector('#pause-gravity');
const frames = ['hello', 'software', 'music', 'club', 'writing'];
// Background, secondary gradient, horizon, ink, accent.
const palettes = [
  ['#201843', '#6950cb', '#ef879a', '#fff7dd', '#ffb850'],
  ['#ffca46', '#ffda69', '#ff9748', '#241a3c', '#ed5633'],
  ['#101339', '#4738a2', '#c5358d', '#fff5df', '#84ffcd'],
  ['#094535', '#027861', '#57b786', '#fff9e3', '#ffcb46'],
  ['#ffd9cc', '#ffacae', '#ff7664', '#281642', '#ad303a'],
  ['#4a9ee3', '#8bddff', '#fcdda9', '#102933', '#fff5da'],
].map((row) => row.map((hex) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16))));
const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(n, max));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
let distance = 0,
  width,
  height,
  active = -1,
  frame = 0,
  previous = 0,
  position = 0,
  goal = 0,
  elapsed = 0,
  paused = false;
let mx = 0,
  my = 0,
  x = 0,
  y = 0,
  waveStart = -10,
  model,
  loading,
  shown = false;
function request() {
  if (!frame && !document.hidden && distance) frame = requestAnimationFrame(update);
}
function changeChapter(n) {
  if (n === active) return;
  active = n;
  controls.forEach((btn, j) => {
    if (j === n) btn.setAttribute('aria-current', 'step');
    else btn.removeAttribute('aria-current');
  });
  counter.textContent = '0' + (n + 1);
  if (n === 5) return;
  standin.style.backgroundImage = 'url(/assets/orbit/' + frames[n] + '.webp)';
}
function paint({ p, i, u, arc, mobile }) {
  const n = Math.round(p);
  changeChapter(n);
  const shift = mobile ? 0 : (i % 2 ? -1 : 1) * 21.6 * (1 - 2 * u);
  const color = smooth((u - 0.285) / 0.43);
  ['--first', '--second', '--glow', '--ink', '--hot'].forEach((key, j) => {
    const blend = j === 3 ? Math.round(color) : color;
    const rgb = palettes[i][j].map((a, k) => {
      const channel = a + (palettes[i + 1][j][k] - a) * blend;
      // Pass through a saturated colour instead of a grey midpoint.
      const peak = 4 * color * (1 - color);
      const bridge = [
        [197, 75, 248],
        [255, 97, 124],
        [10, 89, 122],
        [44, 151, 182],
        [125, 135, 255],
      ][i];
      return Math.round(channel + (bridge[k] - channel) * (j < 3 ? peak * 0.8 : 0));
    });
    reel.style.setProperty(key, 'rgb(' + rgb.join(',') + ')');
  });
  reel.style.setProperty('--copy', 50 - shift * 1.25 + '%');
  reel.style.setProperty('--sun', 50 + shift + '%');
  const reveal = smooth((p - 4.57) / 0.43);
  if (reveal > 0) {
    // The original studio starts to show behind the last sweep of the orbit.
    studio.style.translate = '0 ' + Math.min(0, window.scrollY - distance) + 'px';
    reel.style.clipPath =
      'circle(' + Math.hypot(width, height) * 0.51 * (1 - reveal) + 'px at 50% 50%)';
  } else {
    studio.style.removeProperty('translate');
    reel.style.removeProperty('clip-path');
  }
  header.style.opacity = footer.style.opacity = 1 - smooth((p - 4.45) / 0.18);
  controls.forEach((btn, j) => btn.style.setProperty('--amount', clamp(p - j + 1)));
  lines.forEach((el, j) => {
    const delta = p - j;
    const opacity = 1 - smooth((Math.abs(delta) - 0.18) / 0.282);
    el.inert = opacity < 0.15;
    if (el.inert) return;
    const sign = j % 2 ? 1 : -1;
    const d = Math.sign(delta) * (1 - opacity);
    el.style.opacity = opacity;
    el.style.transform =
      'translate(' +
      sign * d * 39 +
      '%,' +
      (-50 - 22 * d) +
      '%) rotate(' +
      sign * d * 9 +
      'deg) scale(' +
      (1 - d * 0.28) +
      ')';
  });
  actor.style.left = 50 + shift + '%';
  standin.style.left = 50 + shift + '%';
  standin.style.opacity = 1 - smooth((p - 4.26) / 0.42);
  standin.style.transform =
    'translate(-50%,-50%) scale(' + (1 - 0.62 * arc) + ') rotate(' + (i + u) * 360 + 'deg)';
}
let lastPosition = -1;
function update(now) {
  frame = 0;
  if (!distance || document.hidden) return;
  if (
    shown &&
    position === goal &&
    lastPosition >= 0 &&
    !paused &&
    now - previous < 31 &&
    waveStart + 1.8 < elapsed
  ) {
    request();
    return;
  }
  const dt = Math.min((now - previous) / 1000, 0.064);
  previous = now;
  if (!paused) elapsed += dt;
  const snap = paused || Math.abs(goal - position) < 0.0008 || goal === 5 || goal === 0;
  position = snap ? goal : position + (goal - position) * (1 - Math.exp(-dt * 15));
  if (position >= 5) {
    reel.hidden = true;
    studio.style.removeProperty('translate');
    shown = false;
    lastPosition = -1;
    return;
  }
  reel.hidden = false;
  shown = true;
  const p = paused ? Math.min(4, Math.round(position)) : position;
  const i = Math.floor(p),
    u = smooth((p - i - 0.12) / 0.76),
    arc = Math.sin(Math.PI * u);
  const t = elapsed;
  const wave = clamp(1 - (t - waveStart) / 1.8);
  mx += (x - mx) * 0.091;
  my += (y - my) * 0.091;
  const state = {
    p,
    i,
    u,
    arc,
    t,
    mx,
    my,
    wave,
    mobile: width <= height,
    playing: !audio.paused,
    ms: audio.currentTime * 1000,
  };
  if (lastPosition !== p) {
    paint(state);
    lastPosition = p;
  }
  // Keep movement at rest small. Scrubbing moves the rings through a full orbit.
  const angle = 10 * Math.sin(t * 0.42) + p * 85;
  stripes.setAttribute(
    'transform',
    'translate(800 500) rotate(' +
      angle +
      ') scale(' +
      (1.13 + arc * 0.47) +
      ') translate(-800 -500)',
  );
  field.style.transform =
    'scale(' +
    (1 + arc * 0.38) +
    ') rotate(' +
    p * 39 +
    'deg) translate(' +
    -mx * 1.6 +
    '%,' +
    -my * 1.7 +
    '%)';
  if (model) {
    model.draw(state);
    if (!reel.classList.contains('rolling')) reel.classList.add('rolling');
  }
  if (!paused) request();
}
async function mount() {
  if (!('WebGL2RenderingContext' in window)) return;
  try {
    const { present } = await import('./stage.js');
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    if (!gl) return;
    model = present(canvas, gl, request);
    model.resize(width, height);
    lastPosition = -1;

    actor.hidden = paused;
    request();
  } catch (error) {
    console.warn('Showing illustrated chapters', error);
  }
}
canvas.addEventListener('webglcontextlost', () => {
  model = null;
  actor.hidden = true;
  reel.classList.remove('rolling');
});
canvas.addEventListener('webglcontextrestored', mount);
function read() {
  if (!distance) return;
  goal = window.scrollY >= distance - 18 ? 5 : clamp((window.scrollY / distance) * 5, 0, 5);
  if (goal < 5) {
    if (!shown) position = goal;
    if (goal > 0) load();
  }
  request();
}
function load() {
  if (distance && goal < 5) loading ??= mount();
}
function fit() {
  distance = track.offsetHeight;
  width = innerWidth;
  height = innerHeight;
  lastPosition = -1;
  if (!distance) {
    shown = false;
    studio.style.removeProperty('translate');
    return;
  }
  model?.resize(width, height);
  read();
}
function jump(n) {
  const stop = clamp(n, 0, 5);
  window.scrollTo({
    top: Math.round((distance * stop) / 5),
    behavior: paused ? 'instant' : 'smooth',
  });
}
track
  .querySelectorAll('[data-jump]')
  .forEach((btn) => btn.addEventListener('click', () => jump(+btn.dataset.jump)));
track.querySelector('[data-forward]').addEventListener('click', () => jump(active + 1));
function skip(e) {
  e.preventDefault();
  window.scrollTo({ top: distance, behavior: 'instant' });
  studio.querySelector('a').focus({ preventScroll: true });
}
track.querySelector('.skip-tour').addEventListener('click', skip);
document.querySelector('a.skip').addEventListener('click', (e) => {
  if (shown) skip(e);
});
studio.addEventListener('focusin', () => {
  if (shown && window.scrollY < distance) window.scrollTo({ top: distance, behavior: 'instant' });
});
pause.addEventListener('click', () => motionControl.click());
new MutationObserver(() => {
  paused = studio.classList.contains('still');
  pause.classList.toggle('paused', paused);
  reel.classList.toggle('paused', paused);
  pause.title = paused ? 'Play motion' : 'Pause motion';
  pause.setAttribute('aria-label', pause.title);
  actor.hidden = paused || !model;
  request();
}).observe(studio, { attributes: true, attributeFilter: ['class'] });
actor.addEventListener('click', () => {
  waveStart = elapsed;
});
reel.addEventListener('pointermove', (e) => {
  if (!paused && e.pointerType === 'mouse') {
    x = (e.clientX / width) * 2 - 1;
    y = (e.clientY / height) * 2 - 1;
  }
});
reel.addEventListener('pointerleave', () => {
  x = y = 0;
});
window.addEventListener('keydown', (e) => {
  if (!shown || !distance) return;
  if (e.key === 'Escape') {
    skip(e);
    return;
  }
  if (e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    jump(active + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
reel.addEventListener('wheel', load, { passive: true, once: true });
reel.addEventListener('focusin', load, { once: true });
reel.addEventListener('pointerdown', load, { once: true });
reel.addEventListener('pointermove', load, { once: true });
window.addEventListener('scroll', read, { passive: true });
window.addEventListener('resize', fit);
window.addEventListener('pageshow', fit);
document.addEventListener('visibilitychange', read);
reduced.addEventListener('change', () => {
  const past = window.scrollY > 0 && window.scrollY >= distance;
  const prior = window.scrollY - distance;
  root.classList.toggle('travelling', !reduced.matches && !navigator.connection?.saveData);
  fit();
  window.scrollTo({ top: past ? distance + prior : 0, behavior: 'instant' });
});
fit();
