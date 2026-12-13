import {
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  HemisphereLight,
  DirectionalLight,
  MathUtils,
  Color,
} from 'three';
import { group, pi } from './forms.js';
import { angelo } from './angelo.js';
import { glider } from './glider.js';
import { pixels, transit } from './transit.js';
import { worlds } from './worlds.js';

const { lerp, smoothstep: smooth } = MathUtils;
const colors = ['#fff0da', '#ebd3ff', '#9ddaff', '#faffbe', '#fff4d6', '#ffc7a2'].map(
  (c) => new Color(c),
);

// Normalized screen origins leave each set its own scale, depth and blocking.
// The actor moves independently so a cut can match the position of a prop.
function direct(actor, state) {
  const { p, t, mobile, wide, action } = state;
  const sway = Math.sin(t * 1.82);
  const stunt = action[2] < 1.18 ? action[2] / 1.18 : 0;
  const jump = Math.sin(stunt * pi);
  const board = (mobile ? 0.289 : 0.215) * wide;
  const musicX = board * Math.sin(t * 0.379 - 0.94);
  let x, y, z, scale, pitch, yaw, bank;
  if (p < 1.4) {
    const dive = smooth(p, 0.119, 0.786),
      fly = Math.sin(dive * pi);
    x = lerp((mobile ? 0 : 0.089) * wide, (mobile ? 0 : -0.213) * wide - 0.514, dive) - fly * 0.72;
    y = lerp(mobile ? -0.368 : -1.204, mobile ? 0.273 * state.height : 0.26, dive) + fly * 0.883;
    z = fly * 2.734 + dive * 1.254;
    pitch = -0.01 + fly * 0.27;
    yaw = -fly * 1.334;
    bank = fly * 1.034;
    scale = (mobile ? 0.96 : 0.827) * (1 + 0.153 * fly) * (1 - smooth(p, 0.34, 0.743));
  } else if (p < 3.476) {
    // A single reversible leap over the departing keys. The ball passes
    // in front of the kit change, on a separate plane from the player.
    const launch = smooth(p, 1.38, 1.857);
    const sweep = Math.sin(launch * pi);
    const jumpOff = smooth(p, 2.14, 2.55),
      land = smooth(p, 2.55, 2.89);
    const flight = (jumpOff + land) / 2;
    const out = smooth(p, 3.134, 3.476);
    const height = Math.sin(flight * pi);
    const startX = lerp(-0.458, musicX, launch);
    const endX = (mobile ? 0 : 0.204) * wide + 0.21;
    x = lerp(startX, 0, jumpOff) + endX * land - 0.48 * out;
    y =
      lerp(
        lerp(0.13, mobile ? 0.312 : -1.064, launch) +
          sweep * (mobile ? 0.63 : -0.286) +
          jump * 0.992,
        mobile ? 0.144 : -0.072,
        flight,
      ) +
      height * 0.66 +
      out * 0.41;
    z = -1.9 + launch * 2.66 + 2.863 * sweep - 0.76 * flight - 1.24 * height + 3.872 * out;
    pitch = 0.041 * flight;
    yaw = -(1 - launch) * pi * 2 + 0.85 * height - out * 1.21;
    bank = -pi * 2 * stunt + 0.33 * height + out * 1.149;
    scale = launch * lerp(mobile ? 0.65 : 0.504, 0.938, flight) * (1 - smooth(out, 0.39, 1));
  } else {
    const arrive = smooth(p, 3.513, 3.862);
    // Swing up from behind the notebook and fly into the studio.
    const exit = smooth(p, 4.17, 4.924);
    const swoop = Math.sin(pi * exit);
    x = (mobile ? 0 : lerp(-0.185, 0.18, exit)) * wide - 0.123 + (1 - arrive) * 2;
    y = -0.077 - (1 - arrive) * 2.9 + swoop * 0.5;
    z = -0.618 - 1.57 * (1 - arrive) + swoop * 2.1;
    yaw = 0.48 * swoop;
    pitch = 0.162 - 0.19 * swoop;
    bank = -0.184 - 0.71 * swoop;
    scale = arrive * (mobile ? 1.017 : 1.063) * (1 - smooth(exit, 0.24, 1));
  }
  actor.visible = scale > 0.003;
  actor.position.set(x, y + 0.061 * sway, z);
  actor.rotation.set(pitch, yaw, bank);
  actor.scale.setScalar(scale);
}

