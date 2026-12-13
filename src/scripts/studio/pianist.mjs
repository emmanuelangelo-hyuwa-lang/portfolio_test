import {
  Color,
  CylinderGeometry,
  DynamicDrawUsage,
  InstancedMesh,
  MathUtils,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  Vector3,
} from 'three';
import { depression } from './score.mjs';

const { lerp, smoothstep: ease } = MathUtils;
const up = new Vector3(0, 1, 0);
const mint = '#42d9a6',
  trim = '#10645b';

// All ten fingers share a draw call. The rounded ends overlap at the joints,
// with a separate base, knuckle and distal segment for each digit.
function parts(parent, geometry, count) {
  const mesh = new InstancedMesh(geometry, new MeshStandardMaterial({ roughness: 0.74 }), count);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  parent.add(mesh);
  const pose = new Object3D();
  const direction = new Vector3();
  let index = 0;
  return {
    segment(a, b, r, color, overlap = 0, depth = r) {
      direction.subVectors(b, a);
      const length = direction.length();
      pose.position.lerpVectors(a, b, 0.5);
      pose.quaternion.setFromUnitVectors(up, direction.normalize());
      pose.scale.set(r, length * 0.5 + overlap, depth);
      pose.updateMatrix();
      mesh.setMatrixAt(index, pose.matrix);
      if (!mesh.userData.painted) mesh.setColorAt(index, new Color(color));
      index++;
    },
    finish() {
      mesh.visible = index > 0;
      if (!index) return;
      mesh.count = index;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.userData.painted = true;
      index = 0;
    },
  };
}

export function pianist(keyboard, arms, score, skin) {
  const piano = keyboard.parent;
  const joints = parts(piano, new SphereGeometry(1, 14, 10), 48);
  const cuffs = parts(piano, new CylinderGeometry(1, 1, 2, 18), 12);
  const a = new Vector3(),
    b = new Vector3(),
    knuckle = new Vector3(),
    tip = new Vector3();
  const wrist = new Vector3(),
    elbow = new Vector3(),
    shoulder = new Vector3();
  const bend = new Vector3(),
    axis = new Vector3();
  const lengths = [0.263, 0.252, 0.262, 0.249, 0.244];
  const rest = [0.591, 0.544, 0.528, 0.554, 0.573];
  const keysZ = (key) => (key.sharp ? 0.451 : 0.584);
  const pose = (ms, amount, detail) => {
    const showing = detail || amount > 0;
    for (const arm of arms) arm.shoulder.visible = !showing;
    if (showing)
      for (let h = 0; h < 2; h++) {
        const side = h ? 1 : -1;
        const list = score.hands[h];
        const i = score.cue(h, ms);
        const current = list[i],
          next = list[i + 1];
        const transition = next ? ease(ms, next.start - 116, next.start) : 0;
        const landing = ease(ms, current.start - 55, current.start);
        const lift = next ? ease(ms, next.start - 121, next.start - 58) : 0;
        const x = lerp(
          side * 0.28,
          lerp(current.wrist, next?.wrist ?? current.wrist, transition),
          amount,
        );
        const y = 1.059 + 0.034 * Math.sin(transition * Math.PI) + 0.081 * (1 - amount);
        const forward = lerp(current.forward, next?.forward ?? current.forward, transition);
        const z = 0.785 - forward + 0.196 * (1 - amount);
        wrist.set(x, y, z);
        // The character faces -Z. Its local right arm is on the positive
        // keyboard side. Use the real shoulder sockets as the sleeve origins.
        arms[1 - h].shoulder.getWorldPosition(shoulder);
        piano.worldToLocal(shoulder);
        if (detail) {
          shoulder.set(x + side * 0.85, 1.06, 3.6);
          elbow.set(x + side * 0.49, 0.897, 2.58);
        } else {
          elbow.lerpVectors(shoulder, wrist, 0.52);
          const reach = shoulder.distanceTo(wrist);
          const bend = Math.sqrt(Math.max(0.001, 0.346 ** 2 - (reach * 0.5) ** 2));
          elbow.y -= bend;
          elbow.z += bend * 0.57;
          elbow.x += side * 0.081;
        }
        cuffs.segment(shoulder, elbow, 0.109, mint, 0.02);
        joints.segment(shoulder, shoulder, 0.111, mint, 0.115);
        joints.segment(elbow, elbow, 0.109, mint, 0.108);
        a.lerpVectors(wrist, elbow, Math.min(0.75, 0.081 / wrist.distanceTo(elbow)));
        cuffs.segment(elbow, a, 0.096, mint, 0.019);
        b.lerpVectors(wrist, a, 0.21);
        cuffs.segment(a, b, 0.088, trim);
        b.lerpVectors(wrist, a, 0.46);
        a.lerpVectors(wrist, a, 0.67);
        cuffs.segment(a, b, 0.089, '#fff5de');
        a.set(x, y, z + 0.034);
        b.set(x, y + 0.007, z - 0.116);
        joints.segment(a, b, 0.167, skin, 0.078, 0.067);
        for (let j = 0; j < 5; j++) {
          const digit = h ? j : 4 - j;
          const thumb = digit === 0;
          const r = thumb ? 0.038 : digit === 4 ? 0.026 : 0.03;
          const note = current.fingers[j],
            after = next?.fingers[j];
          const key = note?.key;
          const across = j - 2;
          const hoverX = x + across * 0.069;
          const fromX = key?.x ?? current.wrist + across * Math.min(0.091, current.spread);
          const toX =
            after?.key.x ??
            (next?.wrist ?? current.wrist) +
              across * Math.min(0.091, next?.spread ?? current.spread);
          const press = note
            ? landing * (1 - lift) * (1 - ease(ms, note.end - 76, note.end - 38)) * amount
            : 0;
          const keyTop = key ? key.y + 0.0315 - depression : 0;
          const target = lerp(
            key ? keysZ(key) : rest[digit] - current.forward,
            after ? keysZ(after.key) : rest[digit] - (next?.forward ?? current.forward),
            transition,
          );
          const tx = lerp(hoverX, lerp(fromX, toX, transition), amount);
          const drop = after ? ease(ms, next.start - 55, next.start) * amount : 0;
          const tipHeight = lerp(y - 0.032, keyTop + r * 0.87, press);
          tip.set(
            tx,
            lerp(tipHeight, (after?.key.y ?? 0) + 0.0315 + r * 0.87, drop),
            target + 0.196 * (1 - amount),
          );
          // Solve the hinge of two fixed-length links. Curl over nearby keys,
          // open the hand for octaves and never elongate a finger to reach.
          a.set(x + across * 0.064, y, z - (thumb ? 0.068 : 0.098));
          const length = lengths[digit];
          axis.subVectors(tip, a).clampLength(0, length);
          tip.copy(a).add(axis);
          const arch = Math.sqrt(Math.max(0, length * length - axis.lengthSq())) / 2;
          axis.normalize();
          bend.copy(up).addScaledVector(axis, -axis.y).normalize();
          knuckle.lerpVectors(a, tip, 0.5).addScaledVector(bend, arch);
          b.lerpVectors(knuckle, tip, 0.52);
          joints.segment(a, knuckle, r * 1.09, skin, r);
          joints.segment(knuckle, b, r, skin, r * 0.87);
          joints.segment(b, tip, r * 0.94, skin, r * 0.88);
          joints.segment(tip, tip, r * 0.93, skin, r * 0.94);
        }
      }
    joints.finish();
    cuffs.finish();
  };
  return pose;
}
