import { DoubleSide, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import {
  pi,
  group,
  box,
  cylinder,
  sphere,
  rod,
  plant,
  print,
  paint,
  light,
  shadow,
  flat,
  batch,
  ivory,
  walnut,
} from './objects.js';

// Proportions inferred from the matching single beds, doorway view and desk photo.
// The window is at -Z. All navigation stays between the two inner panels.
const birch = '#e7b882',
  edge = '#bd885a',
  white = '#fff6e5',
  linen = '#fff9ef';
function lightPool(parent, x, y, z, w, h) {
  const halo = print(parent, light, x, y, z, w, h);
  halo.material.depthWrite = false;
  halo.material.opacity = 0.44;
}

function bed(parent, side) {
  const bed = group(parent, side * 2.16, 0, 1.88);
  const cover = side === 1 ? '#397665' : '#47627f';
  // Frame, headboard, aisle divider and matching wooden pegs.
  shadow(bed, 0, 0.046, 0, 3.44, 5.88, 0.85);
  for (const s of [-1, 1]) {
    for (const z of [-1.85, 1.85]) cylinder(bed, edge, s * 0.82, 0.226, z, 0.075, 0.39);
    box(bed, birch, s * 0.94, 0.405, 0, 0.102, 0.264, 4.21, 0.026);
  }
  box(bed, edge, 0, 0.406, 0, 1.84, 0.198, 4.18, 0.025);
  box(bed, birch, 0, 1.176, -2.122, 2.06, 2.286, 0.15, 0.024);
  const panel = group(bed, -side * 1.022, 0, 0);
  box(panel, birch, 0, 1.142, 0, 0.133, 2.2, 4.39, 0.018);
  box(panel, '#f3ce9b', 0, 2.24, 0, 0.16, 0.043, 4.39, 0.014);
  for (let k = 0; k < 4; k++) {
    const z = -1.96 + k * 1.26;
    box(panel, edge, -side * 0.113, 2.087, z, 0.14, 0.06, 0.056, 0.012);
    box(panel, birch, -side * 0.18, 2.106, z, 0.043, 0.109, 0.083, 0.01);
  }
  for (const y of [0.49, 1.86]) {
    box(panel, edge, 0, y, 2.214, 0.134, 0.152, 0.047, 0.007);
    box(panel, birch, 0, y, 2.25, 0.07, 0.22, 0.038, 0.007);
  }
  // Puffy pillows, folded quilts and a striped throw across the foot.
  box(bed, '#e1d5be', 0, 0.633, 0, 1.946, 0.329, 4.12, 0.149);
  box(bed, linen, 0, 0.794, 0, 1.933, 0.184, 4.128, 0.09);
  const pillow = box(bed, white, 0.024 * side, 1, -1.58, 1.37, 0.297, 0.83, 0.147);
  pillow.rotation.set(0.164, 0.054 * side, -0.03 * side);
  sphere(bed, white, 0, 1.078, -1.58, 0.61, 0.113, 0.35);
  box(bed, '#f7ecdb', 0, 0.898, 0.439, 1.935, 0.285, 3.32, 0.137);
  box(bed, linen, 0, 1.009, -0.969, 1.94, 0.212, 0.452, 0.105).rotation.x = 0.045;
  for (let j = -2; j <= 2; j++) {
    const fold = sphere(
      bed,
      '#f7ecdb',
      j * 0.375,
      1.012,
      0.147,
      0.218,
      0.059 + 0.012 * Math.cos(j * 4),
      1.058,
    );
    fold.rotation.y = 0.034 * j;
  }
  box(bed, cover, 0, 1.049, 1.584, 1.955, 0.12, 0.864, 0.059);
  for (const s of [-1, 1])
    for (const d of [0.266, 0.322]) box(bed, ivory, 0, 1.112, 1.584 + s * d, 1.924, 0.009, 0.024);
  const lamp = group(bed, 0.727 * side, 1.778, -2.018);
  box(lamp, white, 0, 0, 0, 0.18, 0.249, 0.068, 0.026);
  const shade = group(lamp, -0.053 * side, 0, 0.108);
  shade.rotation.set(-0.75, 0, -0.55 * side);
  cylinder(shade, '#f3e3cc', 0, 0, 0, 0.087, 0.22, 0.126);
  cylinder(shade, flat({ color: '#fff9c7' }), 0, -0.113, 0, 0.115, 0.015);
  lightPool(lamp, -0.11 * side, -0.148, 0.19, 1.05, 1.16);
  rod(lamp, white, 0.013, [0, -0.112, 0.032], [0.068 * side, -0.88, 0.05]);
}

function curtains(parent) {
  // Ripple the fabric in depth, with a scalloped lower edge and two tiebacks.
  for (const s of [-1, 1]) {
    const cloth = new PlaneGeometry(0.625, 3.32, 40, 20);
    const pos = cloth.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        fold = Math.sin(38 * x);
      const pinch = Math.exp(-3.4 * (y + 0.294) ** 2);
      pos.setXYZ(
        i,
        x * (1 - 0.5 * pinch) + s * 0.135 * pinch,
        y + 0.037 * fold,
        0.067 * fold * (1 - 0.59 * pinch) + 0.08 * pinch,
      );
    }
    cloth.computeVertexNormals();
    const fabric = new Mesh(
      cloth,
      new MeshStandardMaterial({ color: '#dfcec2', side: DoubleSide }),
    );
    fabric.position.set(s * 1.95, 0, 0.24);
    fabric.receiveShadow = true;
    parent.add(fabric);
    box(parent, '#b89063', s * 2.09, -0.296, 0.324, 0.362, 0.105, 0.118, 0.029);
  }
}

