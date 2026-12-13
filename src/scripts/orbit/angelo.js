import { Color, MeshStandardMaterial, MathUtils } from 'three';
import {
  group,
  sphere,
  box,
  pi,
  tube,
  cylinder,
  star,
  batch,
  mesh,
  profile,
  paint,
  print,
} from './forms.js';
import { portrait, skin } from './portrait.js';

const mint = '#42d9a6',
  teal = '#10645b',
  navy = '#20234b',
  ink = '#191532',
  gold = '#ffac39',
  cream = '#fff5de',
  green = '#008360',
  yellow = '#ffbc16',
  red = '#cf1f39',
  coral = '#ff482c';
const kits = [mint, green, red];

function sleeve(shoulder, s, kit) {
  const shirt = group(shoulder);
  const tint = kits[kit];
  sphere(shirt, tint, 0, -0.106, 0, 0.217, 0.263, 0.213);
  cylinder(shirt, tint, 0, -0.236, 0, 0.211, 0.312, 0.209);
  if (kit) cylinder(shirt, kit === 2 ? ink : teal, 0, -0.392, 0, 0.216, 0.076);
  if (kit) cylinder(shirt, cream, 0, -0.385, 0, 0.219, 0.017);
  if (!kit) cylinder(shirt, mint, 0, -0.478, 0, 0.203, 0.371, 0.177);
  if (kit === 1) box(shirt, cream, s * 0.206, -0.213, 0, 0.026, 0.314, 0.158, 0.01);
  const stripe = group(shirt, s * 0.213, -0.149, 0, (s * pi) / 2);
  cylinder(stripe, navy, 0, 0, 0, 0.099, 0.028).rotation.x = pi / 2;
  star(stripe, cream, 0, 0, 0.018, 0.059, 5);
  batch(shirt);
  return shirt;
}

function arm(parent, s) {
  const shoulder = group(parent, s * 0.476, -0.035, 0);
  const tops = kits.map((_, k) => sleeve(shoulder, s, k));
  sphere(shoulder, skin, 0, -0.419, 0, 0.153, 0.363, 0.16);
  const elbow = group(shoulder, 0, -0.646, 0);
  sphere(elbow, skin, 0, -0.187, 0, 0.148, 0.336, 0.156);
  cylinder(elbow, skin, 0, -0.392, 0, 0.132, 0.342, 0.104);
  const cuff = group(elbow);
  sphere(cuff, mint, 0, -0.134, 0, 0.198, 0.321, 0.197);
  cylinder(cuff, mint, 0, -0.349, 0, 0.18, 0.219, 0.155);
  cylinder(cuff, teal, 0, -0.48, 0, 0.153, 0.117);
  cylinder(cuff, cream, 0, -0.491, 0, 0.155, 0.031);
  batch(cuff);
  const hand = group(elbow, 0, -0.579, 0);
  sphere(hand, skin, 0, -0.061, 0, 0.139, 0.19, 0.109);
  sphere(hand, skin, -s * 0.107, -0.051, 0.059, 0.059, 0.123, 0.059).rotation.z = -s * 0.4;
  for (let j = 0; j < 4; j++) {
    const finger = group(hand, (j - 1.5) * 0.064, -0.169, 0.007);
    finger.rotation.z = (j - 1.5) * 0.09;
    sphere(finger, skin, 0, -0.05, 0, 0.039, [0.117, 0.146, 0.135, 0.103][j], 0.051);
  }
  batch(hand);
  batch(elbow);
  batch(shoulder);
  return { shoulder, elbow, hand, tops, cuff };
}

function footwear(ankle, s, sport) {
  const shoe = group(ankle);
  const shell = sport ? coral : cream,
    edge = sport ? '#ab2519' : '#e0782b';
  const tab = sport ? '#e33025' : teal;
  box(shoe, shell, 0, -0.093, 0.074, 0.417, 0.145, 0.783, 0.07);
  box(shoe, edge, 0, -0.167, 0.073, 0.401, 0.055, 0.737, 0.024);
  box(shoe, shell, 0, 0.041, -0.081, 0.414, 0.32, 0.494, 0.112);
  sphere(shoe, shell, 0, 0, 0.229, 0.21, 0.135, 0.237);
  box(shoe, tab, 0, 0.023, -0.237, 0.42, 0.185, 0.171, 0.056);
  box(shoe, sport ? '#ee3220' : mint, 0, 0.101, 0.114, 0.22, 0.109, 0.261, 0.032).rotation.x = 0.5;
  for (let j = 0; j < 3; j++) {
    box(
      shoe,
      sport ? '#ff8c67' : cream,
      0,
      0.175 - j * 0.032,
      0.045 + j * 0.066,
      0.271,
      0.034,
      0.038,
      0.012,
    );
    if (sport)
      for (const side of [-1, 1])
        cylinder(shoe, edge, side * 0.122, -0.21, j * 0.247 - 0.172, 0.04, 0.058);
    else box(shoe, '#c25d25', 0, -0.193, j * 0.144, 0.312, 0.018, 0.039, 0.008);
  }
  star(shoe, sport ? cream : teal, s * 0.21, 0.031, -0.021, 0.073, 5).rotation.y = (s * pi) / 2;
  batch(shoe);
  return shoe;
}

