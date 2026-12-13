import {
  Scene,
  Vector3,
  Vector2,
  PerspectiveCamera,
  PCFSoftShadowMap,
  Raycaster,
  WebGLRenderer,
  MathUtils,
} from 'three';
import { image } from './objects.js';
import { buildRoom } from './room.js';
import { score as readScore } from './score.mjs';
import { resident } from './resident.js';
import { sparks } from './sparks.js';
import { airship } from './airship.js';

const { clamp, lerp, degToRad } = MathUtils;
// Aim, bearing, elevation, distance, and minimum vertical and horizontal framing.
// The same physical camera can frame the whole ship or a single book.
const shots = {
  desk: [-1.531, 1.808, -3.92, 4, 8, 2.08, 2.03, 2.05],
  piano: [1.563, 1.589, -3.59, 4, 14, 3.1, 2.48, 3.27],
  books: [-2.804, 3.31, -1.53, 86, 1, 1.48, 1.38, 1.48],
  club: [-3.01, 2.86, 1.133, 80, 4, 2.28, 2.93, 2.45],
  room: [0, 1.298, -2.63, 0, 19, 8.73, 9.03, 10.7],
};
// Leave a paint opportunity between the heavy mesh builds on slower phones.
const breathe = () =>
  globalThis.scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve, 0));

