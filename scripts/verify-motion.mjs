import assert from 'node:assert/strict';
import { route, deskZ, pianoX, ballZ } from '../src/scripts/studio/route.mjs';
import { measure } from '../src/scripts/orbit/pace.mjs';

const text = 'my code worked';
for (const input of ['my codx worked', 'my cod worked', 'my codee worked']) {
  const result = measure(text, input);
  assert.equal(result.penalty, 1);
  assert.equal(result.credit, text.length - 1);
  assert.equal(result.position, text.length);
  assert.ok(result.marks.slice(-6).every((mark) => mark === 'right'));
}
assert.equal(measure(text, text).penalty, 0);
assert.equal(measure(text, text, 3).pointer, 3);
assert.equal(measure(text, 'my codx').position, 7);
assert.equal(measure(text, 'my cod').penalty, 0);
assert.equal(measure(text, 'my ').credit, 3);
assert.equal(measure(text, '   ').credit, 0);

// Request music while typing, walking either way and in the air on a high kick.
// Exercise cancellation before seating and resumption while turning back.
for (const dt of [1 / 120, 1 / 60, 1 / 24, 0.08]) {
  for (const start of [0, 4.8, 5.6, 6.9, 8.5, 12, 14.8, 16.4, 19]) {
    const advance = route();
    let prev = advance(0, false);
    let ready = false,
      returned = false;
    for (let t = 0; t < start + 14; t += dt) {
      const elapsed = t - start;
      const playing =
        (elapsed >= 0 && elapsed < 6) || (elapsed >= -2.5 && elapsed < -1.8 && start === 19);
      const m = advance(dt, playing);
      assert.ok(m.z === deskZ || m.x === 0, 'must use the aisle');
      assert.ok(Math.hypot(m.x - prev.x, m.z - prev.z) <= 2.23 * dt + 1e-6);
      assert.ok(Math.abs(m.yaw - prev.yaw) <= 8 * dt + 1e-6);
      if (m.play > 0) assert.equal(m.z, ballZ);
      if (m.ready) {
        assert.equal(m.x, pianoX);
        assert.equal(m.sit, 1);
        assert.equal(m.reach, 1);
        if (elapsed >= 0 && elapsed < 6) ready = true;
      }
      if (elapsed > 6 && m.play > 0) returned = true;
      prev = m;
    }
    assert.ok(ready && returned, 'round trip at ' + dt + 's/frame, start ' + start);
  }
}
console.log('Typing alignment and 36 studio round trips passed.');
