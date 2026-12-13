// Keyboard-local coordinates in room units. Both the mesh and the fingertips
// use the same key centres, heights and travel.
export const unit = 2.66 / 35;
export const depression = 0.038;
export const keys = [];
let x = -1.33;
for (let note = 24; note < 84; note++) {
  const sharp = [1, 3, 6, 8, 10].includes(note % 12);
  keys.push({
    note,
    sharp,
    x: sharp ? x : x + unit / 2,
    y: sharp ? 0.962 : 0.9,
    z: sharp ? 0.374 : 0.466,
  });
  if (!sharp) x += unit;
}

// For each hand, assign a chord across the fingers from left to right.
// Single tones pick a finger close to the previous wrist position.
function fingering(rows, right) {
  const chords = [];
  for (const [note, start, end, part] of rows) {
    if (part !== right) continue;
    let chord = chords.at(-1);
    if (!chord || chord.start !== start) {
      chord = { start, tones: [] };
      chords.push(chord);
    }
    chord.tones.push({ key: keys[note - 24], end });
  }
  const cues = [];
  let last = right ? 0.72 : -0.24;
  function add(start, tones) {
    const low = tones[0].key.x,
      high = tones.at(-1).key.x;
    const center = (low + high) / 2;
    const spread = Math.max(0.063, (high - low) / 4);
    let wrist = center;
    if (tones.length === 1) {
      const index = Math.max(0, Math.min(4, Math.round(2 + (center - last) / 0.12)));
      wrist = center - (index - 2) * spread;
    }
    const fingers = Array(5).fill(null);
    let next = 0;
    tones.forEach((tone, j) => {
      const slot = Math.max(
        next,
        Math.min(5 - tones.length + j, Math.round(2 + (tone.key.x - wrist) / spread)),
      );
      fingers[slot] = tone;
      next = slot + 1;
    });
    const forward = tones.some((t) => t.key.sharp) ? 0.078 : 0;
    cues.push({ start, wrist, fingers, spread, forward });
    last = wrist;
  }
  for (const { start, tones } of chords) {
    // A tenth and the closing two-octave chord exceed this hand's reach.
    // Move the wrist across once, sustaining the bass in the score.
    if (tones.at(-1).key.x - tones[0].key.x > unit * 7 + 0.001) {
      const split = Math.floor(tones.length / 2);
      add(start, tones.slice(0, split));
      add(start + 162, tones.slice(split));
    } else add(start, tones);
  }
  return cues;
}

function upperBound(list, time) {
  let lo = 0,
    hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (list[mid].start <= time) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function score(intervals) {
  // In unison the two parts can strike the same physical key. Keep the
  // longer hold, so the shorter voice cannot lift the other hand's note.
  const rows = [];
  for (const row of intervals) {
    const prior = rows.at(-1);
    if (prior && prior[0] === row[0] && prior[1] === row[1]) {
      if (row[2] > prior[2]) rows[rows.length - 1] = row;
    } else rows.push(row);
  }
  const hands = [fingering(rows, 0), fingering(rows, 1)];
  const events = [];
  for (const [note, start, end] of rows) {
    events.push(
      { start, note, down: true },
      { start: Math.max(start + 1, end - 38), note, down: false },
    );
  }
  events.sort((a, b) => a.start - b.start);
  const active = new Set();
  let cursor = 0;
  return {
    hands,
    active,
    // The recording is the only clock. Seeking backwards rebuilds the small
    // active set, normal frames only visit newly crossed note boundaries.
    advance(ms) {
      const target = upperBound(events, ms);
      if (target === cursor) return false;
      if (target < cursor) {
        cursor = 0;
        active.clear();
      }
      while (cursor < target) {
        const { note, down } = events[cursor++];
        if (down) active.add(note);
        else active.delete(note);
      }
      return true;
    },
    cue(hand, ms) {
      const list = hands[hand];
      return Math.max(0, upperBound(list, ms) - 1);
    },
  };
}
