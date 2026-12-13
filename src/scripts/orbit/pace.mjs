// Align at each space. Missing or extra letters affect one word, never
// the rest of the passage. Recompute from the editable value so undo,
// selection replacement and returning to a previous word all work.
export function measure(text, input, caret = input.length) {
  const marks = [];
  let position = 0,
    penalty = 0,
    pointer = 0,
    extra = 0,
    matched = false;
  for (let i = 0; i < input.length && position < text.length; i++) {
    const ch = input[i];
    if (ch === ' ') {
      while (position < text.length && text[position] !== ' ') {
        marks[position++] = 'wrong';
        penalty++;
      }
      if (position < text.length) {
        if (marks[position] !== 'extra') marks[position] = matched ? 'right' : 'wrong';
        position++;
        if (!matched) penalty++;
      }
      matched = false;
    } else if (text[position] === ' ') {
      marks[position] = 'extra';
      penalty++;
      extra++;
    } else {
      const hit = ch === text[position];
      if (hit) matched = true;
      else penalty++;
      marks[position++] = hit ? 'right' : 'wrong';
    }
    if (i < caret) pointer = position;
  }
  return { marks, pointer, position, penalty, extra, credit: Math.max(0, position - penalty) };
}
