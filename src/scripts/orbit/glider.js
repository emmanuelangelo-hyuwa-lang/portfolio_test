import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  DoubleSide,
  MathUtils,
} from 'three';
import { group, mesh, star, tube, batch, pi } from './forms.js';

// The football chapter folds into a paper glider, then opens into a notebook.
// All travel is a function of scroll, including the banking and contrails.
function fold(parent, points, color) {
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
  geo.computeVertexNormals();
  const wing = mesh(
    parent,
    geo,
    new MeshStandardMaterial({ color, side: DoubleSide, roughness: 0.84 }),
  );
  wing.userData.move = true;
}

function plane(parent) {
  const paper = group(parent);
  const tip = [-2.791, 0.128, 0.012];
  for (const s of [-1, 1]) {
    const root = [1.69, -0.147, s * 0.288],
      tail = [2.404, 0.364, s * 1.671];
    fold(paper, [tip, root, tail], s < 0 ? '#ffe3aa' : '#fff8d9');
    fold(paper, [tip, root, [1.51, -0.864, 0]], s < 0 ? '#e57846' : '#ffaf65');
    fold(paper, [[1.487, 0.234, 1.413 * s], tail, [2.19, 0.214, 1.28 * s]], '#ff6429');
    tube(paper, '#ea6b43', 0.019, [tip, tail], 1);
  }
  batch(paper);
  return paper;
}
export function glider(parent) {
  const rig = group(parent);
  const kite = plane(rig);
  const flock = [plane(rig), plane(rig), plane(rig)];
  const wind = group(rig);
  for (let i = 0; i < 43; i++) {
    const a = i * 0.145;
    const point = (t) => [
      1.485 + t * 1.167,
      0.378 * Math.sin(t * 1.28) - 0.287 + 0.526 * Math.cos(t),
      -0.228 - t * 0.42,
    ];
    tube(wind, '#fff2c1', 0.021, [point(a), point(a + 0.079)], 2);
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 2.399;
    star(
      wind,
      i % 2 ? '#ffc243' : '#fff7c3',
      Math.cos(a) * 3.6,
      2.142 * Math.sin(a),
      -0.92,
      0.062 + 0.038 * (i % 4),
      4,
    );
  }
  batch(wind);
  return ({ p, t, wide, mobile }) => {
    const flight = MathUtils.smoothstep(p, 3.27, 3.79);
    const wideShot = Math.sin(pi * flight);
    rig.visible = wideShot > 0.002;
    if (!rig.visible) return;
    const wing = mobile ? 0.813 : 1.197;
    const zoom = wing * wideShot;
    const x = (0.51 - flight) * wide * 0.94;
    const y = -0.535 + Math.sin(flight * 2 * pi) * 0.943;
    const bank = 0.332 * Math.sin(flight * pi * 2 - 0.68) - 0.193;
    rig.position.set(x, y, 1.83 * wideShot);
    rig.scale.setScalar(zoom);
    rig.rotation.z = bank;
    kite.rotation.set(0.469, -0.381 + 0.97 * (flight - 0.5), 0.046);
    flock.forEach((bird, j) => {
      bird.rotation.set(0.416, j * 0.479, Math.sin(t + j) * 0.381);
      bird.position.set(
        (j - 1) * 3.52 + Math.cos(j) * 0.206,
        j === 1 ? -1.572 : 1.948 + 0.172 * Math.sin(t + j),
        -2.83 + j * 0.31,
      );
      bird.scale.setScalar(0.236 + 0.05 * j);
    });
  };
}
