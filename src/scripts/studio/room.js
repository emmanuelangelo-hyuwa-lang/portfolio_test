import { room } from './dorm.js';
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

function piano(parent, score) {
  const g = group(parent, 1.563, 0.329, -3.89);
  const piano = '#29282e',
    trim = '#433538';
  box(g, piano, 0, 0.818, 0.176, 2.94, 0.129, 1.065, 0.023);
  box(g, trim, 0, 0.922, -0.069, 2.94, 0.125, 0.55, 0.034);
  box(g, brass, 0, 0.802, 0.712, 2.854, 0.011, 0.013);
  for (const s of [-1, 1]) {
    box(g, piano, s * 1.407, 0.898, 0.426, 0.133, 0.152, 0.561, 0.024);
    for (let k = 0; k < 6; k++)
      box(g, brass, s * (0.996 + k * 0.058), 0.989, 0.063, 0.027, 0.009, 0.122);
  }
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

  const bench = group(parent, 1.725, 0, -1.608);
  shadow(bench, 0, 0.045, 0, 2.4, 1.24);
  for (const x of [-0.54, 0.54])
    for (const z of [-0.18, 0.18]) box(bench, black, x, 0.31, z, 0.09, 0.54, 0.09, 0.012);
  box(bench, trim, 0, 0.57, 0, 1.25, 0.11, 0.52, 0.023);
  box(bench, '#853d2d', 0, 0.701, 0, 1.21, 0.209, 0.53, 0.07);
  for (let x = -2; x <= 2; x++) cylinder(bench, '#532d27', x * 0.235, 0.805, 0, 0.022, 0.008);
  batch(bench);
  return { object: g, play, keyboard, bench };
}

function workstation(parent, art, wall) {
  const desk = group(parent, -1.531, -0.057, -4.43);
  const computer = group(desk, 0, 1.146, 0.43);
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
  // Jointed reading lamp.
  const lamp = group(desk, -1.138, 1.14, 0.661);
  lamp.rotation.y = pi * 0.61;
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

  const shelf = group(wall, 1.51, 2.943, 0.099);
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
  const frame = group(wall, -1.138, 3.26, 0.16);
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
  const chair = group(parent, -1.59, 0, -2.49, pi);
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
  batch(shelf);
  return { computer, library, frame, bulb, halo, lamp, screen, volumes, chair };
}

export function buildRoom(scene, art) {
  const model = group(scene);
  const { city, sides, rail, lamp: readingLamp } = room(model, art);
  const instrument = piano(model, art.score);
  const { computer, library, frame, bulb, halo, lamp, screen, volumes, chair } = workstation(
    model,
    art,
    sides[0],
  );
  const ball = football(model, 0.172, 1.13, 0.267);
  for (const object of [computer, library, frame, ball, lamp]) batch(object);
  batch(model);

  const sky = new HemisphereLight(),
    sun = new DirectionalLight(),
    windowLight = new PointLight();
  scene.add(sky, sun, windowLight);
  sun.position.set(2.1, 8.3, 3.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -6.2,
    right: 6.2,
    bottom: -6,
    top: 6,
    near: 0.1,
    far: 18,
  });
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.014;
  windowLight.position.set(0.089, 3.1, -3.3);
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
    cutaway(camera) {
      // Keep the lens side open in the miniature. Both walls meet again
      // in the doorway view and on the close-ups inside the room.
      sides[0].visible = camera.x > -3.11;
      sides[1].visible = camera.x < 3.11;
      rail.visible = Math.abs(camera.x) < 3.11 && camera.y < 4.5;
    },
    screen,
    volumes,
    chair,
    ball,
    keyboard: instrument.keyboard,
    bench: instrument.bench,
    play: instrument.play,
    targets: {
      lamp: [lamp, readingLamp],
      work: [computer],
      writing: [library],
      club: [ball, frame],
      piano: [instrument.object],
    },
  };
}
