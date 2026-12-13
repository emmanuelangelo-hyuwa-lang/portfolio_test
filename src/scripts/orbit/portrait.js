import {
  Color,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  MathUtils,
} from 'three';
import { group, sphere, ring, pi, tube, cylinder, star, batch, mesh, profile } from './forms.js';

export const skin = '#663627';
const hair = '#211623',
  ink = '#211c39',
  amber = '#ff9226',
  ivory = '#fff5dc';
const bell = (v, w) => Math.exp(-((v / w) ** 2));

function sculpt(head) {
  // A gently squared jaw, soft cheeks and a continuous fade into the hairline.
  const rows = Array.from({ length: 65 }, (_, i) => {
    const a = pi * (i / 64 - 0.5),
      y = Math.sin(a);
    const r = Math.cos(a) ** 0.81;
    return [y * 0.834, 0.851 * r * (1 + 0.065 * y), 0.806 * r, -0.055 * y];
  });
  const tone = new Color(skin),
    warm = new Color('#a4482b'),
    temple = new Color(hair);
  const face = profile(rows, 96, (x, y, z, a) => {
    const side = Math.abs(x),
      front = Math.max(0, Math.cos(a));
    const cheek = bell(side - 0.46, 0.194) * bell(y + 0.242, 0.172) * front;
    const fade = MathUtils.smoothstep(y + 0.68 * (1 - front) ** 1.55, 0.35, 0.56);
    const color = tone
      .clone()
      .lerp(warm, 0.54 * cheek)
      .lerp(temple, fade);
    return [z + 0.045 * cheek + 0.028 * front * bell(x, 0.24) * bell(y + 0.157, 0.194), color];
  });
  mesh(
    head,
    face,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
  ).userData.move = true;
}

// Rounded, overlapping coils. Smaller locks break up the contour of each tuft.
function crown(head) {
  sphere(head, hair, 0, 0.58, -0.095, 0.912, 0.612, 0.846);
  const points = [];
  for (const [y, radius, amount, size] of [
    [0.51, 0.777, 22, 0.169],
    [0.71, 0.786, 19, 0.204],
    [0.899, 0.668, 17, 0.192],
    [1.033, 0.471, 12, 0.186],
    [1.12, 0.22, 6, 0.174],
    [1.14, 0, 1, 0.176],
  ]) {
    for (let i = 0; i < amount; i++) {
      const a = (i * 2 * pi) / amount + y * 3.7,
        r = radius + 0.031 * Math.sin(13 * a);
      const x = Math.sin(a) * r,
        z = 0.95 * r * Math.cos(a) - 0.084;
      const h = y + 0.037 * Math.sin(4 * a + y * 18) + 0.098 * z - 0.041 * x;
      const s = size * (1 + 0.123 * Math.sin(i * 74 + y));
      points.push([x, h, z, s]);
      for (let k = 0; k < 4; k++) {
        const b = k * 1.57 + i,
          u = 0.75 * s * Math.cos(b);
        points.push([
          x + Math.cos(a) * u + x * s * 0.68,
          h + Math.sin(b) * 0.55 * s + 0.035,
          z - Math.sin(a) * u + z * s * 0.68,
          s * 0.65,
        ]);
      }
    }
  }
  const curls = new InstancedMesh(
    new SphereGeometry(1, 12, 9),
    new MeshStandardMaterial({ roughness: 0.93 }),
    points.length,
  );
  const tuft = new Object3D();
  points.forEach(([x, y, z, r], i) => {
    tuft.position.set(x, y, z);
    tuft.scale.set(r, r * 1.13, r);
    tuft.rotation.z = 0.53 * Math.cos(i);
    tuft.updateMatrix();
    curls.setMatrixAt(i, tuft.matrix);
    curls.setColorAt(i, new Color(hair).multiplyScalar(1 + 0.24 * Math.cos(i * 7)));
  });
  curls.userData.move = true;
  head.add(curls);
}

function headphones(head) {
  const phones = group(head);
  for (const s of [-1, 1]) {
    const cup = group(phones, s * 0.923, -0.086, -0.052, (s * pi) / 2);
    cylinder(cup, ink, 0, 0, 0, 0.354, 0.18).rotation.x = pi / 2;
    cylinder(cup, amber, 0, 0, 0.118, 0.329, 0.144).rotation.x = pi / 2;
    sphere(cup, '#ffac24', 0, 0, 0.174, 0.325, 0.325, 0.116);
    ring(cup, ivory, 0, 0, 0.265, 0.175, 0.014);
    star(cup, ivory, 0, 0, 0.294, 0.115, 6, 0.34);
    cylinder(cup, ink, 0, 0.33, 0.104, 0.091, 0.25);
    cylinder(cup, ivory, 0, 0.37, 0.188, 0.046, 0.022).rotation.x = pi / 2;
  }
  const arc = Array.from({ length: 19 }, (_, i) => [
    1.076 * Math.cos((pi * i) / 18),
    0.23 + 1.134 * Math.sin((pi * i) / 18),
    -0.09,
  ]);
  tube(phones, ink, 0.078, arc, 40);
  tube(
    phones,
    amber,
    0.046,
    arc.map(([x, y, z]) => [x * 1.037, y * 1.036, z + 0.052]),
    40,
  );
  batch(phones);
  return phones;
}

export function portrait(body) {
  const head = group(body, 0, 0.96, 0);
  sculpt(head);
  crown(head);
  const eyes = group(head, 0, -0.077, 0);
  const pupils = group(eyes);
  for (const s of [-1, 1]) {
    sphere(head, skin, s * 0.798, -0.13, 0.012, 0.173, 0.209, 0.138);
    sphere(head, '#512128', s * 0.859, -0.136, 0.117, 0.082, 0.112, 0.039);
    const brow = group(head, s * 0.343, 0.154 + (s === 1 ? 0.031 : 0), 0.716, s * 0.418);
    const curve = [
      [-s * 0.134, 0, 0.003],
      [-s * 0.032, 0.046, 0.013],
      [s * 0.068, 0.047, 0.003],
      [s * 0.147, 0.011, -0.006],
    ];
    tube(brow, hair, 0.034, curve);
    for (const end of [curve[0], curve[3]]) sphere(brow, hair, ...end, 0.034);
    const eye = group(pupils, s * 0.339, 0, 0.748, s * 0.385);
    sphere(eye, '#3d1b18', 0, -0.008, 0.003, 0.103, 0.137, 0.059);
    sphere(eye, '#110e1a', 0, 0.009, 0.024, 0.101, 0.127, 0.058);
    sphere(eye, ivory, -0.028, 0.062, 0.075, 0.029);
    sphere(eye, '#e8a365', 0.035, -0.05, 0.073, 0.011);
  }
  sphere(head, '#86412b', 0, -0.224, 0.795, 0.126, 0.088, 0.104);
  const smile = [
    [-0.227, -0.35, 0.724],
    [-0.127, -0.407, 0.735],
    [0, -0.447, 0.731],
    [0.13, -0.404, 0.736],
    [0.227, -0.329, 0.732],
  ];
  tube(head, '#300f1a', 0.024, smile);
  for (const end of [smile[0], smile[4]]) sphere(head, '#42161b', ...end, 0.027);
  const phones = headphones(head);
  batch(pupils);
  batch(head);
  return { head, eyes, pupils, phones };
}
