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
  curls,
  complexion,
} from './forms.js';

const skin = '#994929',
  warm = '#aa5637',
  hair = '#201622',
  ear = '#813523',
  mint = '#56e6ba',
  teal = '#117064',
  navy = '#252341',
  ink = '#191532',
  gold = '#ff942d',
  cream = '#fff5de';
function face(parent) {
  const head = group(parent, 0, 0.952, 0);
  const eyes = group(head, 0, -0.04, -0.004);
  complexion(head, skin);
  sphere(head, hair, 0, 0.443, -0.082, 0.827, 0.645, 0.782);
  curls(head);
  for (const s of [-1, 1]) {
    sphere(head, skin, s * 0.792, -0.11, 0.01, 0.175, 0.221, 0.128);
    sphere(head, ear, s * 0.827, -0.119, 0.118, 0.086, 0.127, 0.024);
    const brow = group(head, s * 0.316, 0.18, 0.72, s * 0.395);
    tube(brow, hair, 0.037, [
      [-s * 0.153, -0.012, 0],
      [s * 0.013, 0.052, 0.017],
      [s * 0.117, 0.035, 0.003],
      [s * 0.18, -0.009, -0.014],
    ]);
    sphere(brow, hair, -s * 0.15, -0.012, 0, 0.037);
    const eye = group(eyes, s * 0.313, 0, 0.741, s * 0.375);
    sphere(eye, '#30171a', 0, 0, 0.008, 0.115, 0.149, 0.068);
    sphere(eye, '#100c1a', 0, 0.021, 0.035, 0.1, 0.12, 0.058);
    sphere(eye, '#fffaf1', -0.03, 0.073, 0.084, 0.031);
    sphere(eye, '#f4c591', 0.041, -0.05, 0.09, 0.012);
    // Dimples and cheeks sculpted into the sides of the smile.
    sphere(head, skin, s * 0.112, -0.229, 0.781, 0.066, 0.055, 0.047);
    sphere(head, ear, s * 0.106, -0.244, 0.82, 0.033, 0.016, 0.014);
    sphere(head, ear, s * 0.218, -0.366, 0.742, 0.025);
    const phone = group(head, s * 0.91, -0.085, -0.04, (s * pi) / 2);
    cylinder(phone, ink, 0, 0, 0, 0.36, 0.164).rotation.x = pi / 2;
    cylinder(phone, gold, 0, 0, 0.099, 0.34, 0.131).rotation.x = pi / 2;
    sphere(phone, '#ffab30', 0, 0, 0.153, 0.331, 0.331, 0.103);
    ring(phone, cream, 0, 0, 0.23, 0.178, 0.014);
    star(phone, cream, 0, 0, 0.264, 0.117, 6, 0.32);
    box(phone, ink, 0, 0.337, 0.152, 0.143, 0.19, 0.067, 0.026);
    cylinder(phone, '#f9b156', 0, 0.339, 0.203, 0.042, 0.023).rotation.x = pi / 2;
  }
  // One arched padded headband with a contrasting enamel edge.
  const arc = Array.from({ length: 17 }, (_, i) => [
    1.027 * Math.cos((pi * i) / 16),
    0.173 + 1.074 * Math.sin((pi * i) / 16),
    -0.061,
  ]);
  tube(head, ink, 0.084, arc, 36);
  tube(
    head,
    gold,
    0.052,
    arc.map(([x, y, z]) => [x * 1.028, y * 1.026, z + 0.056]),
    36,
  );
  sphere(head, warm, 0, -0.209, 0.822, 0.132, 0.096, 0.106);
  tube(head, '#551c24', 0.021, [
    [-0.23, -0.357, 0.739],
    [-0.125, -0.416, 0.767],
    [0, -0.44, 0.773],
    [0.13, -0.41, 0.766],
    [0.228, -0.344, 0.741],
  ]);
  tube(head, '#b3624a', 0.021, [
    [-0.1, -0.471, 0.745],
    [0, -0.491, 0.749],
    [0.1, -0.47, 0.745],
  ]);
  // Small dark goatee following the chin, plus a fine moustache.
  for (const s of [-1, 1])
    tube(head, '#50251f', 0.013, [
      [s * 0.021, -0.321, 0.794],
      [s * 0.104, -0.329, 0.784],
      [s * 0.18, -0.35, 0.77],
    ]);
  sphere(head, '#663322', 0, -0.804, 0.485, 0.205, 0.077, 0.039).rotation.x = 0.94;
  batch(eyes);
  batch(head);

  return { head, eyes };
}