export async function mount(stage, gl, begin, cancelWalk) {
  const canvas = gl.canvas;
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const camera = new PerspectiveCamera(16, 1, 0.037, 62);
  const scene = new Scene();
  const root = document.documentElement;
  const cover = stage.closest('.cover');
  const night = () => root.dataset.theme === 'dark';
  const skies = [];
  const skyline = (dark) =>
    (skies[+dark] ??= image('/assets/studio/' + (dark ? 'night' : 'day') + '.webp'));
  const [city, score, crest, club, cup, player] = await Promise.all([
    skyline(night()),
    image('/assets/music/score-360.webp'),
    image('/assets/projects/club-crest.svg'),
    image('/assets/club-720.webp'),
    image('/assets/projects/cup-720.webp'),
    image('/assets/projects/number-seven-480.webp'),
  ]);
  const {
    targets,
    illuminate,
    cutaway,
    play,
    screen,
    volumes,
    chair,
    ball,
    keyboard,
    bench: stool,
  } = buildRoom(scene, {
    city,
    score,
    crest,
    club,
    cup,
    player,
  });
  await breathe();
  const audio = document.querySelector('#melody');
  const sheet = readScore(JSON.parse(audio?.dataset.notes ?? '[]'));
  const animate = resident(scene, chair, stool, ball, screen, keyboard, sheet);
  let manual = false,
    approaching = false,
    listening = false;
  const notes = sparks(keyboard);
  const desktop = screen.material.map;
  await breathe();
  const plane = airship(scene);
  plane.animate(0);
  const controls = Object.fromEntries(
    [...stage.querySelectorAll('[data-pin]')].map((el) => [el.dataset.pin, el]),
  );
  const anchors = {
    work: new Vector3(-1.6, 1.808, -3.92),
    writing: new Vector3(-2.804, 3.31, -1.53),
    piano: new Vector3(1.56, 1.49, -3.51),
    club: new Vector3(-3.01, 3.25, 1.133),
  };
  controls.lamp = document.querySelector('[data-theme-toggle]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || cover.classList.contains('still');
  let autoFollow = false,
    goal = 33,
    tilt = 33,
    station,
    flight,
    raf,
    visible = true,
    last = 0,
    elapsed = 0,
    lost = false;
  const followButton = cover.querySelector('[data-zoom]');
  let following = false,
    magnification = 0;
  function follow(enable = !following) {
    following = enable;
    autoFollow = false;
    stage.classList.toggle('following', enable);
    followButton.setAttribute('aria-pressed', String(enable));
    followButton.querySelector('span').textContent = enable ? 'Wide' : 'Follow';
    followButton.title = enable ? 'Show the whole studio' : 'Follow Angelo';
    lastProjected = null;
    wake();
  }
  const outside = () => [0, 1.52, 0, goal, tilt, 44, 14.03, 15.32];
  // Shift the lens inside the full canvas. This keeps the entire airframe visible
  // as it crosses the original boundaries of its place on the homepage.
  let offset = 0,
    framing;
  let view = outside(),
    lastProjected;
  let keyView = 0;
  function resetContents() {
    current = null;
    screen.material.map = desktop;
    volumes.forEach((v) => {
      v.position.z = 0.064;
    });
  }
  function draw() {
    if (lost) return;
    const ms = audio && !audio.paused && !still() ? audio.currentTime * 1000 : -1;
    if (sheet.advance(ms) && !manual) {
      play(sheet.active);
      if (station === 'piano' || !station) {
        notes.strike(sheet.active);
        notes.update(performance.now());
      }
    }
    const cue = approaching
      ? audio.ended || !audio.currentTime
        ? -55
        : audio.currentTime * 1000
      : undefined;
    const {
      position: focus,
      seated,
      ready: seatedFrame,
    } = animate(elapsed, view[5], ms, station === 'piano', cue);

    const [x, y, z, yaw, pitch, distance, height, width] = view;
    // Ease the camera in the same space as the desk and rug. Rotation still
    // works while following. The flight dialog always owns its own framing.
    const k = station ? 0 : MathUtils.smoothstep(magnification, 0, 1);
    const bench = k * seated;
    // Look down the aisle, then arc over the pianist’s shoulder as he sits.
    const aisle = MathUtils.smoothstep(focus.z, -2.3, -0.32) * k;
    stool.visible = distance > 4;
    const portrait = MathUtils.smoothstep(1 - camera.aspect, 0, 0.62) * keyView;
    const cx = lerp(x, focus.x + 0.064, k) + 0.026 * bench,
      cy = lerp(y, focus.y + 0.226, k) + 0.077 * bench + portrait * 0.26,
      cz = lerp(z, focus.z + 0.081, k) - 0.548 * bench - portrait * 0.16;
    const phi = degToRad(lerp(yaw, 8 + yaw * 0.13, k) + 44 * bench - 12 * aisle),
      theta = degToRad(lerp(pitch, 25, k) + 18 * bench + keyView * 34 - portrait * 11);
    const eyeDistance = distance * (1 - 0.47 * portrait);
    camera.near = Math.max(0.037, eyeDistance * 0.05);
    camera.fov =
      (Math.atan(Math.max(height, width / camera.aspect) / (2 * eyeDistance)) * 360) / Math.PI;
    if (offset) {
      const { w, h, scale, dx, dy } = framing;
      camera.zoom = lerp(1, scale, offset);
      camera.setViewOffset(w, h, -dx * offset, -dy * offset, w, h);
    } else {
      camera.zoom = 1 + 2.58 * k + 0.45 * bench - 0.34 * aisle + 0.012 * portrait;
      if (portrait) {
        // Keep the keyboard just above the controls on tall phones.
        const { width: w, height: h } = canvas;
        camera.setViewOffset(w, h, 0, -h * 0.154 * portrait, w, h);
      } else camera.clearViewOffset();
    }
    camera.position.set(
      cx + eyeDistance * Math.sin(phi) * Math.cos(theta),
      cy + eyeDistance * Math.sin(theta),
      cz + eyeDistance * Math.cos(phi) * Math.cos(theta),
    );
    camera.lookAt(cx, cy, cz);
    cutaway(camera.position);
    renderer.render(scene, camera);
    if (approaching && !flight && seatedFrame && (station !== 'piano' || keyView === 1)) {
      // Commit the seated frame before the audio clock and key events start.
      begin();
    }
    if (!station && !k && view !== lastProjected) {
      lastProjected = view;
      for (const [id, v] of Object.entries(anchors)) {
        const { x, y } = v.clone().project(camera);
        controls[id].style.left = (1 + x) * 50 + '%';
        controls[id].style.top = (1 - y) * 50 + '%';
      }
    }
  }
  let ready = false;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement;
    if (!w || !h || lost) return;
    const scale = Math.min(1920 / w, 1620 / h, clamp(devicePixelRatio, station ? 1 : 1.5, 2));
    camera.aspect = w / h;
    if (station) {
      const bounds = stage.getBoundingClientRect();
      framing = {
        w,
        h,
        scale: Math.max(bounds.width / w, bounds.height / h),
        dx: bounds.left + (bounds.width - w) / 2,
        dy: bounds.top + (bounds.height - h) / 2,
      };
    }
    const width = Math.round(w * scale),
      height = Math.round(h * scale);
    if (canvas.width === width && canvas.height === height && !station && ready && lastProjected)
      return;
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false);
    lastProjected = null;
    if (ready) draw();
  };
  function wake() {
    if (
      !raf &&
      !lost &&
      !document.hidden &&
      ((visible && magnification !== Number(following)) ||
        ((station === 'room' || (station === 'piano' && (keyView > 0 || listening))) && !still()) ||
        flight ||
        (notes.active && (station || visible)) ||
        (!station && visible && !still()))
    )
      raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    if (lost || document.hidden) return;
    let landed = false;
    const overhead = station === 'piano' && listening && !still();
    // Cap idle rendering, but let camera transitions draw every step, including
    // the final frame after playback stops.
    if (
      !flight &&
      now - last < 32 &&
      magnification === Number(following) &&
      keyView === Number(overhead) &&
      !still()
    ) {
      wake();
      return;
    }
    keyView = still()
      ? 0
      : clamp(keyView + ((overhead ? 1 : -1) * Math.min(64, now - last)) / 440, 0, 1);
    if (magnification !== Number(following)) {
      const delta = still() ? 1 : Math.min(64, now - last) / 670;
      magnification = clamp(magnification + (following ? delta : -delta), 0, 1);
    }
    if (flight) {
      const { from, to, start, duration, initialOffset, departing } = flight;
      const t = still() ? 1 : clamp((now - start) / duration, 0, 1);
      const f = t * t * (3 - 2 * t);
      const u = clamp(departing ? (t - 0.35) / 0.65 : t / 0.65, 0, 1);
      offset = lerp(initialOffset, departing ? 1 : 0, u * u * (3 - 2 * u));
      // Interpolate lens size and distance logarithmically to keep the zoom even.
      view = from.map((v, i) => (i < 5 ? lerp(v, to[i], f) : v * (to[i] / v) ** f));
      if (t === 1) {
        landed = departing;
        view = to;
        flight = null;
      }
    }
    if ((!station || station === 'room' || station === 'piano' || flight) && !still()) {
      elapsed += Math.min(now - last, 80) / 1000;
      plane.animate(elapsed);
    }
    if (notes.active) notes.update(still() ? Infinity : now);
    last = now;
    draw();
    if (landed) dialog.close();
    wake();
  }
  function fly(to, duration, departing = false) {
    flight = {
      from: view,
      to,
      start: performance.now(),
      duration,
      initialOffset: offset,
      departing,
    };
    wake();
  }
  function turn(x, y) {
    goal = clamp(x, -55, 67);
    tilt = clamp(y, 16, 56);
    if (!station) fly(outside(), 340);
  }
  const updateTheme = async () => {
    const dark = night(),
      sky = await skyline(dark);
    if (night() !== dark) return;
    illuminate(dark, sky);
    plane.lights(dark);
    if (ready) draw();
  };
  resize();
  await updateTheme();
  await breathe();
  ready = true;
  draw();
  const dialog = cover.querySelector('#flight');
  const panorama = dialog.querySelector('.panorama');
  const enter = cover.querySelector('[data-enter]');
  function fallback() {
    lost = true;
    begin();
    dialog.close();
    follow(false);
    stage.classList.remove('rendered');
    stage.nextElementSibling.hidden = true;
    enter.hidden = true;
    cover.querySelector('[data-work]').hidden = false;
    for (const pin of Object.values(controls)) {
      pin.style.removeProperty('left');
      pin.style.removeProperty('top');
    }
  }
  new MutationObserver(() => updateTheme().catch(fallback)).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  new MutationObserver(wake).observe(cover, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(stage);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  observer.observe(panorama);
  canvas.addEventListener('webglcontextlost', fallback);
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    cover.querySelector('[data-work]').hidden = true;
    renderer.shadowMap.needsUpdate = true;
    lastProjected = null;
    resize();
    stage.classList.add('rendered');
    stage.nextElementSibling.hidden = enter.hidden = false;
    wake();
  });
  const ray = new Raycaster();
  function aim(e) {
    const bounds = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new Vector2(
        ((e.clientX - bounds.left) * 2) / bounds.width - 1,
        1 - ((e.clientY - bounds.top) * 2) / bounds.height,
      ),
      camera,
    );
  }
  const clickable = Object.values(targets).flat();
  function pick(e) {
    if (following) return;
    aim(e);
    let obj = ray.intersectObjects(clickable, true)[0]?.object;
    while (obj) {
      for (const [key, meshes] of Object.entries(targets))
        if (meshes.includes(obj)) return controls[key];
      obj = obj.parent;
    }
  }
  let hover;
  function mark(pin) {
    if (hover === pin) return;
    hover?.classList.remove('pointed');
    pin?.classList.add('pointed');
    hover = pin;
    canvas.style.cursor = pin ? 'pointer' : 'grab';
  }
  const slides = new Map();
  let current;
  stage.classList.add('rendered');
  wake();
  return {
    follow,
    get atPiano() {
      return listening;
    },
    visit(name) {
      if (name !== 'piano' && name !== 'room') cancelWalk();
      follow(false);
      magnification = 0;
      const first = !station;
      mark(null);
      station = name;
      if (name === 'room') resetContents();
      if (name !== 'piano') keyView = 0;
      if (first) {
        offset = 1;
        panorama.append(canvas);
        resize();
      }
      fly(shots[name], first ? 1450 : 970);
    },
    slide(source) {
      current = source;
      if (!slides.has(source)) slides.set(source, image(source));
      slides
        .get(source)
        .then((texture) => {
          if (!station || current !== source) return;
          screen.material.map = texture;
          draw();
        })
        .catch(() => {
          slides.delete(source);
          if (current === source) {
            screen.material.map = desktop;
            draw();
          }
        });
    },
    select(index) {
      volumes.forEach((v, i) => {
        v.position.z = i === index ? 0.154 : 0.064;
      });
      draw();
    },
    depart() {
      fly(outside(), 920, true);
    },
    leave() {
      station = flight = null;
      keyView = 0;
      offset = 0;
      canvas.style.removeProperty('cursor');
      stage.insertBefore(canvas, controls.work);
      resetContents();
      view = outside();
      lastProjected = null;
      resize();
      wake();
    },
    itemAt(e) {
      if (!station || flight) return;
      aim(e);
      if (station === 'piano') {
        const hit = ray.intersectObject(keyboard)[0];
        if (hit) return { note: hit.instanceId + 24 };
      } else if (station === 'books') {
        const index = volumes.findIndex((book) => ray.intersectObject(book, true).length);
        if (index >= 0) return { index };
      } else if (station === 'room') {
        return;
      } else if (
        station === 'desk'
          ? ray.intersectObject(screen).length
          : ray.intersectObjects(targets.club, true).length
      ) {
        return { index: 0 };
      }
    },
    hover(e) {
      mark(e ? pick(e) : null);
    },
    tap(e) {
      pick(e)?.click();
    },
    drag(dx, dy) {
      turn(goal - dx * 130, tilt + dy * 65);
    },
    rotate(delta) {
      if (delta) turn(goal + delta * 16, tilt);
      else {
        follow(false);
        turn(33, 33);
      }
    },
    keys(active) {
      if (active.size) cancelWalk();
      manual = active.size > 0;
      play(active);
      if (station === 'piano' && !still()) {
        notes.strike(active);
        notes.update(performance.now());
        wake();
      }
      if (!lost && (station || visible)) draw();
    },
    listen(playing, pending) {
      approaching = pending && !lost;
      if (pending && lost) return begin();
      playing ||= approaching;
      if (playing) manual = false;
      // The user can return to Wide or keep Follow enabled independently.
      if (playing && !still() && !station && !following && !listening) {
        follow(true);
        autoFollow = true;
      } else if ((!playing || still()) && autoFollow) follow(false);
      listening = playing;
      if ((!playing || still()) && (visible || station)) draw();
      wake();
    },
  };
}