function windowWall(parent, art) {
  box(parent, '#f8efda', 0, 2.394, -4.565, 6.6, 4.78, 0.16, 0.031);
  box(parent, white, 0, 4.47, -4.443, 6.55, 0.592, 0.41, 0.028);
  const window = group(parent, -0.554, 2.411, -4.451);
  box(window, '#b6ab99', 0, 0, 0, 4.366, 3.514, 0.088, 0.014);
  const city = print(window, art.city, 0, 0, 0.064, 4.254, 3.398);
  for (const s of [-1, 1]) {
    box(window, white, s * 2.127, 0, 0.11, 0.107, 3.48, 0.11, 0.017);
    box(window, white, 0, s * 1.701, 0.11, 4.342, 0.092, 0.135, 0.013);
  }
  box(window, white, 0, 0, 0.126, 0.066, 3.408, 0.087);
  box(window, white, 0, -0.839, 0.136, 4.242, 0.057, 0.109);
  rod(window, edge, 0.036, [-2.291, 1.718, 0.262], [2.291, 1.718, 0.262]);
  curtains(window);
  const unit = group(parent, 0.87, 4.274, -4.03);
  box(unit, '#fffbeb', 0, 0, 0, 1.98, 0.662, 0.477, 0.099);
  box(unit, '#afa999', 0, -0.202, 0.23, 1.79, 0.139, 0.06, 0.012);
  for (let i = 0; i < 3; i++)
    box(unit, white, 0, -0.24 + i * 0.054, 0.269, 1.7, 0.016, 0.088).rotation.x = 0.3;
  sphere(unit, flat({ color: '#83e5c6' }), 0.783, -0.025, 0.239, 0.021);
  rod(unit, white, 0.049, [0.924, -0.098, 0], [1.19, -0.267, -0.152]);
  rod(unit, white, 0.049, [1.19, -0.267, -0.152], [1.19, -0.636, -0.321]);
  box(unit, white, 1.19, -0.636, -0.36, 0.226, 0.225, 0.12, 0.066);
  return city;
}
function sideWall(parent, side) {
  const wall = group(parent, side * 3.214, 0, 0, (-side * pi) / 2);
  box(wall, side > 0 ? '#84a796' : '#fff5e4', 0, 2.395, 0, 9.128, 4.78, 0.166, 0.024);
  box(wall, white, 0, 4.56, 0.106, 9.158, 0.456, 0.281, 0.018);
  box(wall, edge, 0, 0.137, 0.111, 9.09, 0.16, 0.064);
  if (side > 0) {
    const poster = group(wall, -1.663, 2.96, 0.155);
    box(poster, edge, 0, 0, 0, 1.07, 1.493, 0.107, 0.02);
    box(poster, ivory, 0, 0, 0.06, 0.977, 1.397, 0.032);
    const ink = paint(256, 360, (c) => {
      c.fillStyle = '#f9edcf';
      c.fillRect(0, 0, 256, 360);
      c.fillStyle = '#f77547';
      c.beginPath();
      c.arc(129, 119, 81, 0, pi * 2);
      c.fill();
      c.fillStyle = '#194445';
      c.beginPath();
      c.moveTo(0, 280);
      c.lineTo(129, 141);
      c.lineTo(256, 280);
      c.fill();
      c.fillStyle = '#fff9e7';
      c.beginPath();
      c.moveTo(98, 174);
      c.lineTo(129, 141);
      c.lineTo(158, 173);
      c.fill();
      c.fillStyle = '#194445';
      c.font = 'bold 26px monospace';
      c.textAlign = 'center';
      c.fillText('T O K Y O', 128, 327);
    });
    print(poster, ink, 0, 0, 0.082, 0.948, 1.363);
  }
  batch(wall);
  return wall;
}

