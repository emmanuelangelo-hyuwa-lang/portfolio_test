import {
  CatmullRomCurve3,
  Vector3,
  TubeGeometry,
  Mesh,
  MeshStandardMaterial,
  Shape,
  ExtrudeGeometry,
  Color,
  SphereGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Quaternion,
} from 'three';
export {
  group,
  box,
  cylinder,
  sphere,
  ring,
  batch,
  paint,
  print,
  pi,
  flat,
  rod,
} from '../studio/objects.js';

const colors = new Map();
export function mesh(parent, shape, color, x = 0, y = 0, z = 0) {
  if (typeof color === 'string') {
    if (!colors.has(color)) colors.set(color, new MeshStandardMaterial({ color }));
    color = colors.get(color);
  }
  const m = new Mesh(shape, color);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
export function tube(parent, color, r, points, segments = 18) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  return mesh(parent, new TubeGeometry(curve, segments, r, 8), color);
}
// Flattening the star's faces and rounding the edge gives a candy-like highlight.
export function star(parent, color, x, y, z, size, points = 4, ratio = 0.36) {
  const shape = new Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points;
    const r = i % 2 ? ratio : 1;
    shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
  }
  shape.closePath();
  const geo = new ExtrudeGeometry(shape, {
    depth: 0.15,
    bevelThickness: 0.1,
    bevelSize: 0.085,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -0.075);
  const obj = mesh(parent, geo, color, x, y, z);
  obj.scale.setScalar(size);
  return obj;
}
// A single coloured mesh of tight curls, graduated towards the temples.
export function curls(parent) {
  const base = new SphereGeometry(1, 9, 7);
  const pos = [],
    normals = [],
    indices = [],
    colors = [];
  const v = new Vector3(),
    scale = new Vector3(),
    q = new Quaternion();
  let seed = 137;
  const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 560; i++) {
    const phi = i * 2.39996;
    const y = 1 - ((i + 0.5) / 560) * 1.48;
    const s = Math.sqrt(1 - y * y),
      x = s * Math.sin(phi),
      z = s * Math.cos(phi);
    if (y < -0.07 + Math.max(0, z) * 0.315 - Math.max(0, -z) * 0.5) continue;
    const r = (0.074 + 0.039 * noise()) * (y < 0.146 ? 0.83 : 1);
    scale.set(r, r * (1.1 + 0.53 * noise()), r);
    const center = new Vector3(0.817 * x, 0.39 + 0.651 * y, 0.824 * z - 0.062);
    q.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(x, y, z));
    const color = new Color(
      ['#17111c', '#221625', '#2c1b24', '#231729', '#18131e'][Math.floor(noise() * 5)],
    );
    const offset = pos.length / 3;
    for (let j = 0; j < base.attributes.position.count; j++) {
      v.fromBufferAttribute(base.attributes.position, j)
        .multiply(scale)
        .applyQuaternion(q)
        .add(center);
      pos.push(v.x, v.y, v.z);
      v.sub(center).normalize();
      normals.push(v.x, v.y, v.z);
      colors.push(color.r, color.g, color.b);
    }
    for (const j of base.index.array) indices.push(offset + j);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  mesh(
    parent,
    geo,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.83 }),
  ).userData.move = true;
}

// A continuous profile keeps the cheek and jaw normals smooth as the head turns.
export function complexion(parent, tone) {
  const surface = new SphereGeometry(1, 64, 48);
  const positions = surface.attributes.position,
    colors = [];
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      y = positions.getY(i),
      z = positions.getZ(i);
    const jaw = Math.max(0, -y);
    const cheek = Math.exp(-((x * x - 0.26) ** 2 / 0.028 + (y + 0.19) ** 2 / 0.029));
    positions.setXYZ(
      i,
      x * (0.829 + jaw * 0.061),
      y * 0.913,
      z * (0.791 + 0.135 * jaw * jaw) + 0.118 * jaw ** 1.5,
    );
    const color = new Color(tone).lerp(new Color('#bb5634'), 0.59 * cheek);
    const shade = 1 - 0.41 * Math.max(0, Math.min(1, (y - 0.18) / 0.38)) - 0.22 * jaw ** 4;
    color.multiplyScalar(shade);
    colors.push(color.r, color.g, color.b);
  }
  surface.computeVertexNormals();
  surface.setAttribute('color', new Float32BufferAttribute(colors, 3));
  const face = mesh(
    parent,
    surface,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
  );
  face.userData.move = true;
}