function leg(parent, s) {
  const hip = group(parent, s * 0.226, -1.047, 0);
  cylinder(hip, navy, 0, -0.174, 0, 0.221, 0.642, 0.234).scale.z = 1.12;
  const knee = group(hip, 0, -0.747, 0);
  const trousers = kits.map((_, k) => {
    const pants = group(hip);
    sphere(pants, k === 1 ? skin : k === 2 ? ink : navy, 0, -0.549, 0, 0.198, 0.369, 0.212);
    for (let j = -1; j < 2; j++)
      box(pants, k ? gold : teal, s * 0.223, -0.244, j * 0.038, 0.016, 0.474, 0.019);
    const shin = group(knee);
    sphere(shin, k === 1 ? skin : k === 2 ? ink : navy, 0, -0.238, 0, 0.18, 0.402, 0.191);
    cylinder(shin, k === 1 ? '#213e9f' : k === 2 ? ink : navy, 0, -0.556, 0, 0.171, 0.494, 0.133);
    cylinder(shin, k === 1 ? '#284ab7' : cream, 0, -0.773, 0, 0.137, 0.128);
    batch(shin);
    batch(pants);
    return [pants, shin];
  });
  const shoe = group(knee, 0, -0.875, 0.078, s * 0.083);
  const shoes = [false, true].map((sport) => footwear(shoe, s, sport));
  batch(hip);
  return { hip, knee, shoe, trousers, shoes };
}

function jersey(body, k) {
  const kit = group(body);
  const fabric = k === 2 ? yellow : kits[k];
  const rows = [
    [-1.108, 0.01, 0.01],
    [-1.095, 0.495, 0.344],
    [-0.947, 0.487, 0.351],
    [-0.711, 0.45, 0.32],
    [-0.395, 0.524, 0.339],
    [-0.17, 0.55, 0.32],
    [0.047, 0.531, 0.27],
    [0.144, 0.379, 0.21],
    [0.176, 0.202, 0.197],
  ];
  const shirt = profile(rows, 96, (x, y, z) => {
    const c = new Color(fabric);
    if (k === 1) {
      if (Math.abs(x) < 0.161) c.set(cream);
      else c.multiplyScalar(0.88 + 0.112 * Math.cos(28 * x + 17 * y));
    }
    return [z, c];
  });
  mesh(kit, shirt, new MeshStandardMaterial({ vertexColors: true })).userData.move = true;
  cylinder(kit, k ? ink : teal, 0, 0.16, 0, 0.243, 0.078).scale.z = 0.95;
  cylinder(kit, k === 2 ? red : cream, 0, 0.181, 0, 0.245, 0.02).scale.z = 0.95;
  if (k) {
    const number = paint(512, 400, (c) => {
      c.fillStyle = ink;
      c.textAlign = 'center';
      if (k === 1) {
        c.font = '900 80px sans-serif';
        c.fillText('NIGERIA', 256, 123);
        c.font = 'bold 194px sans-serif';
        c.fillText('7', 256, 321);
      } else {
        c.font = '900 342px sans-serif';
        c.fillText('7', 256, 315);
      }
    });
    print(kit, number, 0, -0.514, 0.349, 0.719, 0.582);
    if (k === 2)
      for (const s of [-1, 1]) {
        sphere(kit, red, s * 0.42, 0.017, 0, 0.164, 0.127, 0.182);
        tube(kit, ink, 0.022, [
          [s * 0.281, 0.12, 0.174],
          [s * 0.462, -0.083, 0.187],
          [s * 0.518, -0.345, 0.094],
        ]);
      }
  } else {
    cylinder(kit, teal, 0, -1.063, 0, 0.503, 0.116).scale.z = 0.705;
    cylinder(kit, cream, 0, -1.068, 0, 0.507, 0.026).scale.z = 0.706;
    sphere(kit, teal, 0, 0.096, -0.154, 0.521, 0.204, 0.333);
    tube(kit, teal, 0.014, [
      [0, 0.193, 0.184],
      [0, -0.139, 0.328],
      [0, -0.411, 0.347],
      [0, -0.734, 0.324],
      [0, -1.036, 0.354],
    ]);
    box(kit, gold, 0, -0.189, 0.338, 0.053, 0.103, 0.03, 0.01);
    for (const s of [-1, 1]) {
      tube(kit, cream, 0.016, [
        [s * 0.175, 0.145, 0.199],
        [s * 0.149, -0.083, 0.318],
        [s * 0.161, -0.279, 0.338],
      ]);
      cylinder(kit, gold, s * 0.161, -0.294, 0.34, 0.022, 0.062);
      tube(kit, teal, 0.015, [
        [s * 0.33, -0.641, 0.247],
        [s * 0.252, -0.802, 0.29],
        [s * 0.194, -0.902, 0.322],
      ]);
    }
  }
  const patch = group(kit, 0.296, -0.297, 0.29, 0.46);
  star(patch, k ? ink : teal, 0, 0, 0, k ? 0.069 : 0.109, 7, 0.43);
  batch(kit);
  return kit;
}

