import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  TorusGeometry,
  IcosahedronGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Model coordinates are in room units, with Y up. Each wall has its own local frame.
export const pi = Math.PI;
export const walnut = '#814831',
  oak = '#d9995d',
  black = '#24232c',
  brass = '#e9ae50',
  ivory = '#fff3d5';
export function group(parent, x = 0, y = 0, z = 0, yaw = 0) {
  const g = new Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return g;
}
export function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'));
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const loader = new TextureLoader();
export function image(src) {
  return loader.loadAsync(src).then((tex) => {
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  });
}
export const flat = (options) => new MeshBasicMaterial(options);
const materials = new Map();
function add(parent, geometry, finish, x, y, z) {
  if (typeof finish === 'string') {
    if (!materials.has(finish))
      materials.set(finish, new MeshStandardMaterial({ color: finish, roughness: 0.77 }));
    finish = materials.get(finish);
  }
  const mesh = new Mesh(geometry, finish);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = !finish.isMeshBasicMaterial;
  parent.add(mesh);
  return mesh;
}
export function box(parent, finish, x, y, z, w, h, d, r = 0) {
  const geo = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d);
  return add(parent, geo, finish, x, y, z);
}
const unitSphere = new SphereGeometry(1, 20, 14);
export function sphere(parent, finish, x, y, z, w, h = w, d = w) {
  const mesh = add(parent, new BufferGeometry().copy(unitSphere), finish, x, y, z);
  mesh.scale.set(w, h, d);
  return mesh;
}
export function cylinder(parent, finish, x, y, z, r, h, bottom = r, n = 28) {
  return add(parent, new CylinderGeometry(r, bottom, h, n), finish, x, y, z);
}
export function ring(parent, finish, x, y, z, r, thickness) {
  return add(parent, new TorusGeometry(r, thickness, 8, 40), finish, x, y, z);
}
export function rod(parent, finish, r, a, b) {
  const v = new Vector3(...b).sub(new Vector3(...a));
  const center = new Vector3(...a).addScaledVector(v, 0.5);
  const mesh = cylinder(parent, finish, ...center, r, v.length(), r, 10);
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), v.normalize());
  return mesh;
}
export function print(parent, map, x, y, z, w, h) {
  return add(parent, new PlaneGeometry(w, h), flat({ map, transparent: true }), x, y, z);
}
function gradient(color) {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [t, a] of [
      [0, 0.92],
      [0.28, 0.66],
      [0.65, 0.21],
      [1, 0],
    ])
      g.addColorStop(t, 'rgba(' + color + ',' + a + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
const shade = gradient('41,14,7');
export const light = gradient('255,173,61');
export function shadow(parent, x, y, z, w, d, opacity = 0.55) {
  const plane = print(parent, shade, x, y + 0.005, z, w, d);
  plane.rotation.x = -pi / 2;
  plane.material.opacity = opacity;
  plane.material.depthWrite = false;
  return plane;
}

// Bake immobile objects into a few vertex-coloured meshes. Interactive groups,
// textures and piano keys keep separate transforms and materials.
export function batch(parent) {
  const objects = [];
  parent.traverse((m) => {
    if (m.isMesh && m.material.isMeshStandardMaterial && !m.userData.move) objects.push(m);
  });
  if (!objects.length) return;
  parent.updateWorldMatrix(true, true);
  const inv = parent.matrixWorld.clone().invert();
  const parts = objects.map((obj) => {
    // Preserve shared vertices instead of expanding every triangle. Each
    // primitive owns its geometry, so it can be transformed in place.
    const geo = obj.geometry;
    if (!geo.index)
      geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
    geo.applyMatrix4(inv.clone().multiply(obj.matrixWorld));
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) obj.material.color.toArray(colors, i);
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
    obj.removeFromParent();
    return geo;
  });
  const merged = mergeGeometries(parts);
  const mesh = add(
    parent,
    merged,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.79 }),
    0,
    0,
    0,
  );
  mesh.userData.move = true;
}

