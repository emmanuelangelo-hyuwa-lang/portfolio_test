import { notebook } from './notebook.js';
import { arcade } from './arcade.js';
import { group, box, cylinder, ring, pi, print, batch, tube, sphere, star, mesh } from './forms.js';
import { TorusGeometry, MathUtils } from 'three';
import { football, image } from '../studio/objects.js';

const ink = '#191735',
  green = '#17695d',
  gold = '#ff9828',
  melon = '#fe5239',
  ivory = '#fff5df',
  mint = '#73edaf';

function cosmos(world) {
  const planet = group(world, 1.85, -1.42, 0.68);
  sphere(planet, '#ff7426', 0, 0, 0, 0.37);
  ring(planet, ivory, 0, 0, 0, 0.628, 0.046).rotation.x = pi / 2;
  ring(planet, gold, 0, 0, 0, 0.701, 0.015).rotation.x = pi / 2;
  const orbit = group(world, 0, -0.32, 0);
  for (const s of [-1, 1]) {
    mesh(orbit, new TorusGeometry(2.64 + s * 0.039, 0.015, 8, 144), ivory).rotation.x = pi / 2;
  }
  sphere(orbit, gold, -2.665, 0, 0, 0.156);
  const sunshine = group(world, -2.17, 1.69, -0.282);
  star(sunshine, gold, 0, 0, 0, 0.449, 5, 0.54);
  star(sunshine, ivory, 0.27, -0.541, 0.06, 0.116);
  star(world, ivory, 2.18, 1.49, 0.32, 0.24);
  star(world, melon, -2.12, -1.35, 0.15, 0.224);
  sphere(world, '#ac69ff', 1.41, 1.98, 0.03, 0.136);
  sphere(world, ivory, -2.34, 0.37, 0.13, 0.084);
  batch(planet);
  batch(orbit);
  batch(sunshine);
  batch(world);
  return ({ t }) => {
    planet.rotation.set(0.32 + 0.18 * Math.sin(t), 0, 0.51);
    orbit.rotation.set(
      0.23 + 0.08 * Math.cos(0.68 * t),
      0,
      0.39 + 0.087 * Math.cos(0.72 * t),
      'ZXY',
    );
    sunshine.rotation.set(0.13, t * 0.66, 0.22);
  };
}

function computer(world) {
  const crt = group(world, 0, 0.316, 0);
  box(crt, '#5b40bf', 0, 0, -0.226, 3.71, 2.45, 1.76, 0.33);
  box(crt, '#a197ff', 0, 0, 0.485, 3.79, 2.53, 0.761, 0.246);
  box(crt, ink, -0.26, 0.04, 0.857, 2.898, 2.11, 0.113, 0.134);
  box(crt, '#302b52', -0.26, 0.04, 0.926, 2.779, 2.004, 0.092, 0.119);
  const { tex, draw } = arcade();
  print(crt, tex, -0.26, 0.04, 0.975, 2.653, 1.867);
  for (let j = 0; j < 2; j++) {
    const dial = group(crt, 1.454, 0.68 - j * 0.524, 0.89);
    cylinder(dial, j ? ivory : gold, 0, 0, 0, 0.199, 0.172).rotation.x = pi / 2;
    box(dial, ink, 0, 0, 0.101, 0.042, 0.243, 0.032, 0.011).rotation.z = j ? 0.56 : -1;
  }
  for (let j = 0; j < 5; j++)
    box(crt, ink, 1.454, -0.374 - j * 0.105, 0.878, 0.421, 0.049, 0.039, 0.016);
  box(crt, ink, 0, -1.301, -0.014, 2.88, 0.155, 1.35, 0.049);
  const board = group(crt, 0, -1.264, 1.683);
  board.rotation.x = 0.239;
  box(board, ivory, 0, 0, 0, 3.43, 0.153, 0.982, 0.071);
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 4; j++) {
      if (j === 3 && i > 2 && i < 10) continue;
      box(
        board,
        i === 0 ? melon : i === 12 ? gold : '#ceb8ff',
        (i - 6) * 0.246,
        0.107,
        (j - 1.5) * 0.216,
        0.216,
        0.105,
        0.192,
        0.024,
      );
    }
  box(board, ink, 0, 0.107, 0.326, 1.661, 0.105, 0.192, 0.021);
  for (let i = 0; i < 5; i++)
    box(crt, ink, 1.858, -0.38 + i * 0.146, -0.47, 0.028, 0.072, 0.684, 0.012);
  for (const s of [-1, 1]) {
    const bracket = group(world, s * 2.334, 0.56, 0.424);
    for (const n of [-1, 1])
      box(
        bracket,
        s === 1 ? melon : green,
        0,
        n * 0.155,
        0,
        0.141,
        0.549,
        0.125,
        0.052,
      ).rotation.z = s * n * 0.83;
  }
  batch(board);
  batch(crt);
  batch(world);
  return (state) => {
    draw(state);
    crt.rotation.x = (0.153 + 0.029 * Math.sin(state.t)) * state.settled;
    board.position.y = -1.264 - Math.max(0, 1 - state.action / 0.22) * 0.179;
  };
}

