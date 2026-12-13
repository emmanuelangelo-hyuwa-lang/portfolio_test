import {
  CatmullRomCurve3,
  Vector3,
  TubeGeometry,
  Mesh,
  MeshStandardMaterial,
  Shape,
  ExtrudeGeometry,
  BufferGeometry,
  Float32BufferAttribute,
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

// A stack of elliptical cross sections. Keep a shared normal at the seam.
export function profile(rows, sides = 40, sculpt) {
  const pos = [],
    uv = [],
    indices = [],
    colors = [];
  for (let j = 0; j < rows.length; j++) {
    const [y, rx, rz, center = 0] = rows[j];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * 2 * Math.PI;
      const x = Math.sin(a) * rx,
        z = center + Math.cos(a) * rz;
      if (sculpt) {
        const [depth, color] = sculpt(x, y, z, a);
        pos.push(x, y, depth);
        colors.push(color.r, color.g, color.b);
      } else pos.push(x, y, z);
      uv.push(k / sides, j / (rows.length - 1));
      if (!j) continue;
      const l = j * sides + k,
        r = j * sides + ((k + 1) % sides);
      indices.push(l - sides, r - sides, l, l, r - sides, r);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  if (sculpt) geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
