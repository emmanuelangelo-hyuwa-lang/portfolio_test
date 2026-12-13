import { timeline } from './typing.js';
import { setupRace } from './race.js';

const root = document.documentElement;
const track = document.querySelector('.journey');
const reel = track.querySelector('.reel');
const studio = document.querySelector('#studio');
const canvas = reel.querySelector('canvas');
const actor = reel.querySelector('.actor-target');
const status = reel.querySelector('[data-scene-update]');
function announce(message) {
  status.textContent = message;
}
const pause = reel.querySelector('[data-pause-tour]');
const counter = reel.querySelector('.frame-index b');
const controls = [...reel.querySelectorAll('.orbit-foot nav button')];
const lines = [...reel.querySelectorAll('.line-up')];
const stripes = reel.querySelector('.ribbons');
const field = reel.querySelector('.sparkle-field');
const standin = reel.querySelector('.stand-in');
const invitations = [
  ['Say hi!', 'Wave to Angelo'],
  null,
  ['Do a flip!', 'Flip on the piano'],
  ['Shoot!', 'Kick the ball and switch kits'],
  ['Turn page', 'Turn the page'],
];
const backdrops = [...reel.querySelectorAll('.landscape')];
const title = reel.querySelector('.act-0 h2');
const bars = [...reel.querySelectorAll('.staff b')];
const started = [-10, -10, -10, -10, -10];
const turn = [0, 0, 0, 0, 0];
const header = reel.querySelector('.orbit-header');
const footer = reel.querySelector('.orbit-foot');
const audio = document.querySelector('#melody');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motionControl = document.querySelector('#pause-gravity');
const frames = ['hello', 'software', 'music', 'club', 'writing'];
const pace = timeline(reel.querySelector('.pace'), request);
const photo = reel.querySelector('.match-print');
const enlarged = reel.querySelector('.match-view');
const race = document.querySelector('#sprint');
photo.addEventListener('click', () => enlarged.showModal());
enlarged.addEventListener('click', (e) => {
  if (e.target === enlarged) enlarged.close();
});
enlarged.addEventListener('close', request);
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
  model,
  loading,
  shown = false;