function arm(parent, s) {
  const shoulder = group(parent, s * 0.437, -0.045, 0);
  sphere(shoulder, mint, 0, -0.226, 0, 0.226, 0.388, 0.233);
  const elbow = group(shoulder, 0, -0.448, 0);
  sphere(elbow, mint, 0, -0.174, 0, 0.223, 0.324, 0.23);
  cylinder(elbow, teal, 0, -0.404, 0, 0.174, 0.155);
  cylinder(elbow, cream, 0, -0.396, 0, 0.176, 0.042);
  const hand = group(elbow, 0, -0.54, 0);
  sphere(hand, skin, 0, -0.048, 0, 0.157, 0.208, 0.143);
  sphere(hand, warm, -s * 0.116, -0.018, 0.084, 0.076, 0.131, 0.075).rotation.z = -s * 0.29;
  for (let j = 0; j < 4; j++) {
    const finger = group(hand, (j - 1.5) * 0.069, -0.159, 0.007);
    finger.rotation.z = (j - 1.5) * 0.078;
    sphere(finger, skin, 0, -0.031, 0, 0.051, j === 1 ? 0.136 : j === 3 ? 0.094 : 0.118, 0.069);
  }
  const stripe = group(shoulder, s * 0.205, -0.166, 0, (s * pi) / 2);
  cylinder(stripe, navy, 0, 0, 0, 0.108, 0.036).rotation.x = pi / 2;
  star(stripe, cream, 0, 0, 0.027, 0.069, 5);
  batch(hand);
  batch(elbow);
  batch(shoulder);
  return { shoulder, elbow, hand };
}
function leg(parent, s) {
  const hip = group(parent, s * 0.231, -0.773, 0);
  sphere(hip, navy, 0, -0.291, 0, 0.249, 0.448, 0.268);
  const knee = group(hip, 0, -0.56, 0);
  sphere(knee, navy, 0, -0.24, 0, 0.222, 0.437, 0.239);
  cylinder(knee, ink, 0, -0.53, 0, 0.19, 0.154);
  cylinder(knee, cream, 0, -0.635, 0, 0.143, 0.13);
  const shoe = group(knee, 0, -0.746, 0.083, s * 0.078);
  box(shoe, cream, 0, -0.093, 0.074, 0.444, 0.145, 0.783, 0.07);
  box(shoe, '#ec822f', 0, -0.167, 0.073, 0.425, 0.055, 0.737, 0.024);
  box(shoe, cream, 0, 0.041, -0.081, 0.431, 0.32, 0.494, 0.112);
  sphere(shoe, cream, 0, 0, 0.229, 0.218, 0.135, 0.237);
  box(shoe, teal, 0, 0.023, -0.237, 0.439, 0.185, 0.171, 0.056);
  box(shoe, mint, 0, 0.101, 0.114, 0.22, 0.109, 0.261, 0.032).rotation.x = 0.5;
  for (let j = 0; j < 3; j++) {
    box(shoe, cream, 0, 0.175 - j * 0.032, 0.045 + j * 0.066, 0.271, 0.034, 0.038, 0.012);
    box(shoe, '#c25d25', 0, -0.193, j * 0.144, 0.312, 0.018, 0.039, 0.008);
  }
  star(shoe, teal, s * 0.219, 0.031, -0.021, 0.075, 5).rotation.y = (s * pi) / 2;
  batch(shoe);
  batch(knee);
  batch(hip);
  return { hip, knee, shoe };
}

