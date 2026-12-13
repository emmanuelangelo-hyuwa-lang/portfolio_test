import assert from 'node:assert/strict';
import { Group, Matrix4, Vector3 } from 'three';
import { notes } from '../src/data/melody.mjs';
import { score, keys, depression } from '../src/scripts/studio/score.mjs';
import { pianist } from '../src/scripts/studio/pianist.mjs';

const track = score(notes);
const instrument = new Group(),
  keyboard = new Group();
instrument.add(keyboard);
const arms = [{ shoulder: new Group() }, { shoulder: new Group() }];
const pose = pianist(keyboard, arms, track, '#663627');
const joints = instrument.children[1];
const matrix = new Matrix4(),
  tip = new Vector3();
const compare = (ms) => {
  track.advance(ms);
  const expected = new Set(notes.filter(([, a, b]) => ms >= a && ms < b - 38).map(([n]) => n));
  assert.deepEqual(track.active, expected, 'Wrong keys at ' + ms + 'ms');
};
for (let ms = 0; ms < 53000; ms += 13) compare(ms);
for (const ms of [49091, 33409, 34100, 0, 22044, 40000, 21000, 51100, -1]) compare(ms);

// Inspect the actual instanced fingertip transforms at each attack, including
// repeated notes and each register of the rolled bass chords.
const hits = new Set();
for (const [h, hand] of track.hands.entries())
  for (const cue of hand) {
    const ms = cue.start + 8;
    compare(ms);
    pose(ms, 1, false);
    for (const [index, tone] of cue.fingers.entries()) {
      if (!tone) continue;
      const { key } = tone;
      assert.ok(track.active.has(key.note));
      joints.getMatrixAt(h * 23 + 3 + 4 * index + 3, matrix);
      tip.setFromMatrixPosition(matrix);
      assert.ok(Math.abs(tip.x - key.x) < 0.001, 'Wrong finger position at ' + ms);
      assert.ok(Math.abs(tip.z - key.z) < (key.sharp ? 0.13 : 0.23));
      assert.ok(Math.abs(tip.y - (key.y + 0.0315 - depression)) < 0.04);
      hits.add(key.note + '/' + tone.end);
    }
  }
for (const [note, start, end] of notes) {
  assert.ok(
    hits.has(note + '/' + end) ||
      notes.some(([n, a, b]) => n === note && start === a && b > end && hits.has(n + '/' + b)),
  );
}
// Each finger has three rendered segments. Their long-axis scales must
// remain constant during a press, a wrist shift, and the widest reaches.
const dimensions = new Map();
for (let ms = -55; ms <= 52000; ms += 17) {
  pose(ms, 1, true);
  for (const hand of [0, 1])
    for (let digit = 0; digit < 5; digit++)
      for (let part = 0; part < 3; part++) {
        const index = hand * 23 + 3 + 4 * digit + part;
        joints.getMatrixAt(index, matrix);
        const length = tip.setFromMatrixColumn(matrix, 1).length();
        if (!dimensions.has(index)) dimensions.set(index, length);
        assert.ok(
          Math.abs(length - dimensions.get(index)) < 1e-6,
          'Finger changed length at ' + ms,
        );
      }
}
pose(0, 0, false);
assert.ok(arms.every((arm) => arm.shoulder.visible));
assert.equal(joints.visible, false);
console.log(
  'Verified both hands against ' +
    notes.length +
    ' MIDI notes, ' +
    keys.length +
    ' keys, seeks, holds and release.',
);