function request() {
  if (!frame && !document.hidden && distance) frame = requestAnimationFrame(update);
}
// Build the next set between frames, before it is needed by a scroll.
function prepareNext(n) {
  if (!model || paused || n >= 4 || !('requestIdleCallback' in window)) return;
  window.requestIdleCallback(() => {
    if (n === active && shown && !paused) model?.prepare(n + 1);
  });
}
function changeChapter(n) {
  if (n === active) return;
  active = n;
  prepareNext(n);
  announce('');
  controls.forEach((btn, j) => {
    if (j === n) btn.setAttribute('aria-current', 'step');
    else btn.removeAttribute('aria-current');
  });
  counter.textContent = '0' + (n + 1);
  if (n === 5) return;
  reel.dataset.frame = n;
  if (invitations[n]) {
    actor.querySelector('i').textContent = n === 4 && turn[4] % 2 ? 'Turn back' : invitations[n][0];
    actor.setAttribute('aria-label', invitations[n][1]);
  }
  // Keep only the active fallback in the network queue.
  if (!model) {
    const path = '/assets/orbit/' + frames[n];
    standin.style.setProperty('--poster', 'url(' + path + '.webp)');
    standin.style.setProperty('--phone', 'url(' + path + '-phone.webp)');
  }
}
function paint({ p, i, u, arc, mobile }) {
  const n = Math.round(p);
  changeChapter(n);
  const marks = [9, -21, 0, 20, -18.5, 0];
  const shift = mobile ? 0 : marks[i] + (marks[i + 1] - marks[i]) * u;
  const settled = 1 - smooth((Math.abs(n - p) - 0.142) / 0.211);
  pace.display(n === 1 ? settled : 0);
  photo.inert = n !== 3 || settled < 0.55;
  photo.style.opacity = n === 3 ? settled : 0;
  photo.style.scale = String(0.62 + 0.38 * settled);
  actor.inert = n === 5 || n === 1 || settled < 0.55;
  actor.style.opacity = settled;
  actor.style.visibility = actor.inert ? 'hidden' : 'visible';
  backdrops.forEach((layer, j) => {
    const delta = p - j - 1;
    const strength = 1 - smooth((Math.abs(delta) - 0.12) / 0.371);
    layer.style.opacity = strength;
    layer.style.transform = 'scale(' + (1 + 0.43 * (1 - strength)) + ')';
  });
  reel.classList.toggle('close-up', p > 2.437 && p < 2.678);
  stripes.style.opacity = 0.69 * (1 - smooth((p - 0.05) / 0.45)) + 0.28 * arc;
  field.style.opacity =
    1 - 0.86 * Math.max(0, 1 - Math.abs(1 - p), 1 - Math.abs(3 - p), 1 - Math.abs(4 - p));
  title.style.letterSpacing = -0.073 - 0.114 * (1 - settled) + 'em';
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
  const reveal = smooth((p - 4.45) / 0.55);
  if (reveal > 0) {
    // The original studio starts to show behind the last sweep of the orbit.
    studio.style.translate = '0 ' + Math.min(0, window.scrollY - distance) + 'px';
    reel.style.clipPath =
      'circle(' +
      Math.hypot(width, height) * 0.51 * (1 - reveal) +
      'px at ' +
      (mobile ? 50 : 50 + 18 * reveal) +
      '% ' +
      (mobile ? 50 + 13 * reveal : 50) +
      '%)';
  } else {
    studio.style.removeProperty('translate');
    reel.style.removeProperty('clip-path');
  }
  header.style.opacity = footer.style.opacity = 1 - smooth((p - 4.45) / 0.18);
  controls.forEach((btn, j) => btn.style.setProperty('--amount', clamp(p - j + 1)));
  lines.forEach((el, j) => {
    const delta = p - j;
    const fade = j === 2 || (j === 3 && delta < 0) ? 0.163 : 0.282;
    const opacity = 1 - smooth((Math.abs(delta) - 0.18) / fade);
    el.inert = opacity < 0.15;
    if (el.inert) return;
    const d = Math.sign(delta) * (1 - opacity);
    el.style.opacity = opacity;
    const angle = [-7, 4, 0, -11, 7][j] * d;
    const slide = [-12, 42, 0, -25, 18][j] * d;
    const rise = [-46, -3, -18, 8, 44][j] * d;
    el.style.transform =
      'translate(' +
      slide +
      '%,' +
      (-50 + rise) +
      '%) rotate(' +
      angle +
      'deg) scale(' +
      (1 - d * 0.19) +
      ')';
  });
  standin.style.opacity = (1 - smooth((p - 4.26) / 0.42)) * (1 - 0.83 * arc);
  standin.style.transform =
    'translate(-50%,-50%) scale(' +
    (1 - 0.367 * arc) +
    ') rotate(' +
    (i % 2 ? -9 : 9) * arc +
    'deg)';
}
let landing,
  lastPosition = -1,
  pageProgress = 0;
function update(now) {
  frame = 0;
  if (!distance || document.hidden || enlarged.open || race.open) return;
  if (
    shown &&
    position === goal &&
    lastPosition >= 0 &&
    !paused &&
    now - previous < 31 &&
    started[active] + 1.8 < elapsed
  ) {
    request();
    return;
  }
  const dt = Math.min((now - previous) / 1000, 0.064);
  previous = now;
  if (!paused) elapsed += dt;
  const snap =
    paused || Math.abs(goal - position) < 0.001 || (goal === 5 && window.scrollY > distance + 8);
  position = snap ? goal : position + (goal - position) * (1 - Math.exp(-dt * 25));
  if (position >= 5) {
    reel.hidden = !landing;
    studio.style.removeProperty('translate');
    shown = false;
    lastPosition = -1;
    return;
  }
  landing?.cancel();
  reel.hidden = false;
  shown = true;
  const p = paused ? Math.min(4, Math.round(position)) : position;
  const i = Math.floor(p),
    u = smooth((p - i - 0.09) / 0.82),
    arc = Math.sin(Math.PI * u);
  const t = elapsed;
  // Keep the position on reversal, even if the user taps mid-turn.
  if (!paused) pageProgress = clamp(pageProgress + (turn[4] % 2 ? dt : -dt) / 0.78);
  const action = started.map((start) => t - start);
  if (action[3] >= 1.16 && reel.classList.contains('shooting')) reel.classList.remove('shooting');
  const wave = clamp(1 - action[0] / 1.8);
  mx += (x - mx) * 0.091;
  my += (y - my) * 0.091;
  const state = {
    p,
    i,
    u,
    arc,
    t,
    dt: paused ? 0 : dt,
    pace: pace.tick(dt, paused),
    mx,
    my,
    wave,
    action,
    pageProgress,
    turn,
    announce,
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
  if (Math.abs(p - 2) < 0.5) {
    const clock = state.playing ? state.ms * 0.006 : t * 1.21;
    bars.forEach(
      (bar, j) =>
        (bar.style.scale =
          '1 ' +
          (0.24 + 0.48 * Math.sin(j * 0.65 + clock) ** 2 + 0.28 * Math.cos(0.39 * j - clock) ** 2)),
    );
    if (active === 2) {
      const h = state.mobile ? 28.9 : 21.5;
      actor.style.setProperty('--surf', h * Math.sin(t * 0.379 - 0.94) + 'vw');
    }
  }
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
    if (active >= 0) prepareNext(active);
    lastPosition = -1;

    actor.hidden = paused;
    request();
  } catch (error) {
    console.warn('Showing illustrated chapters', error);
  }
}
canvas.addEventListener('webglcontextlost', () => {
  model = null;
  active = -1;
  lastPosition = -1;
  request();
  actor.hidden = true;
  reel.classList.remove('rolling');
});
canvas.addEventListener('webglcontextrestored', mount);
// Let the browser handle momentum, scrollbar position and touch scrolling.
// Only finish a partly crossed scene after the gesture has gone quiet.
let gestureStart,
  settleTimer,
  touching = false;