// Local origin at the shoulders. Every limb is parented to its actual joint.
export function angelo(parent) {
  const actor = group(parent),
    body = group(actor, 0, 0.365, 0);
  const { head, eyes } = face(body);
  cylinder(body, skin, 0, 0.139, 0, 0.215, 0.47);
  sphere(body, mint, 0, -0.359, 0, 0.568, 0.639, 0.404);
  cylinder(body, teal, 0, -0.802, 0, 0.463, 0.165).scale.z = 0.79;
  cylinder(body, cream, 0, -0.822, 0, 0.468, 0.036).scale.z = 0.795;
  sphere(body, navy, 0, -0.929, -0.029, 0.456, 0.21, 0.31);
  sphere(body, teal, 0, 0.062, -0.135, 0.571, 0.244, 0.382);
  tube(body, teal, 0.018, [
    [0, 0.188, 0.14],
    [0, 0.054, 0.31],
    [0, -0.4, 0.408],
    [0, -0.788, 0.319],
  ]);
  box(body, gold, 0, -0.133, 0.401, 0.055, 0.119, 0.042, 0.012);
  for (const s of [-1, 1]) {
    tube(body, cream, 0.019, [
      [s * 0.175, 0.07, 0.244],
      [s * 0.149, -0.1, 0.365],
      [s * 0.163, -0.279, 0.403],
    ]);
    cylinder(body, gold, s * 0.163, -0.294, 0.404, 0.028, 0.065);
    tube(body, teal, 0.012, [
      [s * 0.348, -0.504, 0.305],
      [s * 0.28, -0.642, 0.307],
      [s * 0.253, -0.69, 0.294],
    ]);
  }
  const patch = group(body, 0.32, -0.313, 0.342, 0.61);
  star(patch, teal, 0, 0, 0, 0.115, 7, 0.43);
  const arms = [arm(body, -1), arm(body, 1)],
    legs = [leg(body, -1), leg(body, 1)];
  batch(body);
  // Tilt, body lean, head bearing, left/right shoulders, thighs and knees.
  const poses = [
    [0.21, -0.23, 0.14, -0.95, 2.19, -0.22, -0.97, 0.74, 0.88],
    [-0.13, 0.33, -0.24, -1.52, 0.67, -1.56, -1.58, 1.19, 1.29],
    [0.29, -0.49, 0.19, -1.14, 1.4, -0.85, 0.28, 0.61, 1.41],
    [-0.24, 0.45, -0.31, -1.78, 1.09, -0.14, -1.52, 1.09, 0.12],
    [-0.09, -0.31, 0.16, -1.17, 1.12, -1.34, -1.29, 1.64, 1.57],
    [0.28, -0.85, 0.18, -1.4, 2.25, -0.68, 0.07, 0.86, 0.92],
  ];
  return {
    actor,
    pose(i, u, arc, t, mx, my, wave, dance) {
      const [roll, yaw, turn, l, r, lh, rh, lk, rk] = poses[i].map(
        (v, j) => v + (poses[i + 1][j] - v) * u,
      );
      const beat = Math.sin(t * (dance ? 6 : 2.15));
      body.rotation.set(-0.085 + 0.038 * beat + arc * 0.29, yaw + arc * 0.38, roll + 0.032 * beat);
      head.rotation.set(
        0.032 + 0.053 * beat + 0.18 * my,
        turn + 0.36 * mx,
        -0.067 + 0.033 * Math.sin(t * 1.6) + 0.1 * beat * dance,
      );
      eyes.scale.y = 1 - 0.94 * Math.max(0, Math.cos(t * 1.58 - 2)) ** 170;
      arms.forEach(({ shoulder, elbow, hand }, j) => {
        const s = j ? 1 : -1;
        shoulder.rotation.set(
          -0.16 - 0.19 * Math.cos(t * 1.5 + j),
          0,
          (j ? r : l) + s * (0.09 * beat + arc * 0.59) + wave * (j ? 0.83 : 0),
        );
        elbow.rotation.set(-0.49 - 0.22 * Math.sin(t * 2 + j) - dance * 0.49, 0, s * 0.165);
        hand.rotation.z = 0.08 * Math.sin(t * 3) + wave * Math.cos(t * 17) * 0.64;
        const { hip, knee, shoe } = legs[j];
        hip.rotation.set(
          (j ? rh : lh) + s * (0.09 * beat + arc * 0.34),
          s * 0.11,
          s * (0.192 + 0.08 * beat + arc * 0.15),
        );
        knee.rotation.x = (j ? rk : lk) + 0.066 * beat;
        shoe.rotation.x = 0.11 * s + 0.11 * beat;
      });
    },
  };
}
