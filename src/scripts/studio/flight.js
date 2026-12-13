// The native dialog handles focus, Escape and returning to the launch button.
export function tour(model, audio, canvas) {
  const dialog = document.querySelector('#flight');
  const stops = [...dialog.querySelectorAll('[data-stop]')];
  const panels = [...dialog.querySelectorAll('[data-panel]')];
  const keys = new Map();
  const lighter = document.querySelector('[data-theme-toggle]');
  let station, synth;
  const quiet = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.querySelector('.cover').classList.contains('still');
  function change(panel, step) {
    const links = [...panel.querySelectorAll('a')];
    const index = (links.findIndex((a) => !a.hidden) + step + links.length) % links.length;
    links.forEach((link, i) => (link.hidden = i !== index));
    if (panel.dataset.panel === 'desk') model.slide(links[index].dataset.screen);
    if (panel.dataset.panel === 'books') model.select(index);
  }
  function go(stop) {
    if (dialog.classList.contains('departing')) return;
    station = stop.dataset.stop;
    dialog.dataset.at = station;
    for (const button of stops) button.setAttribute('aria-pressed', String(button === stop));
    model.visit(station);
    for (const panel of panels) {
      panel.hidden = panel.dataset.panel !== station;
      if (!panel.hidden) change(panel, 0);
    }
  }
  for (const button of stops) button.addEventListener('click', () => go(button));
  for (const button of dialog.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () =>
      change(button.parentElement, Number(button.dataset.step)),
    );
  }
  dialog.querySelector('[data-lights]').addEventListener('click', () => lighter.click());
  dialog.querySelector('[data-outside]').addEventListener('click', () => {
    if (quiet() || dialog.classList.contains('departing')) return dialog.close();
    dialog.classList.add('departing');
    model.depart();
  });
  dialog.addEventListener('close', () => {
    dialog.classList.remove('departing');
    keys.forEach((timer) => clearTimeout(timer));
    keys.clear();
    if (audio.paused) model.keys(keys);
    model.leave();
  });

  // Short percussive tones for free play, independent of the recorded piece.
  function strike(note) {
    if (!window.AudioContext) return;
    audio.pause();
    synth ??= new AudioContext();
    if (synth.state === 'suspended') synth.resume();
    const t = synth.currentTime,
      frequency = 440 * 2 ** ((note - 69) / 12);
    for (const [ratio, volume, decay] of [
      [1, 0.15, 1.9],
      [2.002, 0.055, 0.92],
      [3.006, 0.023, 0.43],
      [4.01, 0.013, 0.27],
    ]) {
      const osc = synth.createOscillator(),
        gain = synth.createGain();
      osc.frequency.value = frequency * ratio;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(gain).connect(synth.destination);
      osc.start(t);
      osc.stop(t + decay);
    }
    clearTimeout(keys.get(note));
    keys.set(
      note,
      setTimeout(() => {
        keys.delete(note);
        if (audio.paused) model.keys(keys);
      }, 360),
    );
    model.keys(keys);
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (!dialog.open || e.button !== 0) return;
    const hit = model.itemAt(e);
    if (hit?.note) strike(hit.note);
  });
  canvas.addEventListener('click', (e) => {
    if (!dialog.open) return;
    const hit = model.itemAt(e);
    if (hit?.index === undefined) return;
    const panel = panels.find((p) => !p.hidden);
    const link =
      station === 'books'
        ? panel.querySelectorAll('a')[hit.index]
        : panel.querySelector('a:not([hidden])');
    link.click();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (dialog.open) canvas.style.cursor = model.itemAt(e) ? 'pointer' : 'default';
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || dialog.classList.contains('departing')) return;
    const index = stops.findIndex((s) => s.dataset.stop === station);
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const button =
        stops[(index + (e.key === 'ArrowLeft' ? -1 : 1) + stops.length) % stops.length];
      go(button);
      button.focus();
    }
    const key = 'asdfghjk'.indexOf(e.key.toLowerCase());
    if (station === 'piano' && key >= 0 && !e.repeat) strike([60, 62, 64, 65, 67, 69, 71, 72][key]);
  });
  return (station = model.atPiano ? 'piano' : 'desk') => {
    dialog.showModal();
    go(stops.find((stop) => stop.dataset.stop === station));
  };
}