export function room(model, art) {
  const g = group(model);
  box(g, walnut, 0, -0.18, 0, 6.64, 0.335, 9.31, 0.081);
  box(g, edge, 0, -0.055, 0, 6.63, 0.085, 9.287, 0.026);
  box(g, '#bba896', 0, 0.003, 0, 6.449, 0.077, 9.098, 0.026);
  for (const s of [-1, 1]) bed(g, s);
  const city = windowWall(g, art);
  const sides = [sideWall(g, -1), sideWall(g, 1)];
  // Continuous work surface and two under-counter fridge cabinets.
  box(g, birch, 0, 1.016, -3.812, 6.278, 0.107, 1.287, 0.021);
  box(g, '#f4d3a3', 0, 1.071, -3.812, 6.28, 0.02, 1.291, 0.009);
  for (const s of [-1, 1]) {
    box(g, edge, s * 3.042, 0.555, -3.827, 0.113, 1, 1.218, 0.013);
    box(g, edge, s * 0.448, 0.513, -3.877, 0.88, 0.924, 1.017, 0.019);
    box(g, white, s * 0.448, 0.458, -3.332, 0.791, 0.751, 0.168, 0.046);
    box(g, '#ded7c5', s * 0.448, 0.817, -3.231, 0.74, 0.054, 0.041, 0.012);
    box(g, walnut, s * 2.601, 1.006, -3.154, 0.461, 0.072, 0.03, 0.012);
  }
  plant(g, -0.089, 1.092, -3.607, 0.415, '#ac532d');
  // Reading lamp between the window and left bed.
  const lamp = group(g, -2.795, 0, -0.7);
  cylinder(lamp, edge, 0, 0.085, 0, 0.266, 0.077);
  cylinder(lamp, edge, 0, 1.312, 0, 0.032, 2.52);
  cylinder(lamp, '#ffdc9e', 0, 2.584, 0, 0.28, 0.481, 0.334);
  lightPool(lamp, 0, 2.522, 0.27, 1.461, 1.512);
  const rail = group(model, 0, 4.284, 3.114);
  rod(rail, walnut, 0.033, [-3.17, 0, 0], [3.17, 0, 0]);
  for (const s of [-1, 1]) {
    rod(rail, edge, 0.021, [s * 1.9, 0, 0], [s * 1.9, 0.46, 0]);
    for (let j = 0; j < 4; j++) {
      const hanger = group(rail, s * (2.364 + j * 0.157), 0, 0, s * 1.16);
      rod(hanger, edge, 0.019, [0, 0, 0], [0, -0.164, 0]);
      for (const q of [-1, 1]) rod(hanger, edge, 0.027, [0, -0.164, 0], [q * 0.399, -0.36, 0]);
      rod(hanger, edge, 0.021, [-0.399, -0.36, 0], [0.399, -0.36, 0]);
    }
  }
  box(rail, white, 0, 0.497, -3.114, 6.594, 0.094, 9.174);
  batch(lamp);
  batch(rail);
  rail.traverse((mesh) => {
    mesh.castShadow = false;
  });
  batch(g);
  return { city, sides, rail, lamp };
}
