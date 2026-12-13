import {
  Color,
  MeshStandardMaterial,
  InstancedMesh,
  Object3D,
  SphereGeometry,
  MathUtils,
  CatmullRomCurve3,
  Vector3,
} from 'three';
import {
  group,
  sphere,
  box,
  ring,
  pi,
  tube,
  cylinder,
  star,
  batch,
  mesh,
  profile,
} from './forms.js';

export const skin = '#4b2923';
const ear = '#482022',
  hair = '#19151c',
  ink = '#191532',
  cream = '#fff5de';
const bell = (v, w) => Math.exp(-((v / w) ** 2));

// Radius, depth and front offset at each station from chin to crown.
const outline = [
  [-0.9, 0.012, 0.024, 0.23],
  [-0.879, 0.154, 0.21, 0.22],
  [-0.81, 0.314, 0.37, 0.18],
  [-0.68, 0.48, 0.49, 0.125],
  [-0.53, 0.565, 0.576, 0.091],
  [-0.31, 0.646, 0.664, 0.049],
  [-0.105, 0.682, 0.722, 0.005],
  [0.095, 0.694, 0.738, 0],
  [0.33, 0.71, 0.751, -0.019],
  [0.52, 0.708, 0.727, -0.042],
  [0.74, 0.624, 0.67, -0.05],
  [0.93, 0.412, 0.443, -0.05],
  [1.04, 0.06, 0.061, -0.046],
];
function sculpt(parent) {
  // Interpolate across stations to keep the cheek and jaw continuous when lit from behind.
  const curve = new CatmullRomCurve3(outline.map(([y, w, d]) => new Vector3(y, w, d)));
  const rows = curve.getPoints(115).map(({ x: y, y: w, z: d }, i) => {
    const step = ((outline.length - 1) * i) / 115;
    const j = Math.min(outline.length - 2, Math.floor(step));
    return [y, w, d, MathUtils.lerp(outline[j][3], outline[j + 1][3], step - j)];
  });
  const base = new Color(skin),
    apple = new Color('#623327'),
    beard = new Color('#1f171b');
  const head = profile(rows, 112, (x, y, z, a) => {
    const f = Math.max(0, Math.cos(a)),
      side = Math.abs(x);
    const bridge = bell(x, 0.115) * bell(y + 0.107, 0.235);
    const nose = bell(x, 0.139) * bell(y + 0.233, 0.092);
    const cheeks = bell(side - 0.363, 0.2) * bell(y + 0.22, 0.164);
    const eyes = bell(side - 0.271, 0.172) * bell(y - 0.022, 0.111);
    const ridge = bell(side - 0.28, 0.179) * bell(y - 0.165, 0.074);
    const mouth = bell(x, 0.33) * bell(y + 0.48, 0.215);
    const depth =
      z +
      f *
        (0.05 * cheeks -
          0.026 * eyes +
          0.036 * ridge +
          0.104 * bridge +
          0.121 * nose +
          0.037 * mouth);
    const shade =
      0.99 -
      0.25 * eyes -
      0.28 * bell(y - 0.54, 0.11) -
      0.37 * bell(y + 0.31, 0.044) * bell(x, 0.153);
    const c = base
      .clone()
      .lerp(apple, 0.37 * cheeks * f)
      .multiplyScalar(shade);
    const jaw = MathUtils.smoothstep(-y + 0.36 * side + 0.22 * (1 - f), 0.635, 0.84);
    const grain = Math.sin(291 * x + 273 * y) * Math.sin(163 * y - 50 * x);
    const temple = MathUtils.smoothstep(y + 0.65 * (1 - f), 0.46, 0.63);
    return [depth, c.lerp(beard, Math.max(jaw * (0.81 + 0.12 * grain), temple))];
  });
  mesh(
    parent,
    head,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.67 }),
  ).userData.move = true;
}

// Irregular clumps grow from a faded temple into a high coiled crown.
// A single instanced surface keeps the cost independent of the draw count.
function curls(head) {
  const tuft = new SphereGeometry(1, 10, 8);
  const pos = tuft.attributes.position;
  for (let j = 0; j < pos.count; j++) {
    const x = pos.getX(j),
      y = pos.getY(j),
      z = pos.getZ(j);
    const r = 1 + 0.119 * Math.sin(12 * x + 7 * y) * Math.cos(11 * z - 12 * y);
    pos.setXYZ(j, r * x, r * y, r * z);
  }
  tuft.computeVertexNormals();
  const crop = new InstancedMesh(tuft, new MeshStandardMaterial({ roughness: 0.89 }), 1050);
  const temp = new Object3D(),
    color = new Color();
  const random = MathUtils.seededRandom;
  random(404);
  let n = 0;
  for (let i = 0; i < 1050; i++) {
    const a = i * 2.39996,
      y = 1 - (1.85 * (i + 0.5)) / 1050;
    const r = Math.sqrt(1 - y * y),
      x = r * Math.sin(a),
      z = r * Math.cos(a);
    const edge = -0.72 + 0.511 * Math.max(0, z) + 0.097 * bell(x, 0.3) - 0.21 * Math.max(0, -z);
    if (y < edge) continue;
    const taper = MathUtils.smoothstep(y - edge, 0, 0.56);
    const volume = 0.036 + 0.084 * taper;
    const clump = 0.046 * Math.cos(a * 7 + 5 * y) * Math.sin(11 * y + 3 * a);
    const rad = 0.925 + 0.075 * taper + clump;
    const radius = volume * (0.51 + random() * 0.54);
    temp.position.set(0.781 * x * rad, 0.691 + 0.65 * y + clump * taper, 0.853 * z * rad - 0.059);
    temp.scale.set(radius, radius * (1.12 + 0.54 * random()), radius);
    temp.rotation.set(z * 0.84 + random() * 0.32, random() * pi, -x + 0.39 * random());
    temp.updateMatrix();
    crop.setMatrixAt(n, temp.matrix);
    crop.setColorAt(n++, color.set(hair).multiplyScalar(0.55 + random() * 0.83));
  }
  crop.count = n;
  crop.userData.move = true;
  head.add(crop);
  sphere(head, hair, 0, 0.685, -0.062, 0.753, 0.663, 0.797);
}

