import { keys, unit, depression } from './score.mjs';
import {
  Color,
  DirectionalLight,
  HemisphereLight,
  PointLight,
  InstancedMesh,
  BoxGeometry,
  MeshStandardMaterial,
  Matrix4,
} from 'three';
import {
  pi,
  black,
  walnut,
  brass,
  ivory,
  oak,
  group,
  box,
  paint,
  print,
  shadow,
  cylinder,
  plant,
  books,
  rod,
  sphere,
  ring,
  football,
  batch,
  light,
  terminal,
  flat,
} from './objects.js';

function room(parent, art) {
  const g = group(parent);
  // Raised wooden platform and staggered floorboards.
  box(g, walnut, 0, -0.18, 0, 5.62, 0.33, 5.62, 0.09);
  box(g, '#4b3028', 0, -0.32, 0, 5.4, 0.12, 5.4, 0.06);
  const floor = ['#dfa067', '#e7ab75', '#d19460', '#e8ae76', '#e3a06a'];
  for (let j = 0; j < 16; j++) {
    const offset = ((j * 7) % 5) * 0.44 + 1.64;
    for (let i = 0; i < 2; i++) {
      const w = i ? 5.56 - offset : offset;
      box(
        g,
        floor[(j * 3 + i) % 5],
        i ? 2.78 - w / 2 : -2.78 + w / 2,
        -0.03,
        (j - 7.5) * 0.347,
        w - 0.012,
        0.08,
        0.34,
        0.009,
      );
    }
  }
  // Back and side walls, capped with wood.
  box(g, '#fbe7be', 0, 1.96, -2.68, 5.58, 3.94, 0.2, 0.026);
  box(g, '#acc2a0', -2.68, 1.96, 0.07, 0.2, 3.94, 5.37, 0.026);
  for (const yaw of [0, pi / 2]) {
    const wall = group(g, 0, 0, 0, yaw);
    box(wall, walnut, 0.01, 3.94, -2.68, 5.61, 0.105, 0.26, 0.025);
    box(wall, walnut, 2.74, 1.97, -2.68, 0.145, 3.96, 0.26, 0.02);
    box(wall, walnut, 0.06, 0.107, -2.55, 5.32, 0.2, 0.085, 0.012);
    shadow(wall, 0, 0.01, -2.45, 5.48, 1.2, 0.48);
  }
  box(g, walnut, -2.53, 1.99, -2.54, 0.105, 3.91, 0.105);
  const window = group(g, 0.24, 2.62, -2.53);
  box(window, '#523c31', 0, 0, 0, 4.26, 2.29, 0.13, 0.025);
  const city = print(window, art.city, 0, 0, 0.07, 4.12, 2.14);
  for (const sign of [-1, 1]) {
    box(window, oak, sign * 2.1, 0, 0.085, 0.115, 2.25, 0.16, 0.015);
    box(window, oak, 0, sign * 1.105, 0.085, 4.32, 0.105, 0.16, 0.015);
  }
  box(window, '#79503a', 0, 0, 0.098, 0.066, 2.145, 0.095);
  box(window, oak, 0, -1.17, 0.12, 4.52, 0.11, 0.45, 0.023);
  for (let i = 0; i < 3; i++)
    box(window, '#cb8c51', 0, 1.055 - i * 0.068, 0.2, 4.25, 0.04, 0.135, 0.01).rotation.x = 0.27;
  rod(window, walnut, 0.009, [1.93, 1, 0.205], [1.93, 0.34, 0.205]);
  sphere(window, brass, 1.93, 0.34, 0.2, 0.035, 0.07, 0.035);
  plant(g, 1.99, 1.51, -2.31, 0.44, '#d6653b');

  // Woven rug and trim.
  const rug = group(g, 0.23, 0.026, 0.33, -0.09);
  box(rug, '#22534a', 0, 0, 0, 3.35, 0.029, 3.12, 0.012);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      box(rug, '#edbc73', s * (1.56 - 0.085 * i), 0.018, 0, 0.032, 0.005, 2.9 - 0.17 * i);
      box(rug, '#edbc73', 0, 0.018, s * (1.45 - 0.085 * i), 3.15 - 0.17 * i, 0.005, 0.032);
    }
    for (let j = -18; j <= 18; j++) box(rug, ivory, j * 0.086, 0, s * 1.612, 0.044, 0.012, 0.12);
  }
  for (let i = 0; i < 3; i++) {
    const trim = ring(rug, i === 1 ? '#daa561' : '#5e876c', 0, 0.017, 0, 0.88 - i * 0.074, 0.015);
    trim.rotation.x = pi / 2;
  }
  return city;
}

