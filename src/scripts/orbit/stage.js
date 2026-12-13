import {
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  HemisphereLight,
  DirectionalLight,
  MathUtils,
  Color,
} from 'three';
import { group } from './forms.js';
import { angelo } from './angelo.js';
import { transit } from './transit.js';
import { worlds } from './worlds.js';

const { lerp } = MathUtils;
// Each cue is the position, scale and facing of the same figure, in stage units.
const marks = [
  [0, -0.04, 0, 1.18, 0],
  [-0.21, 1.08, 0.802, 0.716, -0.075],
  [0, 0.23, 0, 0.928, 0.06],
  [0.62, 0.34, -0.08, 0.912, -0.21],
  [0, 0.6, -0.14, 0.835, 0.05],
  [0, 0, -7, 0.37, 0.2],
];

export function present(canvas, gl, redraw) {
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  const camera = new PerspectiveCamera(34, 1, 0.1, 55);
  camera.position.z = 12;
  const scene = new Scene();
  const sky = new HemisphereLight('#fff7ee', '#ffd7e6', 1.61);
  const key = new DirectionalLight('#ffead3', 2.45);
  const rim = new DirectionalLight('#f5eeff', 3.6);
  const reflected = new DirectionalLight('#c9caff', 1.22);
  key.position.set(-3, 5, 4);
  rim.position.set(2, 3, -4);
  reflected.position.set(4, 1, 2);
  scene.add(sky, key, rim, reflected);
  const tunnel = transit(scene);
  const cast = group(scene);
  const { actor, pose } = angelo(cast);
  const sets = worlds.map((build) => {
    const prop = group(cast);
    let run;
    return {
      prop,
      animate(...args) {
        run ??= build(prop, redraw);
        run(...args);
      },
    };
  });
  const edges = ['#ffe0bf', '#ebd3ff', '#9ddaff', '#faffbe', '#fff4d6', '#ffc7a2'].map(
    (c) => new Color(c),
  );
  let width = 1,
    height = 1;
  return {
    resize(w, h) {
      width = w;
      height = h;
      const scale = Math.min(devicePixelRatio, 1.65, 2000 / w, 1650 / h);
      renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    draw({ p, i, u, arc, t, mx, my, wave, playing, ms, mobile }) {
      const span = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
      const aspect = width / height;
      const side = i % 2 ? -1 : 1;
      const size = mobile ? Math.min(0.573, aspect * 1.194) : Math.min(1, aspect * 0.633);
      const shift = mobile ? 0 : span * aspect * 0.216;
      const baseY = mobile ? -span * 0.129 : 0;
      const nextSide = i === 4 ? 0 : -side;
      const dx = lerp(side, nextSide, u) * shift;
      const rise = arc * (i % 2 ? -0.38 : 0.15);
      const spin = arc * arc * (i % 2 ? -1 : 1);
      cast.position.set(dx, baseY + 0.074 * Math.sin(t * 1.88) * size + rise * size, 0);
      cast.scale.setScalar(size);
      cast.rotation.set(my * 0.043, mx * 0.12, -0.019 * mx);
      const [x, y, z, k, r] = marks[i].map((v, j) => lerp(v, marks[i + 1][j], u));
      const flyBy = i === 0 || i === 4;
      const distance = flyBy ? 1.63 : i === 2 ? -1.33 : 1.31;
      actor.position.set(
        x + arc * (i === 3 ? 0.45 : 0.04),
        y - arc * (i === 0 ? 0.61 : 0.28),
        z + arc * distance,
      );
      const turn = [-0.81, -0.49, 0.94, Math.PI * 2 * u, -Math.PI * 2 * u][i];
      const bank = [-0.94, Math.PI * 2 * u, 0.84, -0.53, 1.32][i];
      actor.rotation.set(
        -0.075 + spin * 0.179,
        i >= 3 ? turn : turn * arc,
        r + (i === 1 ? bank : bank * arc),
      );
      actor.scale.setScalar(k * (1 + arc * (i === 2 ? -0.28 : 0.089)));
      tunnel(i, u, arc, t, dx);
      const beat = playing ? 1 : Math.max(0, 1 - Math.abs(p - 2)) * 0.55;
      pose(i, u, arc, playing ? ms * 0.001 : t, mx, my, wave, beat);
      rim.color.copy(edges[i]).lerp(edges[i + 1], u);
      sets.forEach(({ prop, animate }, index) => {
        const phase = p - index,
          d = Math.abs(phase);
        // Keep transforms invertible when merging a newly reached set.
        prop.visible = d < 0.75;
        if (!prop.visible) return;
        const transition = MathUtils.smoothstep(d, 0.18, 0.754);
        const direction = phase < 0 ? -1 : 1;
        prop.rotation.set(
          0.34 * transition,
          -0.218 + index * 0.081 + phase * (index % 2 ? -2 : 2),
          0.035 * Math.sin(t) + transition * direction * 1.49,
        );
        prop.position.set(
          -side * direction * transition * 1.99,
          -transition * 3.09,
          -transition * 10,
        );
        prop.scale.setScalar((1 - transition) * [1, 0.954, 1, 0.99, 1][index]);
        // The ball comes through the foreground before the football scene lands.
        if (index === 3 && phase < 0) {
          prop.position.set((-cast.position.x / size) * transition, 0, -transition);
          prop.rotation.set(0.07, 0, 0.16);
          prop.scale.setScalar((1 - transition ** 6) * 0.99);
        }
        animate(t, phase, playing, ms, mobile);
      });
      renderer.render(scene, camera);
    },
  };
}
