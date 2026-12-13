import { InstancedMesh, Matrix4, Color, MeshStandardMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { group, box, paint, print, star, batch, cylinder, pi } from './forms.js';
import records from '../../data/typing.json';

// A single clock advances the text, the keys and the arms. The export contains
// speeds, not keystrokes. One standard typing word represents five characters.
const lines = [
  'const home = "Lagos";',
  'let city = "Tokyo";',
  'function sayHi() {',
  '  return "Hey, I’m Emmanuel";',
  '}',
  'console.log(sayHi());',
];
const ink = '#24193e';
export function keyboard(world) {
  const base = group(world, 0, -1, 0.96);
  base.rotation.x = 0.19;
  box(base, '#53359e', 0, -0.14, 0, 3.55, 0.67, 1.61, 0.14);
  box(base, '#a38afa', 0, 0.029, 0, 3.58, 0.43, 1.63, 0.137);
  box(base, ink, 0, 0.235, 0, 3.32, 0.06, 1.42, 0.038);
  const led = paint(640, 84, () => {});
  led.generateMipmaps = false;
  const terminal = led.image.getContext('2d');
  print(base, led, 0, -0.072, 0.82, 2.86, 0.376);
  for (const s of [-1, 1])
    cylinder(
      base,
      s === 1 ? '#ff6447' : '#74ffd0',
      s * 1.564,
      -0.07,
      0.81,
      0.068,
      0.052,
    ).rotation.x = pi / 2;
  const chars = 'ZXCVBNM,./ASDFGHJKL;QWERTYUIOP1234567890';
  const caps = new InstancedMesh(
    new RoundedBoxGeometry(0.283, 0.19, 0.286, 1, 0.041),
    new MeshStandardMaterial(),
    40,
  );
  caps.userData.move = true;
  base.add(caps);
  const tint = new Color(),
    matrix = new Matrix4();
  function setKey(i, depth) {
    caps.setMatrixAt(
      i,
      matrix.makeTranslation(
        (4.5 - (i % 10)) * 0.323,
        0.356 - depth,
        (Math.floor(i / 10) - 1.5) * 0.335,
      ),
    );
  }
  for (let i = 0; i < 40; i++) {
    setKey(i, 0);
    caps.setColorAt(
      i,
      tint.set(i === 39 ? '#ff5136' : i % 10 === 0 ? '#ffac33' : i >= 30 ? '#b296fd' : '#fff6e7'),
    );
  }
  caps.instanceColor.needsUpdate = true;
  const glyphs = [-1, 1].map((s) => {
    const bracket = group(world, s * 1.85, 0.98, 0.28);
    for (const n of [-1, 1])
      box(
        bracket,
        s === 1 ? '#ed5733' : '#11765d',
        0,
        n * 0.2,
        0,
        0.18,
        0.677,
        0.178,
        0.055,
      ).rotation.z = s * n * 0.84;
    batch(bracket);
    return bracket;
  });
  star(world, '#fef8d5', 1.51, 1.92, -0.19, 0.19);
  star(world, '#ff723a', -1.48, 0.29, 0.42, 0.133);
  batch(world);
  let cursor = 0,
    row = 0,
    last = -1,
    previous = -1,
    key = 0;
  return ({ t, dt = 0, pace = records.points.at(-1)[1], mx, my, phase, player, race }) => {
    if (!race && Math.abs(phase) < 0.33) cursor += (dt * pace) / 12;
    // Count Enter as one keystroke and carry the fractional stroke over.
    if (cursor >= lines[row].length + 1) {
      cursor -= lines[row].length + 1;
      row = (row + 1) % lines.length;
    }
    const line = race?.text ?? lines[row];
    const position = race?.cursor ?? cursor;
    const step = Math.floor(position);
    const text = line.slice(Math.max(0, step - 28), step);
    if (text !== last) {
      last = text;
      terminal.fillStyle = ink;
      terminal.fillRect(0, 0, 640, 84);
      terminal.font = 'bold 33px monospace';
      terminal.fillStyle = '#7affc6';
      terminal.fillText('>', 16, 53);
      terminal.fillStyle = '#fff5df';
      terminal.fillText(text, 54, 53);
      terminal.fillStyle = '#ffbb43';
      terminal.fillRect(58 + terminal.measureText(text).width, 25, 12, 34);
      led.needsUpdate = true;
      const code = chars.indexOf(line[step - 1]?.toUpperCase() || ' ');
      key = code < 0 ? (step % 2 ? 4 : 5) : code;
    }
    const cheer = race?.cheer || 0;
    const strike = !cheer && step > 0 && step <= line.length ? Math.sin((position - step) * pi) : 0;
    if (previous !== key && previous >= 0) setKey(previous, 0);
    previous = key;
    setKey(key, 0.105 * strike);
    caps.instanceMatrix.needsUpdate = true;
    glyphs.forEach((glyph, j) => {
      glyph.position.y = 1.03 + Math.sin(t * 2 + j * 3) * 0.103;
      glyph.rotation.set(0.11, Math.sin(t + j) * 0.28, (j ? 1 : -1) * 0.19);
    });

    // Reuse the travelling character for the close-up behind the keyboard.
    if (!player) return;
    const { actor, body, head, arms, legs } = player;
    if (actor.parent !== world) world.add(actor);
    actor.visible = true;
    actor.position.set(0, -0.52, -0.07);
    actor.rotation.set(0, 0, 0);
    actor.scale.setScalar(Math.min(1, (phase + 0.275) * 7, (0.39 - phase) * 8));
    body.rotation.set(0.07, 0.042 * Math.sin(t), 0.017 * Math.cos(t * 2));
    head.rotation.set(
      0.144 + my * 0.115 + 0.024 * Math.sin(position * 0.89) - 0.23 * cheer,
      mx * 0.33 + 0.078 * Math.cos(t * 2.23),
      -0.051 + 0.051 * Math.sin(t),
    );
    for (const [j, { shoulder, elbow, hand }] of arms.entries()) {
      const s = j ? 1 : -1;
      const typingHand = key % 10 < 5 ? 1 : 0;
      const press = j === typingHand ? strike : 0;
      shoulder.rotation.set(-0.87 + 0.06 * press, s * 0.04, s * 0.149);
      elbow.rotation.set(-1.115 + 0.047 * press, s * 0.22 * Math.sin(t * 3 + j), -s * 0.079);
      hand.rotation.set(0.87 + 0.12 * press, 0, s * 0.065);
      if (j && cheer) {
        shoulder.rotation.x += 0.71 * cheer;
        shoulder.rotation.z += 1.88 * cheer;
        elbow.rotation.x += 0.79 * cheer;
        elbow.rotation.z += (0.59 + 0.43 * Math.sin(t * 11)) * cheer;
        hand.rotation.x -= 0.76 * cheer;
      }
      legs[j].hip.visible = false;
    }
  };
}