function piano(parent, score) {
  const g = group(parent, 0.41, 0, -1.98);
  shadow(g, 0, 0.045, 0.27, 4.9, 1.98, 0.84);
  const piano = '#29282e',
    trim = '#433538';
  box(g, piano, 0, 0.705, -0.12, 2.94, 1.36, 0.67, 0.045);
  box(g, trim, 0, 1.414, -0.12, 3.03, 0.09, 0.74, 0.024);
  box(g, brass, 0, 1.36, 0.222, 2.86, 0.026, 0.02);
  box(g, piano, 0, 0.81, 0.41, 2.97, 0.115, 0.58, 0.024);
  box(g, brass, 0, 0.795, 0.706, 2.91, 0.015, 0.01);
  box(g, trim, 0, 0.1, 0.12, 2.9, 0.16, 0.4, 0.025);
  for (const s of [-1, 1]) {
    const x = s * 1.41;
    box(g, piano, x, 0.47, 0.56, 0.108, 0.86, 0.16, 0.029);
    box(g, piano, x, 0.9, 0.415, 0.135, 0.18, 0.57, 0.035);
    box(g, piano, x, 0.09, 0.255, 0.16, 0.145, 0.96, 0.025);
    cylinder(g, brass, x, 0.036, 0.608, 0.069, 0.06);
  }
  for (let i = -1; i <= 1; i++) box(g, brass, i * 0.14, 0.133, 0.413, 0.07, 0.043, 0.25, 0.02);
  // Original printed score on the music rest.
  const rest = group(g, 0, 1.3, 0.324);
  rest.rotation.x = -0.22;
  box(rest, trim, 0, -0.27, 0, 0.97, 0.037, 0.16);
  for (const s of [-1, 1]) {
    const half = group(rest, s * 0.199, 0, 0, s * -0.13);
    box(half, ivory, 0, 0, 0, 0.401, 0.536, 0.018);
    print(half, score, 0, 0, 0.011, 0.397, 0.53);
  }
  batch(g);
  // All 60 keys are one instanced draw. Matrix changes depress the played keys.
  const keyboard = new InstancedMesh(new BoxGeometry(), new MeshStandardMaterial(), keys.length);
  keyboard.userData.move = true;
  g.add(keyboard);
  const matrix = new Matrix4(),
    tint = new Color();
  const glow = new PointLight('#49ffb2', 0, 0.88, 1.75);
  g.add(glow);
  const keyGlow = print(g, light, 0, 1, 0.725, 0.71, 0.55);
  keyGlow.material.color.set('#53ffcd');
  keyGlow.material.opacity = 0.4;
  keyGlow.material.depthWrite = false;
  function play(active) {
    const sounding = keys.findLast((k) => active.has(k.note));
    glow.intensity = sounding ? 0.26 : 0;
    keyGlow.visible = !!sounding;
    if (sounding) {
      glow.position.set(sounding.x, 1.05, 0.56);
      keyGlow.position.x = sounding.x;
    }
    keys.forEach(({ note, sharp, x, y, z }, i) => {
      const pressed = active.has(note);
      matrix.makeScale(sharp ? 0.046 : unit - 0.006, 0.063, sharp ? 0.263 : 0.465);
      matrix.setPosition(x, y - (pressed ? depression : 0), z);
      keyboard.setMatrixAt(i, matrix);
      keyboard.setColorAt(i, tint.set(pressed ? '#53ffba' : sharp ? '#14131c' : '#fff7e0'));
    });
    keyboard.instanceMatrix.needsUpdate = true;
    keyboard.instanceColor.needsUpdate = true;
  }
  play(new Set());

  const bench = group(g, 0, 0, 1.29);
  shadow(bench, 0, 0.045, 0, 2.4, 1.24);
  for (const x of [-0.54, 0.54])
    for (const z of [-0.18, 0.18]) box(bench, black, x, 0.31, z, 0.09, 0.54, 0.09, 0.012);
  box(bench, trim, 0, 0.57, 0, 1.25, 0.11, 0.52, 0.023);
  box(bench, '#853d2d', 0, 0.67, 0, 1.32, 0.145, 0.6, 0.07);
  for (let x = -2; x <= 2; x++) cylinder(bench, '#532d27', x * 0.235, 0.743, 0, 0.022, 0.008);
  batch(bench);
  return { object: g, play, keyboard, bench };
}

