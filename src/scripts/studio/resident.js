import { MathUtils } from 'three';
import { pianist } from './pianist.mjs';
import { skin } from '../orbit/portrait.js';
import { angelo } from '../orbit/angelo.js';
import { pi, shadow, box, flat, group } from './objects.js';

import { route, deskX, pianoX, deskZ, ballZ } from './route.mjs';
const { lerp, smoothstep: ease } = MathUtils;
const scale = 0.55;
const floor = 0.046;
const standing = floor + scale * 2.328;
// One clock drives the hands and the code on the actual monitor. Only the
// last line is masked, leaving the desk's project slideshow intact.
function terminal(screen) {
  const row = group(screen, -0.7, -0.34, 0.003);
  const mask = box(row, flat({ color: '#142632' }), 0, 0, 0, 1, 0.06, 0.001);
  const caret = box(row, flat({ color: '#7af3b8' }), 0, 0, 0.004, 0.028, 0.05, 0.002);
  return (time, visible) => {
    row.visible = visible;
    const n = Math.floor(ease(time % 3, 0, 2) * 18) / 18;
    mask.scale.x = 1 - n * 0.62;
    mask.position.x = 1 - mask.scale.x / 2;
    caret.position.x = 0.62 * n;
    caret.visible = n < 1 || time % 0.58 < 0.29;
  };
}

export function resident(scene, chair, stool, ball, screen, keyboard, score) {
  const { actor, body, head, arms, legs, eyes, pose } = angelo(scene);
  pose({ i: 0, u: 0, p: 0, t: 0, mx: 0, my: 0, arc: 0, wave: 0, kick: 0 });
  const type = terminal(screen);
  const feet = shadow(scene, 0, floor, 0, 1.42, 0.98);
  const shade = shadow(scene, 0, floor, 0, 1.08, 1.08);
  // The studio's sun uses a baked shadow map. Keep the moving parts out of it.
  for (const part of [actor, chair, stool, ball])
    part.traverse((m) => {
      m.castShadow = false;
    });
  const idle = ball.position.clone();
  const hands = pianist(keyboard, arms, score, skin);
  const advance = route();
  let last = 0,
    clock = 0,
    spin = 0;
  const focus = { position: actor.position, seated: 0, ready: false };
  return (elapsed, distance, ms, detail, cue) => {
    const dt = elapsed - last;
    last = elapsed;
    const performing = ms >= 0 || cue !== undefined;
    if (performing) clock = cue ?? ms;
    const motion = advance(dt, performing);
    const { x, z, yaw, step, seated, typing, sit, reach, play, beat } = motion;
    const t = elapsed;
    // Roll both seats out of the crossing before taking a step.
    chair.position.set(deskX, 0, lerp(-1.564, deskZ, motion.chair));
    chair.rotation.y = pi - 0.38 * (1 - motion.chair);
    stool.position.set(pianoX, 0, lerp(-1.63, deskZ, motion.stool));
    focus.seated = sit;
    focus.ready = motion.ready;
    const away = 1 - ease(distance, 5, 8);
    type(t, typing > 0 && away === 0);
    actor.visible = away < 1;
    actor.scale.setScalar(scale * (1 - away));
    actor.rotation.y = yaw;
    const py = lerp(standing, 1.224, seated);
    actor.position.set(x, py + 0.037 * Math.abs(step) - away, z);
    feet.position.set(x, floor + 0.005, z);
    feet.material.opacity = (1 - seated) * 0.64 * (1 - away);

    const u = beat % 1;
    const height = 4 * u * (1 - u) * (Math.floor(beat) === 5 ? 1.77 : 1.126);
    const side = Math.cos(pi * beat);
    const yBall = lerp(idle.y, 0.833 + height, play);
    ball.position.set(
      lerp(idle.x, 0.172 * side, play),
      yBall,
      lerp(idle.z, ballZ + 0.89 + 0.078 * height, play),
    );
    // Preserve the ball's orientation when it comes to rest after a flick.
    spin = (spin + (dt * play * pi) / 0.84) % (8 * pi);
    ball.rotation.set(0.1 + spin / 2, 0.23 + spin / 4, 0.2 - spin);
    shade.position.set(ball.position.x, floor + 0.006, ball.position.z);
    shade.scale.setScalar(0.83 + 0.53 * yBall);
    shade.material.opacity = 0.92 / (1 + yBall * yBall * 1.4);
    if (!actor.visible) {
      hands(clock, detail && performing ? reach : 0, detail && performing && reach > 0);
      return focus;
    }

    // Bend about the pelvis, keeping the seat and planted foot fixed.
    const pulse = Math.sin(clock * 0.004608);
    const lean =
      0.142 * typing +
      0.041 * (1 - seated) +
      0.16 * Math.sin(seated * pi) -
      0.109 * play +
      sit * (0.032 + 0.029 * pulse);
    const sway = play * 0.088 * side + 0.037 * step + sit * 0.046 * Math.sin(clock * 0.002304);
    body.rotation.set(lean, 0, sway);
    body.position.set(0, 1.047, 0).applyEuler(body.rotation);
    body.position.y -= 0.504;
    head.rotation.set(
      typing * (0.069 + 0.06 * Math.sin(t * 4)) +
        play * (0.441 - 0.354 * height) +
        sit * (0.225 + 0.063 * pulse),
      0.128 * typing * Math.sin(t * 2.6) -
        play * (0.126 - 0.175 * side) +
        sit * 0.14 * Math.sin(clock * 0.002304),
      -0.064 + 0.061 * Math.sin(t * 2.39) - sway,
    );
    eyes.scale.y = 1 - 0.958 * Math.max(0, Math.cos(1.74 * elapsed - 2)) ** 168;
    for (let j = 0; j < 2; j++) {
      const s = 2 * j - 1;
      const { shoulder, elbow, hand } = arms[j];
      const { hip, knee, shoe } = legs[j];
      const tap = Math.sin(t * 18.9 + s * 1.72);
      const lift = ease(sit, 0.08, 0.72);
      const engaged = Math.max(typing, lift);
      shoulder.rotation.set(
        lerp(-0.074 + s * 0.48 * step - 0.37 * play, -1.04 + 0.069 * tap, engaged) - lean,
        -s * 0.054 * typing,
        s * (0.15 + 0.395 * play - 0.12 * sway),
      );
      elbow.rotation.set(
        lerp(-0.37 - 0.17 * play, -0.628 - 0.1 * tap, engaged),
        0,
        s * (0.107 - 0.195 * typing),
      );
      hand.rotation.set(typing * (0.52 + 0.074 * tap), 0, 0.12 * s * play);
      const strike = play * Math.max(0, s * side) ** 4;
      const bend = 0.123 + 0.26 * strike + 0.51 * Math.max(0, s * step);
      const thigh = -0.064 - 0.841 * strike - 0.55 * s * step;
      hip.rotation.set(
        lerp(thigh, -1.59 + 0.162 * sit, seated) - lean,
        s * 0.042,
        s * 0.083 - sway,
      );
      knee.rotation.x = lerp(bend, 1.57 - 0.086 * sit, seated);
      shoe.rotation.x = lerp(-thigh - bend - 0.146 * strike, 0.106, seated);
    }
    hands(clock, reach, false);
    return focus;
  };
}