function dress(prop, index, state) {
  const { p, t, wide, mobile, mx, my } = state;
  const phase = p - index;
  const hold = 1 - smooth(Math.abs(phase), 0.104, 0.549);
  const drift = hold * 0.052 * Math.sin(t * 1.6 + 0.59 * index);
  let size;
  if (index === 0) {
    const out = smooth(p, 0.127, 0.626);
    prop.position.set(wide * (mobile ? 0 : 0.081) + out * 1.2, -0.45 + drift, -5 * out);
    prop.rotation.set(0.071 + my * 0.061, -0.168 + 0.137 * mx + out * 1.17, 0.022 - out * 0.83);
    size = (1 - out) * (mobile ? 1.015 : 1.178);
  } else if (index === 1) {
    const enter = 1 - smooth(p, 0.318, 0.844);
    const zoom = smooth(p, 1.125, 1.572);

    size = (mobile ? 0.935 : 0.85) * (1 - enter) * (1 + zoom * 2.3);
    const x = lerp((mobile ? 0 : -0.197) * wide, 0, zoom);
    const lift = (mobile ? 0.333 : 0.092) * state.height * (1 - zoom);
    prop.position.set(
      x,
      drift + lift + 0.75 * zoom * size - enter * 0.864,
      -2.121 * enter + zoom * 2.419,
    );
    prop.rotation.set(
      0.084 * hold,
      0.19 * hold + enter * 1.46 + mx * 0.097 * hold,
      -0.058 * hold - 0.56 * enter,
    );
    if (state.race) {
      prop.position.set(0, -0.22 + drift, 0);
      prop.rotation.set(0.12, 0.095, -0.035);
      size = 1;
    }
    if (p >= 1.53) size = 0;
  } else if (index === 2) {
    const a = smooth(p, 1.417, 1.862);
    const b = smooth(p, 2.09, 2.49);
    prop.position.set(
      0,
      (mobile ? -1.116 : -2.089) - 1.39 * (1 - a) - b * 2.11,
      -3 * (1 - a) - b * 2.62,
    );
    prop.rotation.set(0.06 * my, 0.079 * mx, 0.048 + 0.694 * (1 - a) - 0.798 * b);
    size = a * (1 - b);
  } else if (index === 3) {
    const a = smooth(p, 2.25, 2.495);
    const b = smooth(p, 3.132, 3.518);
    const settle = smooth(p, 2.558, 2.835);
    prop.position.set(
      (mobile ? 0 : 0.204) * wide * settle - b * wide * 0.294,
      drift * settle + b * 1.931,
      1.731 * b,
    );
    prop.rotation.set(my * 0.049, mx * 0.062, -0.061 + b * 1.731);
    size = a * (1 - b);
  } else {
    const a = smooth(p, 3.373, 3.842);
    const b = smooth(p, 4.113, 4.714);
    prop.position.set(
      (mobile ? 0 : -0.185) * wide + wide * 0.185 * b,
      drift - 3.72 * (1 - a) - 1.947 * b,
      1.16 + b * 3.44,
    );
    prop.rotation.set(
      0.046 * my - 1.143 * (1 - a),
      0.279 * hold + 0.104 * mx + 0.7 * b,
      0.027 - (1 - a) * 0.449 - 0.359 * b,
    );
    size = (mobile ? 0.908 : 0.878) * a * (1 - b);
  }
  prop.visible = size > 0.002;
  prop.scale.setScalar(Math.max(size, 0.001));
  return hold;
}

export function present(canvas, gl, redraw) {
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  const camera = new PerspectiveCamera(34, 1, 0.1, 55);
  camera.position.z = 12;
  const span = 2 * camera.position.z * Math.tan((camera.fov * pi) / 360);
  const scene = new Scene();
  const sky = new HemisphereLight('#fff7ee', '#ffd7e6', 1.47);
  const key = new DirectionalLight('#ffead3', 2.31);
  const rim = new DirectionalLight('#f5eeff', 4.11);
  const reflected = new DirectionalLight('#c9caff', 1.12);
  key.position.set(-3, 5, 4);
  rim.position.set(2, 3, -4);
  reflected.position.set(4, 1, 2);
  scene.add(sky, key, rim, reflected);
  const tunnel = transit(scene);
  const wipe = pixels(scene);
  const cast = group(scene);
  const player = angelo(cast);
  const { actor, pose } = player;
  const glide = glider(cast);
  const sets = worlds.map((build) => ({ prop: group(cast), build }));
  function prepare(index) {
    const set = sets[index];
    if (set) set.run ??= set.build(set.prop, redraw);
  }
  return {
    prepare,
    resize(w, h) {
      const scale = Math.min(devicePixelRatio, 1.65, 2000 / w, 1650 / h);
      renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    draw(state) {
      const { i, p, u, mobile, action, turn } = state;
      const size = state.race
        ? Math.min(1.51, camera.aspect * 1.42)
        : mobile
          ? Math.min(0.573, camera.aspect * 1.194)
          : Math.min(1, camera.aspect * 0.633);
      const wide = (span * camera.aspect) / size;
      const kit = (turn[3] + (action[3] < 0.57 ? 1 : 0)) % 2;
      const kick = action[3] < 0.96 ? Math.sin((pi * action[3]) / 0.96) : 0;
      const shot = { ...state, wide, kit, kick, height: span / size };
      cast.position.y = mobile ? -span * 0.129 : 0;
      cast.scale.setScalar(size);
      const typing = p >= 0.725 && p <= 1.39;
      if (!typing && actor.parent !== cast) {
        cast.add(actor);
        for (const leg of player.legs) leg.hip.visible = true;
        for (const arm of player.arms) arm.hand.rotation.x = 0;
      }
      direct(actor, shot);
      if (actor.visible || typing) pose(shot);
      rim.color.copy(colors[i]).lerp(colors[i + 1], u);
      glide(shot);
      tunnel(shot);
      wipe(p, camera.aspect, span);
      sets.forEach((set, index) => {
        const settled = dress(set.prop, index, shot);
        if (!set.prop.visible) return;
        prepare(index);
        set.run({
          ...shot,
          player: typing ? player : null,
          settled,
          phase: p - index,
          action: action[index],
          turn: turn[index],
        });
      });
      renderer.render(scene, camera);
    },
  };
}