export function angelo(parent) {
  const actor = group(parent),
    body = group(actor, 0, 0.543, 0);
  const { head, eyes, pupils, phones } = portrait(body);
  cylinder(body, skin, 0, 0.242, 0, 0.199, 0.493);
  sphere(body, navy, 0, -1.124, -0.014, 0.446, 0.224, 0.315);
  const outfits = kits.map((_, k) => jersey(body, k));
  const arms = [arm(body, -1), arm(body, 1)],
    legs = [leg(body, -1), leg(body, 1)];
  batch(body);
  // Bank, yaw, gaze, arm spread, hips, knees.
  const poses = [
    [0.31, -0.4, 0.25, -1.18, 2.04, -0.47, -1.27, 1.27, 0.83],
    [-0.18, 0.21, -0.14, -1.52, 0.68, -1.49, -1.58, 1.19, 1.29],
    [-0.22, 0.61, -0.38, -1.1, 1.34, -0.73, -0.29, 0.93, 0.67],
    [0.21, -0.66, 0.37, -0.66, 0.76, -1.04, 0.35, 0.49, 1.16],
    [-0.07, -0.19, 0.11, -0.65, 0.72, -1.34, -1.29, 1.64, 1.57],
    [0.28, -0.85, 0.18, -1.4, 2.25, -0.68, 0.07, 0.86, 0.92],
  ];
  return {
    actor,
    body,
    arms,
    legs,
    head,
    eyes,
    pose({ i, u, arc, t, mx, my, wave, playing, ms, p, kit, kick }) {
      const [roll, yaw, turn, l, r, lh, rh, lk, rk] = poses[i].map((v, j) =>
        MathUtils.lerp(v, poses[i + 1][j], u),
      );
      const sport = p > 2.54 && p < 3.56,
        music = p >= 1.61 && p <= 2.54;
      const beat = music && playing ? Math.sin(ms * 0.0055) : Math.sin(t * 2.1);
      const uniform = sport ? kit + 1 : 0;
      outfits.forEach((piece, j) => (piece.visible = j === uniform));
      phones.visible = !sport && p < 3.56;
      body.rotation.set(
        (sport ? 0.201 : -0.066) + 0.03 * beat + arc * 0.21 - kick * 0.32,
        yaw + arc * 0.35 + kick * 0.47,
        roll + 0.029 * beat,
      );
      head.rotation.set(
        (sport ? 0.071 : 0.02) + 0.042 * beat + 0.164 * my,
        turn + 0.325 * mx,
        -0.074 + 0.04 * Math.sin(t * 1.6) + (music ? 0.107 * beat : 0),
      );
      eyes.scale.y = 1 - 0.951 * Math.max(0, Math.cos(t * 1.58 - 2)) ** 170;
      pupils.position.set(mx * 0.012, -my * 0.007, 0);
      arms.forEach(({ shoulder, elbow, hand, tops, cuff }, j) => {
        const s = j ? 1 : -1;
        tops.forEach((piece, k) => (piece.visible = k === uniform));
        cuff.visible = !sport;
        const arm = sport ? (j ? -0.7 : 0.44) : -0.29;
        shoulder.rotation.set(
          arm - 0.16 * Math.cos(t * 1.5 + j),
          0,
          (j ? r : l) + s * (0.089 * beat + arc * 0.38 + kick * 0.67) + wave * (j ? 0.31 : 0),
        );
        elbow.rotation.set(
          (sport ? -0.91 : -0.48) - 0.177 * Math.sin(t * 2 + j) - (music ? 0.34 : 0),
          0,
          s * 0.165 + wave * (j ? 0.54 * Math.cos(t * 14) : 0),
        );
        hand.rotation.z = 0.08 * Math.sin(t * 3) + wave * Math.cos(t * 14) * 0.44;
        const { hip, knee, shoe, trousers, shoes } = legs[j];
        trousers.forEach((pieces, k) => pieces.forEach((piece) => (piece.visible = k === uniform)));
        shoes[0].visible = !sport;
        shoes[1].visible = sport;
        hip.rotation.set(
          (j ? rh : lh) + s * (0.078 * beat + arc * 0.37) - (j ? 0 : kick * 0.71),
          s * 0.11,
          s * (0.225 + 0.062 * beat + arc * 0.15),
        );
        knee.rotation.x = (j ? rk : lk) + 0.052 * beat - (j ? 0 : kick * 0.41);
        shoe.rotation.x = 0.11 * s + 0.095 * beat;
      });
    },
  };
}
