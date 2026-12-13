import {
  group,
  box,
  cylinder,
  ring,
  pi,
  print,
  paint,
  batch,
  tube,
  sphere,
  star,
  mesh,
} from './forms.js';
import { TorusGeometry, PlaneGeometry, MeshBasicMaterial, DoubleSide } from 'three';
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
  return (t) => {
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
  const crt = group(world, 0, -0.64, 0);
  box(crt, '#5b40bf', 0, 0, -0.226, 3.71, 2.45, 1.76, 0.33);
  box(crt, '#a197ff', 0, 0, 0.485, 3.79, 2.53, 0.761, 0.246);
  box(crt, ink, -0.26, 0.04, 0.857, 2.898, 2.11, 0.113, 0.134);
  box(crt, '#302b52', -0.26, 0.04, 0.926, 2.779, 2.004, 0.092, 0.119);
  const texture = paint(820, 567, (c) => {
    c.fillStyle = '#181837';
    c.fillRect(0, 0, 820, 567);
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.arc(60 + j * 37, 58, 11, 0, 2 * pi);
      c.fillStyle = [melon, gold, mint][j];
      c.fill();
    }
    c.font = '25px monospace';
    c.fillStyle = '#b3a7eb';
    c.fillText('~/angelo/connect', 457, 66);
    c.fillStyle = '#434367';
    c.fillRect(0, 97, 820, 3);
    c.font = 'bold 50px monospace';
    const lines = [
      'function connect() {',
      '  const who = "you";',
      '  return "Hello, " + who;',
      '}',
      '> connect()',
      '  Hello, you',
    ];
    lines.forEach((text, i) => {
      c.fillStyle = ['#d3a8ff', '#ffdfa3', '#ffead9', '#d3a8ff', '#b9acf5', '#79f8b7'][i];
      c.fillText(text, 43, 170 + i * 68);
    });
    c.fillStyle = mint;
    c.fillRect(421, 475, 24, 43);
    for (let i = 0; i < 567; i += 6) {
      c.fillStyle = '#00000025';
      c.fillRect(0, i, 820, 2);
    }
  });
  print(crt, texture, -0.26, 0.04, 0.975, 2.653, 1.867);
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
  batch(crt);
  batch(world);
  return (t) => {
    crt.rotation.x = 0.099 + 0.041 * Math.sin(t);
  };
}

function score(world) {
  const keys = group(world, 0, -1.23, 0);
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
  return (t, phase, playing, ms) => {
    const clock = playing ? ms * 0.005 : t * 1.35;
    const sounding = new Set();
    if (playing)
      for (const [pitch, start, end] of intervals) {
        if (ms >= start && ms < end) sounding.add(Math.round(((pitch - 30) * 28) / 53) - 14);
      }
    for (const { key, i, material } of movement) {
      const down = sounding.has(i);
      material.emissiveIntensity = down ? 0.87 : 0;
      const a = phase * 3 + 0.189 * i + clock * 0.29;
      const y = 0.429 * Math.sin(a) + 0.006 * i * i;
      key.position.set(
        i * 0.227,
        y + 0.048 * Math.sin(i + clock * 3) - (down ? 0.114 : 0),
        1.28 * Math.cos(a) - 0.79,
      );
      key.rotation.set(0.39, 0.62 * Math.sin(a), 0.29 * Math.cos(a) + i * 0.032);
    }
    notes.forEach((note, i) =>
      note.rotation.set(0.08, Math.sin(t + i) * 0.679, 0.21 + 0.271 * Math.sin(clock + i)),
    );
  };
}

function pitch(world, redraw) {
  const holder = group(world, -0.926, -0.69, 0.78);
  const ball = football(holder, 0, 0, 1.02);
  ball.position.y = 0;
  batch(ball);
  // Remove the flat ground contact shadow from the airborne ball.
  for (const child of [...holder.children]) if (child !== ball) child.removeFromParent();
  const shield = group(world, -1.53, 1.32, -0.62);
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
  return (t, phase, _playing, _ms, mobile) => {
    holder.position.set(
      -1.013 - Math.sin(phase * 3.4) * 0.63,
      -0.816 + 0.078 * Math.sin(t * 1.44) + phase * 0.59,
      1.04 + phase * 3.01,
    );
    if (phase < 0) {
      const kick = Math.max(0, 1 - Math.abs((phase + 0.455) * 2.22));
      const f = kick * kick * (3 - 2 * kick);
      holder.position.set(-1.013 * (1 - f), -0.816 * (1 - f), 1.04 + f * (mobile ? 7.2 : 6));
      holder.scale.setScalar(1 + f * (mobile ? 1.65 : 1.38));
      shield.visible = phase > -0.24;
    } else {
      holder.scale.setScalar(1);
      shield.visible = true;
    }
    ball.rotation.set(0.42 + t * 0.153, phase * 7 + t * 0.372, 0.21 - phase * 3.2);
    shield.rotation.y = Math.cos(0.89 * t) * 0.49;
    shield.rotation.z = -0.23;
  };
}

function notebook(world) {
  const book = group(world, 0, -1.04, 0);
  book.rotation.x = -1.045;
  for (const s of [-1, 1]) {
    const side = group(book, 0, 0, 0, -s * 0.192);
    box(side, melon, s * 1.02, 0, -0.15, 2.062, 2.52, 0.115, 0.053);
    box(side, ivory, s * 1.01, 0, -0.01, 1.99, 2.391, 0.194, 0.048);
    const sheet = paint(512, 632, (c) => {
      c.fillStyle = '#fff8e2';
      c.fillRect(0, 0, 512, 632);
      c.fillStyle = ink;
      c.font = 'bold 52px Georgia, serif';
      c.fillText(s === -1 ? 'Chess Has' : 'Debugging', 39, 89);
      c.fillText(s === -1 ? 'a Serious Problem' : 'is fun, until it isn’t', 39, 146, 438);
      if (s === -1) {
        c.font = '260px serif';
        c.fillText('♞', 143, 421);
      }
      for (let j = s === 1 ? 0 : 10; j < 15; j++)
        c.fillRect(42, 192 + j * 25, (j + 1) % 4 === 0 ? 297 : 427, 6);
    });
    print(side, sheet, s * 1.017, 0, 0.09, 1.969, 2.368);
  }
  const sheets = [];
  for (let j = 0; j < 7; j++) {
    const paper = paint(360, 450, (c) => {
      c.fillStyle = ivory;
      c.fillRect(0, 0, 360, 450);
      c.fillStyle = '#aca1ad';
      for (let i = 0; i < 14; i++) c.fillRect(30, i * 25 + 67, i % 5 ? 300 : 140, 6);
      c.fillStyle = melon;
      c.fillRect(26, 24, 91, 22);
    });
    const geo = new PlaneGeometry(0.78, 1.012, 12, 16);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++)
      pos.setZ(k, 0.128 * Math.sin(5 * pos.getY(k)) + 0.06 * pos.getX(k));
    sheets.push(mesh(world, geo, new MeshBasicMaterial({ map: paper, side: DoubleSide })));
  }
  batch(book);
  return (t, p) => {
    sheets.forEach((page, i) => {
      const a = (i * 2 * pi) / 7 + t * 0.203 + p * 2;
      page.position.set(2.244 * Math.cos(a), 1.735 * Math.sin(a), Math.sin(3 * a) * 0.915 - 0.654);
      page.rotation.set(0.55 * Math.cos(a), a * 3, 0.41 * Math.sin(a) + 0.27);
    });
  };
}

export const worlds = [cosmos, computer, score, pitch, notebook];