function workstation(parent, art) {
  const wall = group(parent, -2.53, 0, 0, pi / 2);
  const desk = group(wall, 0.11, 0);
  shadow(desk, 0, 0.015, 0.66, 4.5, 2.15, 0.72);
  box(desk, walnut, 0, 1.046, 0.61, 3.8, 0.135, 1.24, 0.035);
  box(desk, oak, 0, 1.102, 0.61, 3.82, 0.065, 1.25, 0.026);
  for (const x of [-1.74, 1.74])
    for (const z of [0.14, 1.07]) box(desk, walnut, x, 0.52, z, 0.134, 1.04, 0.14, 0.016);
  box(desk, '#754029', -1.35, 0.56, 0.58, 0.87, 0.95, 0.99, 0.04);
  for (let i = 0; i < 3; i++) {
    box(desk, oak, -1.35, 0.265 + i * 0.287, 1.083, 0.81, 0.253, 0.054, 0.022);
    box(desk, walnut, -1.35, 0.3 + i * 0.287, 1.115, 0.22, 0.04, 0.04, 0.01);
  }
  const computer = group(desk, -0.16, 1.146, 0.43);
  box(computer, black, 0, 0.038, 0, 0.61, 0.055, 0.37, 0.022);
  box(computer, black, 0, 0.26, 0, 0.14, 0.42, 0.09, 0.025);
  box(computer, black, 0, 0.718, 0, 1.735, 1.005, 0.115, 0.055);
  const screen = print(computer, terminal(), 0, 0.72, 0.064, 1.61, 0.891);
  box(computer, '#415151', 0.02, 0.013, 0.51, 1.71, 0.018, 0.512, 0.008);
  box(computer, '#eadfca', -0.135, 0.049, 0.52, 1.061, 0.059, 0.36, 0.018);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 12; i++) {
      box(
        computer,
        i === 0 ? '#d3613c' : '#fffae8',
        -0.604 + i * 0.085,
        0.091,
        0.397 + j * 0.081,
        0.074,
        0.038,
        0.069,
      );
    }
  sphere(computer, ivory, 0.623, 0.06, 0.52, 0.108, 0.056, 0.138);
  cylinder(desk, '#fff0cd', 1.06, 1.28, 0.927, 0.13, 0.284);
  cylinder(desk, '#402427', 1.06, 1.425, 0.925, 0.105, 0.01);
  ring(desk, '#fff0cd', 1.19, 1.29, 0.928, 0.077, 0.025);
  plant(desk, -1.45, 1.142, 0.51, 0.428, '#be5634');
  // Jointed desk lamp.
  const lamp = group(desk, 1.47, 1.14, 0.33);
  cylinder(lamp, black, 0, 0.034, 0, 0.195, 0.068);
  rod(lamp, brass, 0.027, [0, 0.035, 0], [0.13, 0.8, 0]);
  rod(lamp, black, 0.034, [0.13, 0.8, 0], [-0.33, 1.142, 0.19]);
  sphere(lamp, black, 0.13, 0.8, 0, 0.072);
  const hood = group(lamp, -0.36, 1.068, 0.222);
  hood.rotation.z = -0.49;
  cylinder(hood, '#e38d28', 0, 0, 0, 0.08, 0.28, 0.235);
  sphere(hood, flat({ color: '#fff8c9' }), 0, -0.135, 0, 0.19, 0.073, 0.19);
  const halo = print(lamp, light, -0.45, 0.84, 0.3, 1.17, 1.17);
  halo.material.depthWrite = false;
  const bulb = new PointLight('#ffab49', 1, 3, 1.6);
  lamp.add(bulb);
  bulb.position.set(-0.44, 0.793, 0.32);

  const shelf = group(wall, 0.7, 2.776, 0);
  box(shelf, walnut, 0, 0, 0.246, 2.81, 0.085, 0.49, 0.016);
  for (const s of [-1, 1])
    rod(shelf, black, 0.029, [s * 1.03, -0.302, 0.01], [s * 1.03, -0.04, 0.42]);
  const library = group(shelf, -1.255, 0.05, 0.23);
  books(library, 0, 0, 0, 6, 1.1);
  const volumes = [false, true].map((debug, i) => {
    const volume = group(library, 1.015 + i * 0.49, 0.322, 0.064, i ? -0.075 : 0.06);
    const binding = debug ? '#1a4849' : '#a13220';
    box(volume, binding, 0, 0, 0, 0.46, 0.64, 0.113, 0.016);
    box(volume, ivory, 0.013, 0, 0, 0.44, 0.617, 0.087, 0.006);
    const cover = paint(460, 640, (c) => {
      c.fillStyle = binding;
      c.fillRect(0, 0, 460, 640);
      c.strokeStyle = c.fillStyle = '#ffe9ba';
      c.lineWidth = 3;
      c.strokeRect(18, 18, 424, 604);
      c.textAlign = 'center';
      c.font = 'bold 18px monospace';
      c.fillText('E M M A N U E L   A N G E L O - H Y U W A', 230, 67, 380);
      c.font = debug ? 'bold 55px monospace' : 'bold 64px Georgia, serif';
      const lines = debug
        ? ['Debugging', 'is fun,', 'until it isn’t']
        : ['Chess Has', 'a Serious', 'Problem'];
      lines.forEach((line, i) => c.fillText(line, 230, 169 + i * 70, 373));
      if (debug) {
        c.fillStyle = '#aafccf';
        c.font = 'bold 118px monospace';
        c.fillText('>_', 230, 485);
        c.font = '20px monospace';
        c.fillText('[     0 errors     ]', 230, 568);
      } else {
        c.font = '190px serif';
        c.fillText('♞', 230, 508);
        for (let i = 0; i < 11; i++)
          for (let j = 0; j < 2; j++)
            if ((i + j) % 2 === 0) c.fillRect(65 + 30 * i, 535 + 30 * j, 30, 30);
      }
    });
    print(volume, cover, 0, 0, 0.058, 0.453, 0.633);
    batch(volume);
    return volume;
  });
  plant(shelf, 0.93, 0.05, 0.217, 0.73);
  for (let i = 0; i < 8; i++) {
    const y = 0.21 - i * 0.087;
    sphere(
      shelf,
      i % 2 ? '#609342' : '#366938',
      1.1 + (i % 2) * 0.11,
      y,
      0.52,
      0.093,
      0.1,
      0.047,
    ).rotation.z = i % 2 ? 0.73 : -0.71;
  }
  // A framed club pennant using the original gold artwork.
  const frame = group(wall, -1.621, 3.01, 0.07);
  const emblem = group(frame, 0.406, 0, 0);
  emblem.scale.setScalar(0.76);
  box(emblem, walnut, 0, 0, 0, 1.13, 1.43, 0.104, 0.018);
  box(emblem, ivory, 0, 0, 0.056, 1.041, 1.34, 0.019);
  box(emblem, '#143f34', 0, 0, 0.068, 0.911, 1.21, 0.01);
  print(emblem, art.crest, 0, 0, 0.077, 0.734, 0.864);
  const player = group(frame, -0.49, -0.027, 0.081);
  player.rotation.z = 0.098;
  box(player, ivory, 0, 0, 0, 0.91, 1.004, 0.029, 0.009);
  print(player, art.player, 0, 0.04, 0.016, 0.84, 0.84);
  sphere(player, '#f9ac23', 0, 0.46, 0.042, 0.044);

  [art.club, art.cup].forEach((texture, i) => {
    const card = group(frame, i ? 0.48 : -0.46, -0.948, 0.04 + i * 0.083);
    card.rotation.z = i ? -0.104 : 0.087;
    box(card, ivory, 0, 0, 0, 1.035, 0.75, 0.027, 0.008);
    print(card, texture, 0, 0.044, 0.015, 0.971, i ? 0.633 : 0.55);
    sphere(card, '#c53c21', 0, 0.33, 0.043, 0.042);
  });
  const chair = group(parent, -0.58, 0, 0.407, 1.93);
  shadow(chair, 0, 0.048, 0, 1.96, 1.77, 0.66);
  cylinder(chair, black, 0, 0.4, 0, 0.074, 0.52);
  for (let i = 0; i < 5; i++) {
    const leg = group(chair, 0, 0, 0, (i * pi * 2) / 5);
    rod(leg, black, 0.043, [0, 0.19, 0], [0.447, 0.129, 0]);
    sphere(leg, black, 0.457, 0.095, 0, 0.073);
  }
  box(chair, '#b65f2d', 0, 0.716, 0, 0.93, 0.212, 0.88, 0.098);
  box(chair, '#c67236', 0, 1.14, -0.405, 0.972, 0.87, 0.178, 0.083).rotation.x = -0.12;
  for (const s of [-1, 1])
    rod(chair, walnut, 0.034, [s * 0.41, 0.72, -0.3], [s * 0.41, 1.24, -0.48]);
  batch(chair);
  return { computer, library, frame, bulb, halo, lamp, screen, volumes, chair };
}