const leaves = ['#276947', '#408345', '#79a94a', '#205341', '#599240'];
export function plant(parent, x, y, z, size, pot = ivory) {
  const g = group(parent, x, y, z);
  g.scale.setScalar(size);
  shadow(g, 0, 0, 0, 1.06, 0.95);
  cylinder(g, pot, 0, 0.22, 0, 0.31, 0.44, 0.22);
  cylinder(g, pot, 0, 0.415, 0, 0.33, 0.09);
  cylinder(g, '#44302a', 0, 0.465, 0, 0.282, 0.012);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      r = 0.4 - i * 0.02,
      h = 0.53 + i * 0.055;
    const dx = r * Math.sin(a),
      dz = r * Math.cos(a);
    rod(g, '#457638', 0.012, [0, 0.46, 0], [dx, h, dz]);
    const leaf = sphere(g, leaves[i % 5], dx, h + 0.11, dz, 0.135, 0.293, 0.037);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.set(1.2 - i * 0.07, a, 0.12);
  }
}
export function books(parent, x, y, z, n, scale = 1) {
  const g = group(parent, x, y, z);
  g.scale.setScalar(scale);
  const colors = ['#cd4b2b', ivory, '#396466', '#e29f37', '#345174', '#ab553a', '#899f80'];
  let pos = 0;
  for (let i = 0; i < n; i++) {
    const h = 0.45 + ((i * 7) % 5) * 0.042,
      w = 0.075 + ((i * 3) % 4) * 0.014;
    const book = group(g, pos + w / 2, 0, 0);
    if (i === n - 1) book.rotation.z = -0.24;
    box(book, colors[i % 7], 0, h / 2, 0, w, h, 0.34, 0.009);
    box(book, i % 7 === 1 ? walnut : ivory, 0, h * 0.75, 0.17, w * 0.8, 0.017, 0.008);
    box(book, ivory, 0, h - 0.006, 0, w * 0.7, 0.015, 0.31);
    pos += w + 0.007;
  }
}

// A football is a truncated icosahedron. The original 12 vertices become pentagons.
export function football(parent, x, z, r) {
  const ball = group(parent, x, r + 0.015, z);
  const pos = new IcosahedronGeometry(1).attributes.position;
  const neighbors = new Map();
  const radius = new Vector3()
    .fromBufferAttribute(pos, 0)
    .lerp(new Vector3().fromBufferAttribute(pos, 1), 1 / 3)
    .length();
  const edge = (a, b) =>
    a
      .clone()
      .lerp(b, 1 / 3)
      .multiplyScalar(r / radius);
  function panel(points, color) {
    const center = points
      .reduce((p, q) => p.add(q), new Vector3())
      .divideScalar(points.length)
      .normalize()
      .multiplyScalar(r);
    const verts = [];
    for (let i = 0; i < points.length; i++)
      verts.push(...center, ...points[i], ...points[(i + 1) % points.length]);
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    add(ball, geo, color, 0, 0, 0);
  }
  for (let i = 0; i < pos.count; i += 3) {
    const tri = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(pos, i + j));
    const points = [];
    tri.forEach((a, k) => {
      const b = tri[(k + 1) % 3],
        key = a.toArray().join('/');
      if (!neighbors.has(key)) neighbors.set(key, [a, []]);
      neighbors.get(key)[1].push(edge(a, b));
      points.push(edge(a, b), edge(b, a));
    });
    panel(points, '#fffaf0');
  }
  for (const [axis, points] of neighbors.values()) {
    const u = points[0]
      .clone()
      .sub(axis.clone().multiplyScalar(axis.dot(points[0])))
      .normalize();
    const v = axis.clone().cross(u);
    const angle = (p) => Math.atan2(v.dot(p), u.dot(p));
    panel(
      points.sort((a, b) => angle(a) - angle(b)),
      black,
    );
  }
  ball.rotation.set(0.1, 0.23, 0.2);
  return ball;
}

export function terminal() {
  const map = paint(512, 300, (c) => {
    c.fillStyle = '#142632';
    c.fillRect(0, 0, 512, 300);
    c.fillStyle = '#273a42';
    c.fillRect(0, 0, 512, 29);
    ['#ff8366', '#ffca58', '#81cea0'].forEach((color, i) => {
      c.beginPath();
      c.arc(16 + i * 18, 15, 5, 0, 2 * pi);
      c.fillStyle = color;
      c.fill();
    });
    for (let i = 0; i < 11; i++) {
      let x = 33 + (i % 4) * 19;
      for (let j = 0; j < 2 + (i % 3); j++) {
        const w = 26 + (((i + 3) * 29 + j * 13) % 65);
        c.fillStyle = ['#d7f5ff', '#ff9a79', '#94d89e', '#87b3f3', '#ffc267'][(i + j) % 5];
        c.fillRect(x, 51 + 21 * i, w, 9);
        x += w + 11;
      }
    }
  });
  return map;
}
