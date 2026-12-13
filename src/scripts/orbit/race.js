import { measure } from './pace.mjs';
import history from '../../data/typing.json';

const passages = [
  'my code worked on the first try so i closed the laptop and went out to play football before it could change its mind',
  'the ball comes back to me on the edge of the box and for once i know exactly what to do with my feet',
  'a tiny tune got stuck in my head on the train so i ran home to play it on the piano before it slipped away',
  'if you can read this fast enough to beat me then you owe me a rematch and i owe you a much better excuse',
];

// The history slider can be anywhere. A race always uses the latest window.
// WPM counts five characters per word, including spaces.
const target = history.points.at(-1)[1];
const msPerChar = 12000 / target;
const seconds = (ms) => (ms / 1000).toFixed(2) + 's';

export function setupRace({ canvas, getModel, prepare, restore, still }) {
  const dialog = document.querySelector('#sprint');
  const find = (selector) => dialog.querySelector(selector);
  const field = find('textarea');
  const modelBox = find('.race-model');
  const passage = find('.race-passage');
  const tip = find('#race-tip');
  const clock = find('[data-clock]');
  const lead = find('[data-lead]');
  const tracks = dialog.querySelectorAll('.race-line');
  const speed = dialog.querySelectorAll('.race-label b')[1];
  const results = find('.race-result');
  const anchor = canvas.nextSibling;
  const viewport = window.visualViewport;
  const prompt = matchMedia('(pointer: coarse)').matches
    ? 'Tap the text and type.'
    : 'Start typing to race.';
  let round = 0,
    text,
    letters,
    started,
    finished,
    run,
    strikes,
    mistakes;
  let raf, lastDraw, origin, previousModel, marker, finishTime, typed;
  let closing = false;
  const pen = find('.race-pen'),
    flag = find('.race-flag');
  function point(node, index) {
    const letter = letters[index];
    node.hidden = !letter;
    if (!letter) return;
    const row = letter.offsetTop;
    // Glide within the line. Reset horizontally on a wrap.
    node.classList.toggle('wrap-line', node.dataset.row !== String(row));
    node.dataset.row = row;
    node.style.transform = 'translate3d(' + letter.offsetLeft + 'px,' + row + 'px,0)';
  }
  const resize = new ResizeObserver(() => {
    previousModel = null;
    if (dialog.open && !finished) {
      point(pen, run.pointer);
      point(flag, started === null ? -1 : marker);
    }
  });
  const challenge = {
    i: 1,
    p: 1,
    u: 0,
    arc: 0,
    mx: 0,
    my: 0,
    t: 0,
    wave: 0,
    action: Array(5).fill(10),
    turn: Array(5).fill(0),
    race: { text: '', cursor: 0 },
  };

  function hint(message) {
    if (tip.textContent !== message) tip.textContent = message;
  }
  function lane(index, count) {
    const percent = (count * 100) / text.length;
    tracks[index].style.setProperty('--progress', percent + '%');
    tracks[index].setAttribute('aria-valuenow', Math.floor(percent));
  }
  function update(ms) {
    const cursor = Math.min(text.length, ms / msPerChar + run.penalty);
    challenge.race.cursor = cursor;
    lane(0, cursor);
    clock.textContent = seconds(ms);
    const rival = Math.floor(cursor);
    if (rival !== marker) {
      letters[marker]?.removeAttribute('data-rival');
      if (started !== null) letters[rival]?.setAttribute('data-rival', '');
      marker = rival;
      point(flag, started === null ? -1 : marker);
    }
    const gap = run.position - rival;
    lead.textContent =
      started === null
        ? 'Ready'
        : cursor >= text.length
          ? 'Emmanuel finished'
          : gap === 0
            ? 'Neck and neck'
            : Math.abs(gap) +
              (Math.abs(gap) === 1 ? ' key' : ' keys') +
              (gap > 0 ? ' ahead' : ' behind');
    speed.textContent = ms >= 800 ? Math.round((run.credit * 12000) / ms) : '0';
  }
  function finish(ms) {
    finished = true;
    finishTime = performance.now();
    const diff = run.credit * msPerChar - ms;
    const won = diff > 0;
    const wpm = (run.credit * 12000) / ms;
    const accuracy = Math.round(100 * Math.max(0, 1 - mistakes / Math.max(1, strikes)));
    const tie = wpm.toFixed(2) === target.toFixed(2);
    const margin = Math.abs(diff) < 10 ? 'less than 0.01s' : seconds(Math.abs(diff));
    const verdict = tie
      ? 'Photo finish. A tie!'
      : (won ? 'You won by ' : 'Emmanuel won by ') + margin + '.';
    speed.textContent = wpm.toFixed(2);
    find('h2 em').textContent = tie ? 'Photo' : won ? 'You' : 'Good';
    find('h2 span').textContent = tie ? 'finish!' : won ? 'win!' : 'race!';
    find('[data-verdict]').textContent = verdict;
    find('.race-score strong').textContent = wpm.toFixed(2);
    find('[data-stats]').textContent =
      seconds(ms) +
      ' · ' +
      accuracy +
      '% accuracy' +
      (run.penalty
        ? ' · ' + run.penalty + (run.penalty === 1 ? ' missed key' : ' missed keys')
        : '');
    dialog.dataset.phase = 'finished';
    results.hidden = false;
    find('[data-rematch]').focus({ preventScroll: true });
  }
  function reset() {
    text = passages[round];
    challenge.race.text = text;
    started = null;
    finished = false;
    marker = null;
    challenge.race.cheer = 0;
    find('h2 em').textContent = 'Can you';
    find('h2 span').textContent = 'beat me?';
    strikes = mistakes = 0;
    run = measure(text, '');
    typed = field.value = '';
    field.maxLength = text.length * 2;
    results.hidden = true;
    dialog.dataset.phase = 'ready';
    find('#race-copy').textContent = text;
    letters = Array.from(text, (char) => {
      const node = document.createElement('span');
      node.textContent = char;
      return node;
    });
    passage.replaceChildren(...letters);
    point(pen, 0);
    lane(1, 0);
    update(0);
    hint(prompt);
    field.focus({ preventScroll: true });
  }

  // Only assess input in this field. The text and score stay in this tab.
  for (const event of ['paste', 'drop']) field.addEventListener(event, (e) => e.preventDefault());
  field.addEventListener('beforeinput', (e) => {
    if (
      ['insertFromPaste', 'insertFromDrop', 'insertLineBreak', 'insertParagraph'].includes(
        e.inputType,
      )
    )
      e.preventDefault();
  });
  function onInput(e) {
    if (closing || finished || !dialog.open || e.isComposing) return;
    const now = performance.now();
    const value = field.value.toLowerCase();
    // Composition may emit a final input and a compositionend for the same edit.
    if (value === typed) return;
    typed = value;
    if (started === null) {
      if (!value.length) return;
      started = now;
      marker = null;
      dialog.dataset.phase = 'running';
    }
    const end = field.selectionEnd;
    const inserted = e.data?.length ?? 0;
    if (inserted) {
      const before = value.slice(0, Math.max(0, end - inserted));
      strikes += inserted;
      const prior = measure(text, before).penalty;
      mistakes += Math.min(
        inserted,
        Math.max(0, measure(text, value.slice(0, end)).penalty - prior),
      );
    }
    run = measure(text, value, end);
    for (let i = 0; i < letters.length; i++) {
      const cls = run.marks[i] ?? '';
      if (letters[i].className !== cls) letters[i].className = cls;
    }
    point(pen, run.pointer);
    hint(run.penalty ? 'Typos give me a lead. Backspace to undo.' : 'Every space counts.');
    lane(1, run.position);
    const ms = Math.max(1, now - started);
    update(ms);
    if (run.position === text.length) {
      finish(ms);
    }
  }
  field.addEventListener('input', onInput);
  field.addEventListener('compositionend', onInput);
  // Tapping back into the passage resumes at the last letter, even though
  // the transparent input and visible prompt have different line breaks.
  field.addEventListener('click', () => {
    field.setSelectionRange(field.value.length, field.value.length);
  });
  field.addEventListener('selectionchange', () => {
    if (!field.value || !dialog.open) return;
    run.pointer = measure(text, typed, field.selectionEnd).pointer;
    point(pen, run.pointer);
  });
  field.addEventListener('blur', () => {
    if (!finished) hint('Tap the text to type.');
  });
  field.addEventListener('focus', () => {
    if (started === null) hint(prompt);
    else hint(run.penalty ? 'Typos give me a lead. Backspace to undo.' : 'Every space counts.');
  });

  // Time the rival from the monotonic clock, independent of render speed.
  function frame(now) {
    if (!dialog.open) return;
    raf = requestAnimationFrame(frame);
    if (now - lastDraw < 30) return;
    lastDraw = now;
    if (started !== null && !finished && !closing) update(Math.max(0, now - started));
    const model = getModel();
    if (!model) {
      modelBox.classList.remove('animated');
      return;
    }
    if (model !== previousModel) {
      const w = modelBox.clientWidth,
        h = modelBox.clientHeight;
      if (!w || !h) return;
      model.resize(w, h);
      previousModel = model;
    } else if (still()) return;
    challenge.t = (now - origin) / 1000;
    if (finished) challenge.race.cheer = Math.min(1, Math.max(0, (now - finishTime) / 400));
    model.draw(challenge);
    modelBox.classList.add('animated');
  }

  function fit() {
    if (!dialog.open) return;
    // Keep the text above the on-screen keyboard, including on iOS.
    dialog.style.height = (viewport?.height ?? innerHeight) + 'px';
    dialog.style.top = (viewport?.offsetTop ?? 0) + 'px';
  }
  // Move the existing keyboard between its two camera framings. The canvas
  // remains live, so a visitor can type while the controls are arriving.
  function fly(back) {
    if (still() || !canvas.animate) return;
    const duration = back ? 335 : 540;
    const options = {
      duration,
      easing: 'cubic-bezier(.22,.76,.18,1)',
      direction: back ? 'reverse' : 'normal',
    };
    const { left, top, width, height } = modelBox.getBoundingClientRect();
    const w = innerWidth,
      h = innerHeight;
    const phone = w <= h;
    const dx = (phone ? 0.5 : 0.303) * w - left - width / 2;
    const dy = (phone ? 0.296 : 0.408) * h - top - height / 2;
    const oldSize = phone
      ? Math.min(0.573, (w / h) * 1.194) * 0.935
      : Math.min(1, (w / h) * 0.633) * 0.85;
    const ratio = (oldSize * h) / Math.min(1.51 * height, width * 1.42);
    const shift = 'translate(' + dx + 'px,' + dy + 'px) rotate(-1.4deg) scale(' + ratio + ')';
    const move = canvas.animate([{ transform: shift }, { transform: 'none' }], options);
    find('.race-sky').animate([{ opacity: 0 }, { opacity: 1 }], options);
    for (const node of dialog.querySelectorAll('.race-bar,.race-task,.race-lanes')) {
      node.animate(
        [
          { opacity: 0, transform: 'translateY(30px) scale(.965)' },
          { opacity: 1, transform: 'none' },
        ],
        options,
      );
    }
    return move.finished.catch(() => {});
  }
  async function exit() {
    if (closing || !dialog.open) return;
    closing = true;
    await fly(true);
    dialog.close();
  }
  function open() {
    if (dialog.open) return;
    closing = false;
    prepare();
    previousModel = null;
    origin = performance.now();
    lastDraw = -Infinity;
    modelBox.append(canvas);
    dialog.showModal();
    resize.observe(modelBox);
    resize.observe(passage);
    fit();
    reset();
    frame(origin);
    fly(false);
    viewport?.addEventListener('resize', fit);
    viewport?.addEventListener('scroll', fit);
    window.addEventListener('resize', fit);
  }
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    viewport?.removeEventListener('resize', fit);
    viewport?.removeEventListener('scroll', fit);
    window.removeEventListener('resize', fit);
    modelBox.classList.remove('animated');
    anchor.before(canvas);
    typed = field.value = '';
    restore();
    if (location.hash === '#race')
      window.history.replaceState(null, '', location.pathname + location.search);
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    exit();
  });
  find('[data-exit]').addEventListener('click', exit);
  find('[data-reset]').addEventListener('click', reset);
  find('[data-rematch]').addEventListener('click', reset);
  find('[data-next]').addEventListener('click', () => {
    round = (round + 1) % passages.length;
    reset();
  });
  for (const button of document.querySelectorAll('[data-race]')) {
    button.hidden = false;
    button.addEventListener('click', open);
  }
  function fromLink() {
    if (location.hash === '#race') open();
  }
  window.addEventListener('hashchange', fromLink);
  fromLink();
}