function cancelSettle() {
  clearTimeout(settleTimer);
  gestureStart = undefined;
}
function gesture() {
  if (race.open || !distance || paused || window.scrollY > distance + innerHeight) return;
  // A passive wheel listener can see the new scrollY before "scroll" fires.
  // The last requested position still holds the origin of that wheel tick.
  gestureStart ??= goal;
  queueSettle();
}
function queueSettle() {
  if (gestureStart === undefined) return;
  clearTimeout(settleTimer);
  if (touching) return;
  settleTimer = setTimeout(() => {
    const from = gestureStart;
    cancelSettle();
    if (paused || !distance || window.scrollY >= distance || document.hidden) return;
    const at = (window.scrollY * 5) / distance;
    const nearest = Math.round(at);
    const delta = at - from;
    const fraction = Math.abs(at - nearest);
    // Accumulate small wheel ticks inside the readable part of a chapter.
    if (Math.abs(delta) < 0.002) return;
    if (nearest === 5 && from < 4.79) {
      jump(5);
      return;
    }
    if (fraction < 0.13) return;
    const next = delta > 0 ? Math.ceil(at) : Math.floor(at);
    const departing = Math.round(from) === nearest && Math.abs(from - nearest) < fraction;
    if (departing && fraction < 0.186) return;
    jump(departing ? next : nearest);
  }, 165);
}
window.addEventListener(
  'wheel',
  (e) => {
    if (!e.ctrlKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) gesture();
  },
  { passive: true },
);
window.addEventListener(
  'touchstart',
  () => {
    touching = true;
    gesture();
  },
  { passive: true },
);
function release() {
  touching = false;
  queueSettle();
}
window.addEventListener('touchend', release, { passive: true });
window.addEventListener('touchcancel', release, { passive: true });
window.addEventListener('pointerdown', cancelSettle, { passive: true });

