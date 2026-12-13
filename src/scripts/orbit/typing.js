import history from '../../data/typing.json';

export function timeline(panel, request) {
  const { window: size, points } = history;
  const slider = panel.querySelector('input');
  const replay = panel.querySelector('[data-replay]');
  const period = panel.querySelector('[data-period]');
  const speed = panel.querySelector('[data-wpm]');
  const accuracy = panel.querySelector('[data-accuracy]');
  const last = points.length - 1;
  const months = new Intl.DateTimeFormat('en', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const values = points.map(([, wpm]) => wpm);
  const floor = Math.min(...values),
    ceiling = Math.max(...values);
  const y = (wpm) => 73 - (66 * (wpm - floor)) / (ceiling - floor || 1);
  panel
    .querySelector('polyline')
    .setAttribute(
      'points',
      values.map((wpm, n) => ((600 * n) / last).toFixed(2) + ',' + y(wpm).toFixed(2)).join(' '),
    );
  let position = last,
    playing = false,
    shown = -1;
  function show(n) {
    if (n === shown) return;
    shown = n;
    slider.value = n + size;
    const [month, wpm, acc] = points[n];
    speed.textContent = wpm.toFixed(1);
    period.textContent = months.format(new Date(month + '-01'));
    accuracy.textContent = acc.toFixed(1) + '% accuracy';
    slider.setAttribute(
      'aria-valuetext',
      'Test ' +
        (n + size) +
        ', ' +
        period.textContent +
        ', ' +
        wpm +
        ' words per minute, ' +
        acc +
        ' percent accuracy',
    );
    panel.style.setProperty('--at', (100 * n) / last + '%');
    panel.style.setProperty('--high', y(wpm) * 1.25 + '%');
  }
  function play(value) {
    playing = value;
    replay.querySelector('span').textContent = playing
      ? 'Pause replay'
      : position === last
        ? 'Replay ' + (last + size) + ' tests'
        : 'Play from here';
    replay
      .querySelector('path')
      .setAttribute('d', playing ? 'M4 3H8V17H4ZM12 3H16V17H12Z' : 'M5 2 L18 10 5 18 Z');
  }
  slider.addEventListener('input', () => {
    position = slider.valueAsNumber - size;
    play(false);
    show(position);
    request();
  });
  replay.addEventListener('click', () => {
    if (position === last) position = 0;
    show(Math.round(position));
    play(!playing);
    request();
  });
  show(last);
  return {
    pause() {
      if (playing) play(false);
    },
    display(opacity) {
      panel.inert = opacity < 0.55;
      panel.style.opacity = opacity;
      if (panel.inert && playing) play(false);
    },
    tick(dt, paused) {
      if (playing && paused) play(false);
      if (playing) {
        position = Math.min(last, position + (dt * last) / 15);
        show(Math.round(position));
        if (position === last) play(false);
      }
      return values[shown];
    },
  };
}
