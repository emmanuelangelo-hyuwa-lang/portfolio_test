import {
  Mesh,
  MeshBasicMaterial,
  CylinderGeometry,
  DoubleSide,
  Color,
  Sprite,
  SpriteMaterial,
  AdditiveBlending,
} from 'three';
import {
  pi,
  box,
  rod,
  ring,
  sphere,
  cylinder,
  group,
  black,
  brass,
  ivory,
  walnut,
  flat,
  batch,
  light,
  paint,
} from './objects.js';

const hull = '#185d5b',
  navy = '#16383d',
  copper = '#bd6538',
  trim = '#f3be67',
  coral = '#cf4c2a';

// Twin counter-rotating lift fans, mounted on opposite corners of the deck.
function fan(parent, side) {
  const mount = group(parent, side * 3.12, 0, -side * 3.12);
  mount.scale.set(1, 0.91, 0.72);
  for (const direction of [-1, 1]) {
    rod(
      mount,
      navy,
      0.087,
      [side * (-1 + direction * 0.42), -0.55, side * (1.33 + direction * 0.42)],
      [0, 0.13, 0],
    );
    rod(
      mount,
      brass,
      0.035,
      [side * (-1 + direction * 0.42), -0.21, side * (1.33 + direction * 0.42)],
      [0, 0.25, 0],
    );
  }
  cylinder(mount, navy, 0, 0, 0, 0.28, 0.54, 0.2);
  cylinder(mount, copper, 0, 0.24, 0, 0.31, 0.105);
  for (let i = 0; i < 6; i++) {
    const brace = group(mount, 0, 0.19, 0, (i * pi) / 3);
    box(brace, navy, 0.59, 0, 0, 1, 0.076, 0.105, 0.018);
    box(brace, copper, 1.045, 0.1, 0, 0.13, 0.36, 0.16, 0.02);
  }
  for (const y of [0.195, 0.385, 0.475]) {
    ring(mount, y === 0.385 ? navy : trim, 0, y, 0, 1.04, y === 0.385 ? 0.099 : 0.048).rotation.x =
      pi / 2;
  }
  const axle = group(mount, 0, 0.405, 0);
  for (let i = 0; i < 5; i++) {
    const blade = group(axle, 0, 0, 0, (i * pi * 2) / 5);
    blade.rotation.x = -0.22 * side;
    box(blade, '#974326', 0.552, 0, 0, 0.809, 0.056, 0.222, 0.028);
    box(blade, ivory, 0.836, 0, 0, 0.065, 0.058, 0.226, 0.012);
  }
  cylinder(axle, navy, 0, 0, 0, 0.23, 0.13, 0.26);
  sphere(axle, trim, 0, 0.058, 0, 0.185, 0.15, 0.185);
  batch(axle);
  return axle;
}