function score(world) {
  const keys = group(world);
  // Compress the piece's note range into the 29 travelling keys.
  const intervals = JSON.parse(document.querySelector('#melody').dataset.notes);
  const movement = [];
  for (let i = -14; i <= 14; i++) {
    const key = group(keys);
    box(key, ivory, 0, 0, 0, 0.222, 0.143, 1.012, 0.021);
    box(key, '#9473c1', 0, -0.093, 0, 0.216, 0.069, 0.989, 0.011);
    if ([0, 1, 3, 4, 5].includes((i + 14) % 7))
      box(key, ink, 0.113, 0.129, -0.216, 0.121, 0.154, 0.61, 0.026);
    batch(key);
    const material = key.children[0].material;
    material.emissive.set('#00ffc3');
    movement.push({ key, i, material });
  }
  const notes = [
    [-1.81, 1.15, 0.65, 0.72],
    [1.9, 0.94, -0.43, 1.15],
    [2.04, -1.74, 1.16, 0.54],
    [-2.25, -0.42, 1, 0.47],
    [0.81, 1.94, -1, 0.42],
  ].map(([x, y, z, k], i) => {
    const note = group(world, x, y, z);
    const tint = i % 2 ? gold : mint;
    for (const s of i % 2 ? [0, 1] : [0]) {
      sphere(note, tint, s * 0.512 - 0.2, -0.333 + s * 0.089, 0, 0.207, 0.148, 0.104).rotation.z =
        0.36;
      cylinder(note, tint, s * 0.512 - 0.052, 0.082 + s * 0.089, 0, 0.049, 0.891);
    }
    if (i % 2) box(note, tint, 0.201, 0.487, 0, 0.608, 0.181, 0.124, 0.031).rotation.z = 0.183;
    else
      tube(note, tint, 0.059, [
        [-0.053, 0.54, 0],
        [0.12, 0.421, 0],
        [0.236, 0.32, 0],
        [0.266, 0.173, 0],
      ]);
    note.scale.setScalar(k);
    batch(note);
    return note;
  });
  return ({ t, phase, playing, ms, wide, action }) => {
    const clock = playing ? ms * 0.005 : t * 1.35;
    const sounding = new Set();
    if (playing)
      for (const [pitch, start, end] of intervals) {
        if (ms >= start && ms < end) sounding.add(Math.round(((pitch - 30) * 28) / 53) - 14);
      }
    for (const { key, i, material } of movement) {
      const down = sounding.has(i);
      material.emissiveIntensity = down ? 0.87 : 0;
      const a = phase * 5 + 0.192 * i + clock * 0.23;
      const pulse = Math.max(0, 1 - Math.abs(action * 19 - Math.abs(i)) * 0.25);
      const w = Math.max(1, wide / 7.68);
      key.scale.set(w, 1.43, 1.36);
      key.position.set(
        i * 0.245 * w,
        0.284 * Math.sin(a) + 0.005 * i * i - (down ? 0.13 : 0) + pulse * 0.475,
        1.63 * Math.cos(a) - 0.67,
      );
      key.rotation.set(0.53, 0.492 * Math.sin(a), 0.18 * Math.cos(a) + i * 0.036);
    }
    notes.forEach((note, i) => {
      const a = i * 1.256 + clock * 0.099;
      note.position.set(
        Math.cos(a) * wide * 0.382,
        1.39 + 0.88 * Math.sin(a) - 0.693 * Math.sin(a) ** 6,
        Math.cos(2 * a) * 0.52,
      );
      note.rotation.set(0.08, Math.sin(t + i) * 0.679, 0.21 + 0.271 * Math.sin(clock + i));
    });
  };
}

function pitch(world, redraw) {
  const holder = group(world, -0.926, -0.69, 0.78);
  const ball = football(holder, 0, 0, 0.624);
  ball.position.y = 0;
  batch(ball);
  // Remove the flat ground contact shadow from the airborne ball.
  for (const child of [...holder.children]) if (child !== ball) child.removeFromParent();
  const shield = group(world, 1.824, 1.239, -0.42);
  cylinder(shield, ink, 0, 0, 0, 0.687, 0.131, 0.687, 48).rotation.x = pi / 2;
  ring(shield, gold, 0, 0, 0.065, 0.654, 0.039);
  image('/assets/projects/club-crest.svg')
    .then((tex) => {
      print(shield, tex, 0, 0, 0.079, 0.844, 1.006);
      redraw();
    })
    .catch(() => {});
  for (let i = 0; i < 52; i++) {
    const a = i * 2.399,
      rad = 1.85 + Math.cos(7.32 * i) * 0.97;
    const conf = box(
      world,
      [mint, gold, ivory, melon][i % 4],
      Math.cos(a) * rad,
      Math.sin(a) * rad,
      -0.97 + Math.sin(i) * 1.36,
      0.094,
      0.204,
      0.034,
    );
    conf.rotation.set(i * 4, i, i * 2.17);
  }
  batch(shield);
  batch(world);
  return ({ t, phase, kick, action, wide, mobile }) => {
    const incoming = MathUtils.smoothstep(-phase, 0.199, 0.507);
    const shot = action < 1.16 ? Math.sin((pi * action) / 1.16) ** 3 : 0;
    const zoom = Math.max(shot, incoming);
    holder.position.set(
      -1.213 + zoom * ((mobile ? 0 : -wide * 0.204) + 1.213),
      -0.983 + 0.109 * Math.sin(t * 2.94) + zoom * 1.04 + kick * 0.198,
      1.12 + zoom * 2.69,
    );
    holder.scale.setScalar(1 + zoom * (mobile ? 7.49 : 5.12));
    ball.rotation.set(
      0.42 + t * 0.153 + shot * 3.3,
      phase * 7 + t * 0.373 + shot * 1.45,
      0.26 - phase * 3.21,
    );
    shield.rotation.y = Math.cos(0.89 * t) * 0.49;
    shield.rotation.z = -0.23;
    shield.scale.setScalar(0.875 + 0.106 * kick);
  };
}

export const worlds = [cosmos, computer, score, pitch, notebook];
