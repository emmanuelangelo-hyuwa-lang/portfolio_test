import { skin } from './portrait.js';
import { BackSide, FrontSide, MeshBasicMaterial, PlaneGeometry } from 'three';
import { group, box, print, paint, batch, cylinder, mesh, pi, sphere } from './forms.js';

const ink = '#231b45',
  coral = '#f15740',
  paper = '#fff6db';
function leaf(index) {
  const chess = index === 0;
  return paint(620, 760, (c) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, 620, 760);
    c.fillStyle = coral;
    c.font = 'bold 23px monospace';
    c.fillText(chess ? 'ESSAY    /    01' : 'ESSAY    /    02', 46, 70);
    c.fillRect(44, 91, 531, 3);
    c.fillStyle = ink;
    c.font = 'bold 66px Georgia, serif';
    c.fillText(chess ? 'Chess Has' : 'Debugging', 42, 180);
    c.fillText(chess ? 'a Serious Problem' : 'is fun, until it isn’t', 42, 253, 525);
    if (chess) {
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 8; i++) {
          c.fillStyle = (i + j) % 2 ? '#ffb198' : '#ffdfbd';
          c.fillRect(46 + i * 66, 340 + j * 66, 66, 66);
        }
      c.fillStyle = ink;
      c.font = 'bold 360px serif';
      c.fillText('♞', 146, 592);
    } else {
      c.fillStyle = ink;
      c.fillRect(44, 324, 530, 285);
      c.fillStyle = '#a793e6';
      c.fillRect(44, 324, 530, 54);
      c.fillStyle = paper;
      for (let i = 0; i < 3; i++) c.fillRect(67 + i * 31, 344, 14, 14);
      c.font = 'bold 41px monospace';
      c.fillText('> console.log(', 83, 448);
      c.fillStyle = '#83ffc1';
      c.fillText('    "here??"', 83, 509);
      c.fillStyle = paper;
      c.fillText('  );', 83, 562);
    }
    c.fillStyle = ink;
    c.font = 'italic 36px Georgia, serif';
    c.fillText('Angelo-Hyuwa', 46, 697);
    c.fillRect(46, 720, 527, 2);
    const fold = c.createLinearGradient(0, 0, 72, 0);
    fold.addColorStop(0, '#51231c40');
    fold.addColorStop(1, '#51231c00');
    c.fillStyle = fold;
    c.fillRect(0, 0, 72, 760);
  });
}

function sketch() {
  return paint(620, 760, (c) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, 620, 760);
    c.fillStyle = '#e3d3bc';
    for (let i = 0; i < 18; i++) c.fillRect(0, 115 + i * 34, 620, 2);
    c.fillStyle = ink;
    c.font = 'italic bold 72px Georgia, serif';
    c.fillText('Field notes', 88, 204);
    c.font = 'italic 36px Georgia, serif';
    c.fillText('by Emmanuel', 94, 274);
    c.fillText('Angelo-Hyuwa', 94, 318);
    c.save();
    c.translate(304, 510);
    c.rotate(-0.4);
    c.strokeStyle = ink;
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(0, 0, 101, 99, 0, 0, pi * 2);
    c.stroke();
    c.beginPath();
    c.ellipse(0, 0, 187, 37, 0, -1.13, 1.13 + pi);
    c.stroke();
    c.fillStyle = coral;
    c.font = '110px sans-serif';
    c.fillText('✳', -42, 39);
    c.restore();
    c.fillStyle = ink;
    c.font = '62px Georgia, serif';
    c.fillText('✦', 454, 439);
    c.fillText('✧', 95, 535);
  });
}
function pencil(parent) {
  const pen = group(parent, 2.64, 0.12, 0.459);
  cylinder(pen, '#ffa31b', 0, 0, 0, 0.108, 2.44, 0.108, 6);
  cylinder(pen, '#ffca8d', 0, -1.408, 0, 0.107, 0.376, 0.009);
  cylinder(pen, ink, 0, -1.565, 0, 0.029, 0.115, 0);
  cylinder(pen, '#72bba6', 0, 1.148, 0, 0.118, 0.271);
  cylinder(pen, coral, 0, 1.378, 0, 0.11, 0.226);
  batch(pen);
  return pen;
}
// The loose leaf stays in the book at both stops. Integrate along its width
// so the paper can curl without stretching the print or detaching at the fold.
function binding(book, width, front, verso) {
  const columns = 36;
  const shape = new PlaneGeometry(width, 2.91, columns, 1);
  const paperFace = (map, side) => {
    const sheet = mesh(book, shape, new MeshBasicMaterial({ map, side }), 0, 0, 0.103);
    sheet.frustumCulled = false;
    return sheet;
  };
  const face = paperFace(front, FrontSide);
  verso.repeat.x = -1;
  verso.offset.x = 1;
  const back = paperFace(verso, BackSide);
  const pts = shape.attributes.position;
  let last;
  return (f) => {
    if (last === f) return;
    last = f;
    const bend = Math.sin(pi * f);
    const base = 0.127 + (pi - 0.254) * f;
    let x = 0,
      z = 0;
    for (let j = 0; j <= columns; j++) {
      if (j) {
        const u = (j - 0.5) / columns;
        const a = base + bend * (0.54 - u) * 1.36;
        x += (Math.cos(a) * width) / columns;
        z += (Math.sin(a) * width) / columns;
      }
      pts.setXYZ(j, x, 1.455, z);
      pts.setXYZ(j + columns + 1, x, -1.455, z);
    }
    pts.needsUpdate = true;
    face.material.color.setScalar(1 - bend * 0.22);
    back.material.color.setScalar(1 - bend * 0.09);
  };
}