function vine(parent, x, y, z, n, phase) {
  let a = [x, y, z];
  const green = ['#45853d', '#1a6145', '#8bb34d', '#337b40'];
  for (let i = 0; i < n; i++) {
    const dx = Math.sin(i * 0.86 + phase);
    const b = [x + dx * 0.094, y - 0.112 * (i + 1), z + 0.047 * Math.cos(i * 0.63)];
    rod(parent, green[1], 0.012, a, b);
    const leaf = sphere(
      parent,
      green[(i + phase) % 4],
      b[0] + (i % 2 ? 0.056 : -0.059),
      b[1],
      b[2] + 0.045,
      0.079,
      0.144,
      0.043,
    );
    leaf.rotation.set(0.4, dx * 0.55, i % 2 ? 0.61 : -0.68);
    a = b;
  }
}
function pennant(parent) {
  const mast = group(parent, -2.67, 3.91, 2.34);
  mast.scale.set(0.8, 0.87, 0.71);
  cylinder(mast, navy, 0, 0.72, 0, 0.032, 1.44);
  cylinder(mast, copper, 0, 0.12, 0, 0.096, 0.4);
  sphere(mast, trim, 0, 1.44, 0, 0.072);
  const flag = group(mast, 0, 1.34, 0, 0.765);
  rod(flag, walnut, 0.011, [0, 0, 0], [-0.27, 0.14, 0]);
  rod(flag, walnut, 0.011, [0, 0, 0], [-0.27, -0.26, 0]);
  const fabric = new CylinderGeometry(0.215, 0.105, 1.25, 12, 20, true);
  const stripes = paint(32, 160, (c) => {
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? ivory : coral;
      c.fillRect(0, i * 32, 32, 32);
    }
  });
  const sock = new Mesh(fabric, new MeshBasicMaterial({ map: stripes, side: DoubleSide }));
  sock.rotation.z = -pi / 2;
  sock.position.set(-0.895, -0.06, 0);
  flag.add(sock);
  const pos = fabric.attributes.position,
    rest = pos.array.slice();
  return (t) => {
    for (let i = 0; i < pos.count; i++) {
      const u = 0.625 - rest[3 * i + 1];
      pos.setX(i, rest[3 * i] + u * (0.056 * Math.sin(7 * u - 4 * t) + 0.088));
      pos.setZ(i, rest[3 * i + 2] + u * 0.159 * Math.cos(5 * u - 3 * t));
    }
    pos.needsUpdate = true;
  };
}
function bulb(g, x, y, z, r) {
  const shell = flat({ color: '#ffefbc' });
  const glass = sphere(g, shell, x, y, z, r, r * 1.27, r);
  const glow = new Sprite(
    new SpriteMaterial({
      map: light,
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  glow.scale.setScalar(r * 8);
  glow.position.set(x, y, z + 0.075);
  glow.raycast = () => {};
  g.add(glow);
  return (night) => {
    glass.material.color.set(night ? '#fff1b9' : '#ffda8b');
    glow.material.opacity = night ? 0.76 : 0.19;
  };
}
function hullDetails(parent, lights) {
  // Enamel trim, portholes, intake slats and rivets on the two visible faces.
  for (const a of [0, pi / 2]) {
    const side = group(parent, 0, 0, 0, a);
    box(side, hull, 0, -0.627, 2.54, 5.32, 0.594, 0.257, 0.085);
    box(side, trim, 0, -0.39, 2.674, 5.44, 0.067, 0.052, 0.018);
    box(side, copper, 0, -0.906, 2.616, 5.33, 0.088, 0.106, 0.022);
    for (let i = -3; i <= 3; i++)
      box(side, navy, i * 0.153, -0.646, 2.687, 0.085, 0.35, 0.053, 0.021).rotation.z = -0.24;
    for (const s of [-1, 1]) {
      const x = s * 1.15;
      ring(side, trim, x, -0.639, 2.683, 0.177, 0.044);
      sphere(side, navy, x, -0.639, 2.692, 0.153, 0.153, 0.043);
      lights.push(bulb(side, x, -0.64, 2.726, 0.088));
      for (let j = 0; j < 3; j++) sphere(side, brass, s * (1.67 + j * 0.31), -0.643, 2.685, 0.039);
      box(side, navy, 2.49 * s, -0.617, 2.694, 0.151, 0.62, 0.078, 0.035);
    }
    for (let i = 0; i < 3; i++) vine(side, -2.28 + i * 0.19, -0.112, 2.825, [5, 9, 6][i], i);
    vine(side, 1.97, -0.125, 2.83, 6, 3);
    vine(side, 2.2, -0.12, 2.83, 4, 4);
    // Small port and starboard lanterns on the corner posts.
    const x = a === 0 ? 2.69 : -2.69;
    box(side, walnut, x, 3.78, -2.29, 0.127, 0.105, 0.788, 0.02);
    rod(side, black, 0.017, [x, 3.75, -1.99], [x, 3.48, -1.99]);
    cylinder(side, navy, x, 3.44, -1.99, 0.137, 0.082);
    cylinder(side, navy, x, 2.978, -1.99, 0.133, 0.084);
    lights.push(bulb(side, x, 3.21, -1.99, 0.18));
    for (const dy of [-0.142, 0.142])
      ring(side, coral, x, 3.21 + dy, -1.99, 0.149, 0.018).rotation.x = pi / 2;
  }
}
export function airship(scene) {
  const ship = group(scene);
  ship.scale.set(1.18, 1.2, 1.65);
  const lights = [];
  box(ship, navy, 0, -0.592, 0, 5.27, 0.59, 5.27, 0.152);
  box(ship, navy, 0, -0.929, 0, 4.84, 0.33, 4.84, 0.15);
  box(ship, copper, 0, -1.094, 0, 4.14, 0.176, 4.14, 0.081);
  cylinder(ship, navy, 0, -1.33, 0, 1.997, 0.509, 1.41, 28);
  cylinder(ship, trim, 0, -1.551, 0, 1.57, 0.11, 1.51);
  cylinder(ship, hull, 0, -1.67, 0, 1.41, 0.25, 1.15);
  cylinder(ship, brass, 0, -1.83, 0, 1.13, 0.119, 0.995);
  cylinder(ship, navy, 0, -1.94, 0, 0.91, 0.153, 0.8);
  const jets = flat({ color: '#affff2' }),
    jetTint = new Color('#87f8ec');
  cylinder(ship, jets, 0, -1.99, 0, 0.78, 0.19, 0.61);
  for (let i = 0; i < 16; i++) {
    const band = group(ship, 0, 0, 0, (i * pi) / 8);
    rod(band, copper, 0.052, [0, -1.15, 1.98], [0, -1.547, 1.515]);
  }
  hullDetails(ship, lights);
  const starboard = fan(ship, 1),
    port = fan(ship, -1);
  const jetsGlow = [];
  for (const side of [-1, 1]) {
    const jet = group(ship, side * 3.12, -0.26, -side * 3.12);
    cylinder(jet, copper, 0, -0.027, 0, 0.23, 0.087, 0.175);
    cylinder(jet, jets, 0, -0.084, 0, 0.165, 0.074, 0.146);
    const plume = new Sprite(
      new SpriteMaterial({
        map: light,
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    plume.position.y = -0.32;
    plume.raycast = () => {};
    jet.add(plume);
    jetsGlow.push(plume);
  }
  const flag = pennant(ship);
  for (const yaw of [0, pi / 2]) {
    const garland = group(ship, 0, 0, 0, yaw);
    let prev;
    for (let i = 0; i <= 20; i++) {
      const x = i * 0.257 - 2.57,
        y = 4.03 - 0.24 * Math.sin((i * pi) / 20),
        z = -2.505;
      if (prev) rod(garland, navy, 0.012, prev, [x, y, z]);
      prev = [x, y, z];
      if (i % 2) {
        cylinder(garland, navy, x, y - 0.037, z, 0.031, 0.078);
        lights.push(bulb(garland, x, y - 0.11, z, 0.053));
      }
    }
  }
  const aerial = group(ship, 2.46, 3.93, -2.62);
  cylinder(aerial, navy, 0, 0.515, 0, 0.024, 1.04);
  for (let i = 0; i < 4; i++)
    rod(
      aerial,
      navy,
      0.017,
      [-0.195 - i * 0.034, 0.9 - i * 0.13, 0],
      [0.195 + i * 0.034, 0.9 - i * 0.13, 0],
    );
  lights.push(bulb(aerial, 0, 1.06, 0, 0.046));
  batch(ship);
  ship.traverse((mesh) => {
    mesh.castShadow = false;
  });
  return {
    lights(night) {
      for (const set of lights) set(night);
    },
    animate(t) {
      for (const plume of jetsGlow) plume.scale.set(0.69, 1.74 + 0.19 * Math.sin(t * 9), 1);
      port.rotation.y = t * 4.75;
      starboard.rotation.y = -t * 4.75;
      flag(t);
      jets.color.copy(jetTint).multiplyScalar(1.13 + 0.34 * Math.sin(t * 3));
    },
  };
}
