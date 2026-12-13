import { MathUtils } from 'three';
import { angelo } from '../orbit/angelo.js';
import { pi, shadow, box, flat, group } from './objects.js';

const { lerp, smoothstep: ease, clamp } = MathUtils;
const scale = 0.55;
const floor = 0.046;
const standing = floor + scale * 2.328;
const start = 7.4,
  interval = 0.84,
  touches = 8;
const end = start + touches * interval,
  duration = end + 3.9;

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

export function resident(scene, chair, ball, screen) {
  const { actor, body, head, arms, legs, eyes, pose } = angelo(scene);
  pose({ i: 0, u: 0, p: 0, t: 0, mx: 0, my: 0, arc: 0, wave: 0, kick: 0 });
  const type = terminal(screen);
  const feet = shadow(scene, 0, floor, 0, 1.42, 0.98);
  const shade = shadow(scene, 0, floor, 0, 1.08, 1.08);
  // The studio's sun uses a baked shadow map. Keep the moving parts out of it.
  for (const part of [actor, chair, ball])
    part.traverse((m) => {
      m.castShadow = false;
    });
  const idle = ball.position.clone();
  return (elapsed, distance) => {
    const t = elapsed % duration;
    // Reverse the route home, turning to face the direction of travel.
    const out = t < start,
      route = out ? t : start + end - t;
    const roll = ease(route, 4.1, 5.26),
      stand = ease(route, 4.85, 5.71);
    const walk = ease(route, 5.39, 6.97),
      play = ease(route, 6.84, start);
    const stride = Math.sin(pi * walk);
    const step = Math.sin(4 * pi * walk) * stride * (out ? 1 : -1);
    const seated = 1 - stand,
      typing = 1 - ease(route, 3.76, 4.39);
    const swivel = ease(route, 4.46, 5.49);
    const wave = ease(route, 4.74, 5.41) * (1 - ease(route, 5.69, 6.21));
    const away = 1 - ease(distance, 8, 18);
    chair.position.set(-0.813 + 0.37 * roll, 0, 0.185 - 0.55 * stand + 1.7 * away);
    chair.rotation.y = -pi / 2 + swivel * 1.76;
    type(t, typing > 0 && away === 0);
    const x = chair.position.x + 0.98 * walk - 0.1 * stand,
      z = 0.185 + 0.31 * stand + 0.429 * walk;
    const facing =
      lerp(chair.rotation.y, 1.484, ease(route, 5.32, 6.77)) -
      (out ? 0 : pi * ease(route, 5.37, 5.98) * (1 - ease(route, 6.52, 7.11)));
    actor.visible = away < 1;
    actor.scale.setScalar(scale * (1 - away));
    actor.rotation.y = facing;
    actor.position.set(x, lerp(1.22, standing, stand) + 0.055 * Math.abs(step) - away, z);
    feet.position.set(x, floor + 0.005, z);
    feet.material.opacity = stand * 0.64 * (1 - away);

    // Each integer beat is one touch. The two insteps alternate, with a
    // higher flick on the sixth. The last touch sends the ball back to rest.
    const beat = clamp((t - start) / interval, 0, touches);
    const u = beat % 1,
      arc = 4 * u * (1 - u);
    const height = arc * (Math.floor(beat) === 5 ? 1.84 : 1.126);
    const contact = ease(route, 6.46, start);
    const side = Math.cos(pi * beat);
    const xBall = x + Math.sin(facing) * (0.89 + 0.084 * height) + Math.cos(facing) * 0.172 * side;
    const zBall = z + Math.cos(facing) * 0.89 - Math.sin(facing) * 0.172 * side;
    const lift = ease(route, start - 0.209, start);
    const yBall = lerp(idle.y, 0.833, lift) + height;
    ball.position.set(lerp(idle.x, xBall, contact), yBall, lerp(idle.z, zBall, contact));
    ball.rotation.set(
      0.1 + contact * 1.1 + (beat * pi) / 2,
      0.23 + (beat * pi) / 4,
      0.2 + contact * 0.44 - beat * pi,
    );
    shade.position.set(ball.position.x, floor + 0.006, ball.position.z);
    shade.scale.setScalar(0.83 + 0.53 * yBall);
    shade.material.opacity = 0.92 / (1 + yBall * yBall * 1.4);
    if (!actor.visible) return actor.position;

    // Bend about the pelvis, keeping the seat and planted foot fixed.
    const lean = 0.142 * typing + 0.041 * stand + 0.16 * Math.sin(stand * pi) - 0.109 * play;
    const sway = play * 0.088 * side + 0.037 * step;
    body.rotation.set(lean, 0, sway);
    body.position.set(0, 1.047, 0).applyEuler(body.rotation);
    body.position.y -= 0.504;
    head.rotation.set(
      typing * (0.069 + 0.06 * Math.sin(t * 4)) + play * (0.441 - 0.354 * height) - 0.37 * wave,
      0.128 * typing * Math.sin(t * 2.6) + wave * 0.58 - play * (0.126 - 0.175 * side),
      -0.064 + 0.061 * Math.sin(t * 2.39) - sway,
    );
    eyes.scale.y = 1 - 0.958 * Math.max(0, Math.cos(1.74 * t - 2)) ** 168;
    for (let j = 0; j < 2; j++) {
      const s = 2 * j - 1;
      const { shoulder, elbow, hand } = arms[j];
      const { hip, knee, shoe } = legs[j];
      const tap = Math.sin(t * 18.9 + s * 1.72);
      const hello = j ? wave : 0;
      shoulder.rotation.set(
        lerp(-0.074 + s * 0.48 * step - 0.37 * play, -1.04 + 0.069 * tap, typing) - lean,
        -s * 0.054 * typing,
        s * (0.15 + 0.395 * play - 0.12 * sway + hello * 1.93),
      );
      elbow.rotation.set(
        lerp(-0.37 - 0.17 * play, -0.628 - 0.1 * tap, typing),
        0,
        s * (0.107 - 0.195 * typing + hello * 0.512 * Math.cos(13 * t)),
      );
      hand.rotation.set(typing * (0.52 + 0.074 * tap), 0, 0.12 * s * play + 0.19 * hello);
      const strike = play * Math.max(0, s * side) ** 4;
      const bend = 0.123 + 0.26 * strike + 0.51 * Math.max(0, s * step);
      const thigh = -0.064 - 0.841 * strike - 0.55 * s * step;
      hip.rotation.set(lerp(thigh, -1.59, seated) - lean, s * 0.042, s * 0.083 - sway);
      knee.rotation.x = lerp(bend, 1.57, seated);
      shoe.rotation.x = lerp(-thigh - bend - 0.146 * strike, 0.106, seated);
    }
    return actor.position;
  };
}
