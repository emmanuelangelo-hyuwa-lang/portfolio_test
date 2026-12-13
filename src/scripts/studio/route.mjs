import { MathUtils } from 'three';

const { clamp, smoothstep: ease, lerp } = MathUtils;
const { PI, sin, cos } = Math;
export const deskX = -1.59,
  pianoX = 1.725,
  deskZ = -2.49,
  ballZ = 0.24;
const seconds = 0.84,
  touches = 8;
const toward = (a, b, step) => a + clamp(b - a, -step, step);

// The two seats share one clear strip across the window. Both routes to
// the ball must round the same corner before entering the narrow aisle.
export function route() {
  let x = deskX,
    z = deskZ,
    yaw = PI,
    seat = 1,
    stride = 0,
    walking = 0;
  let stop = 'desk',
    time = 0,
    atBall = 0,
    hold = 0,
    settle = 0,
    touchesLeft = touches;
  return function advance(dt, performing) {
    const previousX = x,
      previousZ = z;
    if (performing) hold = 0.62;
    else hold = Math.max(0, hold - dt);
    // Finish the current touch before turning, including an interrupted high flick.
    if (performing && atBall) touchesLeft = Math.min(touchesLeft, Math.ceil(time / seconds));
    if (stop === 'ball' && z === ballZ) {
      if (performing && !atBall) stop = 'piano';
      else {
        time += dt;
        atBall =
          clamp(time / 0.32, 0, 1) *
          (1 - ease(time, touchesLeft * seconds, touchesLeft * seconds + 0.36));
        if (time >= touchesLeft * seconds + 0.36) {
          stop = performing ? 'piano' : 'desk';
          time = atBall = 0;
        }
      }
    } else if (performing) {
      stop = 'piano';
      time = 0;
    } else if (stop === 'piano' && !hold) {
      stop = 'ball';
      touchesLeft = touches;
      time = 0;
    } else if (stop === 'desk' && seat === 1) {
      time += dt;
      if (time > 4.5) {
        stop = 'ball';
        time = 0;
        touchesLeft = touches;
      }
    }
    const target = stop === 'desk' ? deskX : stop === 'piano' ? pianoX : 0;
    const endZ = stop === 'ball' ? ballZ : deskZ;
    const arrived = x === target && z === endZ;
    const sitting = arrived && stop !== 'ball';
    seat = toward(seat, Number(sitting), dt / (sitting ? 0.64 : 0.52));
    const seated = ease(seat, 0, 1);
    const direction = x !== target ? (Math.sign(target - x) * PI) / 2 : endZ > z ? 0 : PI;
    let angle = arrived ? (sitting ? PI : 0) : direction;
    if (!arrived && !seat) {
      // Brake at corners. Turn toward the next segment while slowing down.
      const along = z !== deskZ || (x === 0 && stop === 'ball');
      const dest = along ? endZ : target;
      const gap = Math.abs(dest - (along ? z : x));
      if (along) angle = endZ > z ? 0 : PI;
      // Plant the feet during a reversal, then accelerate into the new stride.
      const speed = Math.min(2.23, 0.71 + gap * 3) * ease(cos(angle - yaw), -0.36, 0.38);
      if (along) z = toward(z, dest, speed * dt);
      else x = toward(x, dest, speed * dt);
      if (gap < 0.42) {
        const next = along && endZ === deskZ ? direction : stop === 'ball' ? 0 : PI;
        angle += Math.atan2(sin(next - angle), cos(next - angle)) * (1 - ease(gap, 0, 0.42));
      }
    }
    if (seat > 0 && !arrived)
      angle = lerp(PI, angle < 0 ? angle + 2 * PI : angle, 1 - ease(seat, 0.04, 0.63));
    const delta = angle - yaw;
    yaw += clamp(Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 12)), -dt * 8, dt * 8);
    const travel = Math.hypot(x - previousX, z - previousZ);
    stride += (travel * PI) / 0.472;
    walking = toward(walking, Number(travel > 0), dt * 6);
    settle = toward(settle, Number(sitting && stop === 'piano' && seat === 1), dt / 0.16);
    return {
      x,
      z,
      yaw,
      seated,
      step: walking * sin(stride),
      typing: x === deskX ? ease(seat, 0.52, 1) : 0,
      chair: x === deskX ? ease(seat, 0.16, 0.86) : 0,
      stool: x === pianoX ? ease(seat, 0.16, 0.86) : 0,
      sit: x === pianoX ? seated : 0,
      reach: x === pianoX ? ease(seat, 0.69, 1) : 0,
      ready: seat === 1 && settle === 1 && stop === 'piano',
      play: atBall,
      beat: Math.min(touchesLeft, time / seconds),
    };
  };
}
