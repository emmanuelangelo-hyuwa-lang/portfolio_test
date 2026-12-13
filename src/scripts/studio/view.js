import {
  Scene,
  Vector3,
  Vector2,
  OrthographicCamera,
  PCFSoftShadowMap,
  Raycaster,
  WebGLRenderer,
  MathUtils,
} from 'three';
import { image } from './objects.js';
import { buildRoom } from './room.js';

export async function mount(stage, gl) {
  const canvas = gl.canvas;
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const camera = new OrthographicCamera(-4.27, 4.27, 3.94, -3.94, 0.1, 40);
  const scene = new Scene();
  const root = document.documentElement;
  const night = () => root.dataset.theme === 'dark';
  const skies = [];
  const skyline = (dark) =>
    (skies[+dark] ??= image('/assets/studio/' + (dark ? 'night' : 'day') + '.webp'));
  const [city, score, crest] = await Promise.all([
    skyline(night()),
    image('/assets/music/score-360.webp'),
    image('/assets/projects/club-crest.svg'),
  ]);
  const { targets, illuminate, play } = buildRoom(scene, { city, score, crest });
  const controls = Object.fromEntries(
    [...stage.querySelectorAll('[data-pin]')].map((el) => [el.dataset.pin, el]),
  );
  const anchors = {
    work: new Vector3(-2.0, 1.93, 0.04),
    writing: new Vector3(-2.21, 3.27, -0.11),
    piano: new Vector3(0.99, 1.38, -1.72),
    club: new Vector3(1.73, 0.59, 1.48),
  };
  controls.lamp = document.querySelector('[data-theme-toggle]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let autoTurn = false;
  let yaw = 43,
    pitch = 28,
    goal = yaw,
    tilt = pitch,
    raf;
  function draw() {
    const phi = MathUtils.degToRad(yaw),
      theta = MathUtils.degToRad(pitch);
    // At a steep pitch the vertical projection of the floor diagonal grows.
    const halfHeight =
      2.23 * Math.cos(theta) + 2.81 * (Math.sin(phi) + Math.cos(phi)) * Math.sin(theta);
    camera.zoom = Math.min(1, 3.83 / halfHeight);
    camera.updateProjectionMatrix();
    camera.position.set(
      13 * Math.sin(phi) * Math.cos(theta),
      1.8 + 13 * Math.sin(theta),
      13 * Math.cos(phi) * Math.cos(theta),
    );
    camera.lookAt(0, 1.8, 0);
    renderer.render(scene, camera);
    for (const [id, v] of Object.entries(anchors)) {
      const { x, y } = v.clone().project(camera);
      controls[id].style.left = (1 + x) * 50 + '%';
      controls[id].style.top = (1 - y) * 50 + '%';
    }
  }
  const resize = () => {
    const width = Math.min(
      1584,
      Math.round(stage.clientWidth * MathUtils.clamp(devicePixelRatio, 1.5, 2)),
    );
    if (width > 0) {
      if (canvas.width !== width) renderer.setSize(width, Math.round((width * 7.88) / 8.54), false);
      draw();
    }
  };
  const updateTheme = async () => {
    const dark = night(),
      sky = await skyline(dark);
    if (night() !== dark) return;
    illuminate(dark, sky);
    resize();
  };
  await updateTheme();
  function fallback() {
    stage.classList.remove('rendered');
    stage.nextElementSibling.hidden = true;
    for (const pin of Object.values(controls)) {
      pin.style.removeProperty('left');
      pin.style.removeProperty('top');
    }
  }
  new MutationObserver(() => updateTheme().catch(fallback)).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  new ResizeObserver(resize).observe(stage);
  canvas.addEventListener('webglcontextlost', fallback);
  canvas.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    resize();
    stage.classList.add('rendered');
    stage.nextElementSibling.hidden = false;
  });
  function move() {
    const close = reduced.matches || Math.abs(goal - yaw) + Math.abs(tilt - pitch) < 0.08;
    yaw = close ? goal : MathUtils.lerp(yaw, goal, 0.14);
    pitch = close ? tilt : MathUtils.lerp(pitch, tilt, 0.14);
    draw();
    raf = close ? 0 : requestAnimationFrame(move);
  }
  function turn(x, y) {
    goal = MathUtils.clamp(x, 13, 77);
    tilt = MathUtils.clamp(y, 16, 39);
    if (!raf) raf = requestAnimationFrame(move);
  }
  const ray = new Raycaster();
  function pick(e) {
    const bounds = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new Vector2(
        ((e.clientX - bounds.left) * 2) / bounds.width - 1,
        1 - ((e.clientY - bounds.top) * 2) / bounds.height,
      ),
      camera,
    );
    let obj = ray.intersectObjects(scene.children, true)[0]?.object;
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
  stage.classList.add('rendered');
  return {
    hover(e) {
      mark(e ? pick(e) : null);
    },
    tap(e) {
      pick(e)?.click();
    },
    drag(dx, dy) {
      autoTurn = false;
      turn(goal - dx * 130, tilt + dy * 65);
    },
    rotate(delta) {
      autoTurn = false;
      if (delta) turn(goal + delta * 16, tilt);
      else turn(43, 28);
    },
    keys(active) {
      play(active);
      renderer.render(scene, camera);
    },
    listen(playing) {
      if (reduced.matches) return;
      if (playing && goal === 43 && tilt === 28) {
        autoTurn = true;
        turn(19, 31);
      } else if (!playing && autoTurn) {
        autoTurn = false;
        turn(43, 28);
      }
    },
  };
}