function doodle() {
  return paint(620, 760, (c) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, 620, 760);
    c.fillStyle = '#e3d3bc';
    for (let i = 0; i < 18; i++) c.fillRect(0, 115 + i * 34, 620, 2);
    c.translate(310, 384);
    c.rotate(-0.095);
    c.textAlign = 'center';
    c.fillStyle = ink;
    c.font = 'italic bold 66px Georgia, serif';
    c.fillText('A wild bug', 0, -191);
    c.fillText('appears!', 0, -118);
    c.strokeStyle = ink;
    c.lineWidth = 10;
    c.lineCap = 'round';
    for (const s of [-1, 1]) {
      for (const j of [-1, 0, 1]) {
        c.beginPath();
        c.moveTo(80 * s, 90 + 39 * j);
        c.lineTo(150 * s, 90 + 68 * j);
        c.lineTo(170 * s, 108 + 63 * j);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(22 * s, -25);
      c.lineTo(73 * s, -66);
      c.stroke();
    }
    const circle = (x, y, r, color) => {
      c.beginPath();
      c.arc(x, y, r, 0, pi * 2);
      c.fillStyle = color;
      c.fill();
    };
    circle(0, 10, 74, ink);
    circle(0, 105, 107, ink);
    circle(0, 105, 96, coral);
    for (const s of [-1, 1]) {
      circle(s * 27, -6, 10, paper);
      circle(s * 76, -66, 13, ink);
      circle(s * 49, 79, 19, ink);
      circle(s * 39, 142, 15, ink);
    }
    c.fillStyle = ink;
    c.fillRect(-5, 10, 10, 190);
  });
}

export function notebook(world) {
  const book = group(world, 0, -0.854, 0.5);
  const width = 2.327;
  const pen = pencil(world);
  const pages = [leaf(0), leaf(1)],
    hands = [];
  for (const s of [-1, 1]) {
    const side = group(book, 0, 0, 0, -s * 0.127);
    box(side, '#a33a36', s * 1.23, 0, -0.198, 2.494, 3.136, 0.158, 0.067);
    box(side, coral, s * 1.23, 0, -0.119, 2.49, 3.124, 0.081, 0.03);
    for (let j = 0; j < 3; j++)
      box(side, paper, s * 1.185, 0, -0.069 + j * 0.06, 2.372 - 0.011 * j, 2.942, 0.057, 0.022);
    print(
      side,
      s === -1 ? sketch() : pages[1],
      (s * width) / 2,
      0,
      0.085,
      width,
      2.912,
    ).material.transparent = false;
  }
  // Fingertips curl around the top edge. The wrists are hidden behind the cover.
  for (const side of [-1, 1]) {
    const hand = group(book, side * 1.052, 1.54, 0.175);
    hands.push(hand);
    sphere(hand, skin, 0, 0.063, -0.106, 0.239, 0.112, 0.136);
    for (let j = 0; j < 4; j++)
      sphere(
        hand,
        skin,
        (j - 1.5) * 0.11,
        0.006,
        0.041,
        0.066,
        [0.122, 0.159, 0.154, 0.127][j],
        0.073,
      );
    batch(hand);
  }
  const turn = binding(book, width, pages[0], doodle());
  box(book, '#e64a34', -0.008, -1.56, 0.098, 0.146, 0.45, 0.035);
  batch(book);
  const loose = Array.from({ length: 6 }, (_, i) => {
    const geo = new PlaneGeometry(0.62, 0.79, 12, 12);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++)
      pos.setZ(k, 0.09 * Math.sin(5 * pos.getY(k)) + 0.06 * pos.getX(k));
    return mesh(world, geo, new MeshBasicMaterial({ map: pages[i % 2] }));
  });
  return ({ t, phase, pageProgress = 0 }) => {
    const f = pageProgress ** 2 * (3 - 2 * pageProgress);
    const bend = Math.sin(pi * f);
    turn(f);
    for (const hand of hands) {
      hand.scale.setScalar(Math.max(0.001, 1 - Math.max(0, Math.abs(phase) - 0.13) * 8));
      const release = Math.min(1, 6 * bend);
      hand.position.z = 0.175 - 0.315 * release;
      hand.position.y = 1.54 + 0.087 * Math.sin(pi * release);
    }
    pen.position.x = 2.64 + 0.49 * bend;
    pen.rotation.z = -0.35 + 0.072 * Math.sin(t * 2) - 0.618 * bend;
    pen.position.y = 0.132 + 0.136 * Math.cos(t * 2.1);
    book.rotation.set(-0.082 + 0.033 * Math.sin(t), -0.12, -0.073 + 0.021 * Math.cos(t));
    loose.forEach((sheet, i) => {
      const a = i * 2.399 + t * 0.147 + phase * 2;
      const scatter = Math.min(1, Math.abs(phase) * 2);
      sheet.position.set(
        Math.cos(a) * (3.14 + scatter),
        Math.sin(a) * 1.943,
        -1.28 + scatter * 5 + Math.sin(a * 3),
      );
      sheet.rotation.set(0.52 * Math.cos(a), 1.23 * Math.sin(a * 2), 0.41 * Math.sin(a) + 0.2);
    });
  };
}
