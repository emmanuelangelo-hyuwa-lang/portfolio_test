import { NearestFilter } from 'three';
import { paint } from './forms.js';

const mint = '#64f2b0',
  gold = '#ffd04d',
  ivory = '#fff5d8',
  abyss = '#211849';
const sprite = [
  '    ######   ',
  '  #########  ',
  '  ########## ',
  '  ###oooooo  ',
  '  oooot#oo#  ',
  '  ooooooooot ',
  '   ooo###oo  ',
  '    oooooo   ',
  '   mmwmmm    ',
  '  mmwmmdmm o ',
  ' ommwmmm mmot',
  ' otmwmmd     ',
  '   ###dd     ',
  '   ###dd     ',
  '   ## ##     ',
  '   ww www    ',
  '   www ww    ',
];
const paints = { '#': '#130f24', o: '#78402e', t: '#c77a50', m: mint, d: '#168268', w: ivory };
function drawPlayer(c, left, top, step, jump) {
  sprite.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      const color = paints[line[x]];
      if (!color) continue;
      c.fillStyle = color;
      const stride = y < 13 ? 0 : Math.floor((y - 12) * step * (x >= 6 ? 1 : -1));
      c.fillRect(left + x * 2 + stride, top + y * 2 - (jump && y > 12 && x >= 6 ? 3 : 0), 2, 2);
    }
  });
}
function star(c, x, y) {
  c.fillStyle = '#ec7324';
  c.fillRect(x - 4, y - 1, 10, 6);
  c.fillRect(x - 2, y - 4, 6, 12);
  c.fillStyle = gold;
  c.fillRect(x - 5, y - 3, 10, 6);
  c.fillRect(x - 3, y - 5, 6, 10);
  c.fillRect(x - 1, y - 7, 2, 14);
  c.fillRect(x - 7, y - 1, 14, 2);
  c.fillStyle = ivory;
  c.fillRect(x - 2, y - 3, 3, 4);
}

// Use integer positions and nearest-neighbour sampling inside the CRT.
export function arcade() {
  const tex = paint(244, 170, () => {});
  tex.magFilter = tex.minFilter = NearestFilter;
  tex.generateMipmaps = false;
  const c = tex.image.getContext('2d');
  let last = -1,
    points = 0,
    caught = false,
    previous = -1;
  return {
    tex,
    draw({ t, action, turn, announce }) {
      const frame = Math.floor(t * 20);
      if (frame === last) return;
      last = frame;
      const jump = Math.min(1, action / 0.72);
      const lift = Math.round(54 * 4 * jump * (1 - jump));
      const offset = Math.floor(t * 64);
      const distance = 260 - ((offset + 122) % 282);
      if (turn !== previous) {
        caught = false;
        previous = turn;
      }
      if (!caught && lift > 32 && Math.abs(distance - 72) < 19) {
        points++;
        announce('Star collected. Score ' + points + '.');
        caught = true;
      }
      c.fillStyle = abyss;
      c.fillRect(0, 0, 244, 170);
      c.fillStyle = '#594291';
      for (let i = 0; i < 62; i++)
        c.fillRect(244 - ((i * 37 + Math.floor(offset * 0.185)) % 244), (i * 17) % 132, 2, 2);
      c.fillStyle = ivory;
      c.font = 'bold 11px monospace';
      c.fillText('ANGELO.EXE', 12, 18);
      star(c, 194, 14);
      c.fillText('× ' + String(points).padStart(2, '0'), 205, 18);
      c.fillStyle = '#392e6f';
      for (let j = 0; j < 18; j++) {
        const x = 247 - ((j * 17 + Math.floor(offset * 0.42)) % 279);
        c.fillRect(x, 79 + ((j * 13) % 32), 16, 57);
      }
      const won = caught && jump < 1;
      c.font = 'bold 18px monospace';
      c.fillStyle = won ? gold : mint;
      c.fillText(won ? '+1 STAR!' : 'Hello, you!', 70, 47);
      if (!won) star(c, distance, 71);
      if (won)
        for (let k = 0; k < 14; k++) {
          c.fillStyle = k % 2 ? mint : gold;
          c.fillRect(
            73 + Math.round(Math.sin(k * 4) * 38 * jump),
            69 + Math.round(Math.cos(k * 4) * 38 * jump),
            3,
            3,
          );
        }
      c.fillStyle = '#443a80';
      c.fillRect(0, 133, 244, 37);
      c.fillStyle = mint;
      c.fillRect(0, 131, 244, 5);
      for (let j = 0; j < 17; j++) {
        c.fillStyle = '#8676db';
        c.fillRect(j * 16 - (offset % 16), 140, 13, 3);
        c.fillStyle = '#282057';
        c.fillRect(j * 16 - (offset % 16) - 6, 151, 9, 4);
      }
      drawPlayer(c, 59, 97 - lift, Math.sin(t * 13), jump < 1);
      c.fillStyle = '#140c332b';
      for (let j = 0; j < 170; j += 3) c.fillRect(0, j, 244, 1);
      tex.needsUpdate = true;
    },
  };
}