function read() {
  if (!distance || race.open) return;
  queueSettle();
  goal = window.scrollY >= distance - 12 ? 5 : clamp((window.scrollY / distance) * 5, 0, 5);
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
  // A mobile address bar can resize mid-swipe without changing the track.
  if (width !== innerWidth || distance !== track.offsetHeight) cancelSettle();
  if (shown && distance && track.offsetHeight && distance !== track.offsetHeight) {
    window.scrollTo({ top: Math.round((track.offsetHeight * goal) / 5), behavior: 'instant' });
  }
  distance = track.offsetHeight;
  width = innerWidth;
  height = innerHeight;
  lastPosition = -1;
  if (!distance) {
    shown = false;
    studio.style.removeProperty('translate');
    return;
  }
  if (!race.open) model?.resize(width, height);
  read();
}
function jump(n) {
  cancelSettle();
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
  cancelSettle();
  position = goal = 5;
  window.scrollTo({ top: distance, behavior: 'instant' });
  studio.querySelector('a').focus({ preventScroll: true });
  // Reuse the final circular reveal without scrolling through every chapter.
  // Leave the studio controls live underneath, even during the handoff.
  if (
    !paused &&
    e.currentTarget === track.querySelector('.skip-tour') &&
    reel.animate &&
    !landing
  ) {
    const center = width > height ? '68% 50%' : '50% 63%';
    reel.inert = true;
    landing = reel.animate(
      [
        { clipPath: 'circle(110% at ' + center + ')' },
        { clipPath: 'circle(0% at ' + center + ')' },
      ],
      { duration: 460, easing: 'cubic-bezier(.5,.02,.19,1)', fill: 'forwards' },
    );
    function complete() {
      const effect = landing;
      landing = null;
      reel.inert = false;
      reel.hidden = goal === 5;
      effect.oncancel = null;
      effect.cancel();
    }
    landing.onfinish = landing.oncancel = complete;
  }
  request();
}
track.querySelector('.skip-tour').addEventListener('click', skip);
document.querySelector('a.skip').addEventListener('click', (e) => {
  if (shown) skip(e);
});
studio.addEventListener('focusin', (event) => {
  // Tab can enter the studio before the reveal. Mouse focus, on the other
  // hand, arrives between pointerdown and pointerup. Never move its target.
  if (shown && window.scrollY < distance && event.target.matches(':focus-visible')) {
    window.scrollTo({ top: distance, behavior: 'instant' });
  }
});
pause.addEventListener('click', () => motionControl.click());
new MutationObserver(() => {
  paused = studio.classList.contains('still');
  pause.classList.toggle('paused', paused);
  reel.classList.toggle('paused', paused);
  pause.title = paused ? 'Play motion' : 'Pause motion';
  pause.setAttribute('aria-label', pause.title);
  reel.querySelector('[data-replay]').disabled = paused;
  if (paused) {
    cancelSettle();
    pageProgress = turn[4] % 2;
    started.fill(-10);
    reel.classList.remove('shooting');
  }
  actor.hidden = paused || !model;
  request();
}).observe(studio, { attributes: true, attributeFilter: ['class'] });
function interact() {
  if (active < 0 || active >= 5 || paused) return;
  if (elapsed - started[active] < [0.42, 0.72, 1.18, 1.16, 0][active]) return;
  if (active === 3) {
    reel.classList.add('shooting');
  }
  started[active] = elapsed;
  turn[active]++;
  if (active === 4) actor.querySelector('i').textContent = turn[4] % 2 ? 'Turn back' : 'Turn page';
  announce(
    [
      'Angelo waves back.',
      '',
      'Angelo flips over the keys.',
      turn[3] % 2
        ? 'A shot in the green jersey. Now wearing the yellow number 7 bib.'
        : 'Back in the green Nigeria jersey.',
      turn[4] % 2 ? "Debugging is fun, until it isn't." : 'Chess Has a Serious Problem.',
    ][active],
  );
  request();
}
actor.addEventListener('click', interact);
reel.addEventListener('click', async (event) => {
  // On a touchscreen a tap can arrive while the Three.js chunk is loading.
  if (event.target.closest('button,a') || !loading || paused || active !== 0) return;
  if (
    event.clientY < height * 0.33 ||
    event.clientY > height * 0.86 ||
    Math.abs(event.clientX / width - (width <= height ? 0.5 : 0.59)) > 0.185
  )
    return;
  await loading;
  if (model && active === 0) interact();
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
  if (!shown || !distance || enlarged.open || race.open) return;
  cancelSettle();
  if (e.key === 'Escape') {
    skip(e);
    return;
  }
  if (e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.target.matches('input[type=range]')) return;
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key)) {
    e.preventDefault();
    jump(active + (e.key.endsWith('Down') ? 1 : -1));
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    jump(active + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
// Leave the initial paint to the poster. Prepare the interactive model before
// the first scroll, even on devices with no hover event.
window.addEventListener(
  'load',
  () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 1200 });
    else setTimeout(load, 480);
  },
  { once: true },
);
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
setupRace({
  canvas,
  getModel: () => model,
  still: () => paused || reduced.matches,
  prepare() {
    cancelSettle();
    pace.pause();
    if (distance) {
      position = goal = 1;
      window.scrollTo({ top: Math.round(distance / 5), behavior: 'instant' });
      load();
    }
  },
  restore() {
    if (distance) {
      position = goal = 1;
      window.scrollTo({ top: Math.round(track.offsetHeight / 5), behavior: 'instant' });
    }
    fit();
  },
});
