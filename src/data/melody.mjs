import { readFileSync } from 'node:fs';
import { parseMidi } from 'midi-file';

// Melody has a single tempo track. Send only the note intervals to the browser.
const { header, tracks } = parseMidi(readFileSync('public/assets/music/melody.mid'));
const tempo = tracks.flat().filter((e) => e.type === 'setTempo');
if (tempo.length !== 1) throw new Error('Recheck the piano animation against the new tempo map');
const msPerTick = tempo[0].microsecondsPerBeat / (1000 * header.ticksPerBeat);
export const notes = [];
for (const track of tracks) {
  const held = new Map();
  let ticks = 0;
  for (const e of track) {
    ticks += e.deltaTime;
    const time = Math.round(ticks * msPerTick);
    if (e.type === 'noteOn') held.set(e.noteNumber, time);
    if (e.type === 'noteOff' && held.has(e.noteNumber)) {
      notes.push([e.noteNumber, held.get(e.noteNumber), time]);
      held.delete(e.noteNumber);
    }
  }
}