function headset(parent) {
  const set = group(parent);
  for (const s of [-1, 1]) {
    const phone = group(set, s * 0.843, -0.073, -0.047, (s * pi) / 2);
    cylinder(phone, ink, 0, 0, 0, 0.307, 0.169).rotation.x = pi / 2;
    cylinder(phone, '#f88224', 0, 0, 0.099, 0.294, 0.132).rotation.x = pi / 2;
    sphere(phone, '#ffab30', 0, 0, 0.156, 0.293, 0.293, 0.083);
    ring(phone, cream, 0, 0, 0.223, 0.144, 0.012);
    star(phone, cream, 0, 0, 0.244, 0.109, 6, 0.32);
    box(phone, ink, 0, 0.293, 0.152, 0.132, 0.196, 0.054, 0.02);
  }
  const arc = Array.from({ length: 25 }, (_, i) => [
    0.958 * Math.cos((pi * i) / 24),
    0.175 + 1.295 * Math.sin((pi * i) / 24),
    -0.06,
  ]);
  tube(set, ink, 0.074, arc, 36);
  tube(
    set,
    '#ff9828',
    0.049,
    arc.map(([x, y, z]) => [x * 1.042, y * 1.019, z + 0.061]),
    36,
  );
  batch(set);
  return set;
}

export function portrait(body) {
  const head = group(body, 0, 1.005, 0);
  head.scale.set(0.816, 0.867, 0.852);
  sculpt(head);
  curls(head);
  const eyes = group(head, 0, 0.014, 0);
  const pupils = group(eyes);
  const phones = headset(head);
  for (const s of [-1, 1]) {
    sphere(head, skin, s * 0.68, -0.131, 0.005, 0.139, 0.212, 0.119);
    sphere(head, ear, s * 0.719, -0.122, 0.108, 0.082, 0.122, 0.021);
    tube(
      head,
      '#744032',
      0.018,
      [
        [s * 0.697, -0.158, 0.13],
        [s * 0.758, -0.077, 0.125],
        [s * 0.717, -0.028, 0.128],
      ],
      8,
    );
    const brow = group(head, s * 0.272, 0.187, 0.694, s * 0.42);
    tube(brow, hair, 0.038, [
      [-s * 0.16, -0.014, 0],
      [s * 0.01, 0.026, 0.03],
      [s * 0.105, 0.021, 0.019],
      [s * 0.172, -0.014, -0.026],
    ]);
    sphere(brow, hair, -s * 0.153, -0.014, 0, 0.037);
    const eye = group(eyes, s * 0.273, 0, 0.681, s * 0.37);
    sphere(eye, '#ffecd2', 0, 0, 0.005, 0.143, 0.092, 0.043);
    tube(eye, '#28151a', 0.018, [
      [-s * 0.142, 0, 0],
      [-s * 0.04, 0.081, 0.029],
      [s * 0.072, 0.076, 0.03],
      [s * 0.153, 0.016, -0.017],
    ]);
    const iris = group(pupils, s * 0.269, 0, 0.681, s * 0.37);
    sphere(iris, '#42211d', 0, 0.002, 0.033, 0.086, 0.093, 0.036);
    sphere(iris, '#120f1c', 0, 0.009, 0.046, 0.065, 0.078, 0.036);
    sphere(iris, '#fff9e9', -0.026, 0.044, 0.079, 0.021);
    sphere(iris, '#ffc37e', 0.031, -0.027, 0.079, 0.008);
    sphere(head, '#623228', s * 0.098, -0.244, 0.757, 0.077, 0.054, 0.059);
    sphere(head, '#2c1519', s * 0.097, -0.272, 0.805, 0.037, 0.014, 0.012);
    tube(head, '#28191c', 0.022, [
      [s * 0.014, -0.353, 0.743],
      [s * 0.101, -0.355, 0.738],
      [s * 0.192, -0.374, 0.708],
      [s * 0.217, -0.397, 0.687],
    ]);
  }
  const mouth = group(head, 0, -0.441, 0.708);
  tube(mouth, '#733939', 0.029, [
    [-0.209, 0.019, -0.027],
    [-0.065, -0.002, 0.007],
    [0, -0.011, 0.015],
    [0.071, 0, 0.007],
    [0.206, 0.032, -0.032],
  ]);
  tube(mouth, '#9b5048', 0.038, [
    [-0.161, -0.018, -0.009],
    [0, -0.06, 0.009],
    [0.162, -0.01, -0.011],
  ]);
  tube(mouth, '#2a161d', 0.014, [
    [-0.223, 0.029, -0.033],
    [-0.12, -0.01, 0.023],
    [0, -0.025, 0.043],
    [0.118, -0.008, 0.023],
    [0.224, 0.044, -0.038],
  ]);
  tube(head, '#2e1c1c', 0.017, [
    [-0.064, -0.585, 0.676],
    [0, -0.597, 0.68],
    [0.065, -0.585, 0.676],
  ]);
  batch(pupils);
  batch(eyes);
  batch(head);
  return { head, eyes, pupils, phones };
}
