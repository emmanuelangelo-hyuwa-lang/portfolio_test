import { Color, MeshBasicMaterial, InstancedMesh, BoxGeometry, Object3D } from 'three';
import { group, star, ring, batch, pi } from './forms.js';

// Repeating a silhouette at different depths makes a tunnel. Each ring passes
// the viewer at a specific scroll position, so the trip works in reverse too.
export function transit(scene) {
  const rig = group(scene);
  const rings = Array.from({ length: 7 }, (_, i) => {
    const layer = group(rig);
    const rim = new MeshBasicMaterial({ transparent: true, depthWrite: false });
    const r = ring(layer, rim, 0, 0, 0, 3.66, i % 3 === 0 ? 0.064 : 0.018);
    r.geometry.center();
    return { layer, rim };
  });
  const fliers = group(rig);
  for (let i = 0; i < 24; i++) {
    const a = i * 2.399;
    const r = 2.46 + Math.sin(i * 36) * 0.864;
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    star(
      fliers,
      ['#ffd054', '#fff5da', '#ac8aff', '#66efcd'][i % 4],
      x,
      y,
      (i % 7) * 1.48 - 5,
      0.061 + 0.112 * (i % 3),
      i % 2 ? 5 : 4,
      0.43,
    ).rotation.set(i * 0.24, 0.25, a);
  }
  batch(fliers);
  const lines = new InstancedMesh(
    new BoxGeometry(),
    new MeshBasicMaterial({ color: '#fffee4', transparent: true, depthWrite: false }),
    64,
  );
  const dummy = new Object3D();
  lines.frustumCulled = false;
  rig.add(lines);
  const colors = ['#ffca53', '#ccaaff', '#9ffff1', '#ffba79', '#fff0b2'].map((c) => new Color(c));
  return ({ i, u, arc, t }) => {
    rig.visible = arc > 0.08 && i !== 1;
    if (!rig.visible) return;
    fliers.visible = i === 0 || i === 4;
    rings.forEach(({ layer }) => (layer.visible = i === 0 || i === 4));
    const intensity = arc ** 2;
    rig.rotation.z = (i % 2 ? -1 : 1) * u * 0.77;
    rings.forEach(({ layer, rim }, j) => {
      const depth = (j * 0.193 + u * 1.4) % 1;
      const radius = depth * 1.46 + 0.361;
      layer.position.set(
        Math.cos(u * 2 * pi + j * 0.29) * 0.98,
        Math.sin(u * 2 * pi + j * 0.29) * 0.61,
        depth * 14 - 6,
      );
      layer.rotation.set(
        0.43 * Math.sin(u * 3.9 + j * 0.23),
        0.38 * Math.cos(u * 3 + j * 0.22),
        j * 0.34 + u * 2,
      );
      layer.scale.setScalar(radius);
      rim.color.copy(colors[i]);
      rim.opacity = 0.81 * intensity * Math.sin(pi * depth);
    });
    fliers.position.z = (u - 0.5) * 8;
    fliers.scale.setScalar(intensity);
    fliers.rotation.z = t * 0.22 + u * 1.92;
    lines.material.opacity = 0.624 * intensity;
    for (let j = 0; j < lines.count; j++) {
      const a = j * 2.399 + u * 0.14;
      const r = (j * 0.379 + u * 0.63) % 1;
      const dist = 2.43 + r * 5;
      dummy.position.set(Math.cos(a) * dist, Math.sin(a) * dist, 0.74 + r * 1.51);
      dummy.scale.set((0.1 + (j % 4) * 0.32) * intensity, 0.012 + (j % 4) * 0.006, 0.015);
      dummy.rotation.z = a;
      dummy.updateMatrix();
      lines.setMatrixAt(j, dummy.matrix);
    }
    lines.instanceMatrix.needsUpdate = true;
  };
}

// A reversible pixel wipe covers the near plane while the camera passes the CRT.
export function pixels(scene) {
  const cols = 28,
    rows = 18;
  const tiles = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), cols * rows);
  const colors = ['#221647', '#312562', '#302359', '#412a80', '#241c54'].map(
    (hex) => new Color(hex),
  );
  const pose = new Object3D();
  tiles.frustumCulled = false;
  scene.add(tiles);
  for (let i = 0; i < tiles.count; i++)
    tiles.setColorAt(i, colors[Math.floor((i * 17.135) % colors.length)]);
  return (p, aspect, span) => {
    tiles.visible = p > 1.354 && p < 1.774;
    if (!tiles.visible) return;
    const depth = 1.012;
    const h = (span * depth) / 12;
    for (let i = 0; i < tiles.count; i++) {
      const x = ((i % cols) + 0.5) / cols - 0.5,
        y = (Math.floor(i / cols) + 0.5) / rows - 0.5;
      const d = Math.hypot(x, y);
      const noise = (i * 0.618) % 1;
      const fill = Math.max(0, Math.min(1, (p - 1.354 - d * 0.113 - noise * 0.043) * 21));
      const open = Math.max(0, Math.min(1, (p - 1.538 - d * 0.174 - noise * 0.039) * 14));
      const scale = fill * (1 - open) * 1.021;
      pose.position.set(x * aspect * h * (1 + open * 0.16), y * h * (1 + open * 0.16), 12 - depth);
      pose.rotation.z = open * 1.27;
      pose.scale.set(((h * aspect) / cols) * scale, (h / rows) * scale, 0.001);
      pose.updateMatrix();
      tiles.setMatrixAt(i, pose.matrix);
    }
    tiles.instanceMatrix.needsUpdate = true;
  };
}