export function buildRoom(scene, art) {
  const model = group(scene);
  const city = room(model, art);
  const instrument = piano(model, art.score);
  const { computer, library, frame, bulb, halo, lamp, screen, volumes, chair } = workstation(
    model,
    art,
  );
  plant(model, 2.242, 0, -1.23, 0.895, '#c46a41');
  plant(model, -1.71, 0, 2.23, 0.996, '#e8dcc0');
  const ball = football(model, 1.77, 1.42, 0.288);
  for (const object of [computer, library, frame, ball, lamp]) batch(object);
  batch(model);

  const sky = new HemisphereLight(),
    sun = new DirectionalLight(),
    windowLight = new PointLight();
  scene.add(sky, sun, windowLight);
  sun.position.set(3.8, 7, 4.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -4.4,
    right: 4.4,
    bottom: -5,
    top: 5,
    near: 0.1,
    far: 18,
  });
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.014;
  windowLight.position.set(1.32, 2.8, -1.73);
  windowLight.distance = 5;
  function illuminate(night, texture) {
    city.material.map = texture;
    sky.color.set(night ? '#a7c7ff' : '#fffafa');
    sky.groundColor.set(night ? '#b989a0' : '#ffd6be');
    sky.intensity = night ? 1.04 : 1.92;
    sun.color.set(night ? '#8cb3ff' : '#fff2da');
    sun.intensity = night ? 1.09 : 2.22;
    bulb.intensity = night ? 3.82 : 0.54;
    halo.material.opacity = night ? 0.63 : 0.081;
    windowLight.color.set(night ? '#5184ff' : '#ffd99b');
    windowLight.intensity = night ? 4.1 : 1.31;
  }
  return {
    illuminate,
    screen,
    volumes,
    chair,
    ball,
    keyboard: instrument.keyboard,
    bench: instrument.bench,
    play: instrument.play,
    targets: {
      lamp: [lamp],
      work: [computer],
      writing: [library],
      club: [ball, frame],
      piano: [instrument.object],
    },
  };
}
