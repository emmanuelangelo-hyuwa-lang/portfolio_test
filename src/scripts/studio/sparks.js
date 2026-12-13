import { Sprite, SpriteMaterial } from 'three';
import { paint } from './objects.js';

// Each attack on the keyboard releases a point of light from the same key.
// Pool the sprites so playing a whole passage creates no new GPU resources.
export function sparks(keyboard) {
  const map = paint(96, 96, (c) => {
    const halo = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    halo.addColorStop(0, '#dcffff');
    halo.addColorStop(0.24, '#69ffbba4');
    halo.addColorStop(1, '#4bffdd00');
    c.fillStyle = halo;
    c.fillRect(0, 0, 96, 96);
    c.fillStyle = '#fffce4';
    c.beginPath();
    c.moveTo(48, 8);
    c.quadraticCurveTo(50, 46, 80, 48);
    c.quadraticCurveTo(50, 50, 48, 88);
    c.quadraticCurveTo(46, 50, 16, 48);
    c.quadraticCurveTo(46, 46, 48, 8);
    c.fill();
  });
  const pool = Array.from({ length: 18 }, () => {
    const spark = new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false }));
    spark.visible = false;
    spark.raycast = () => {};
    keyboard.parent.add(spark);
    return spark;
  });
  let cursor = 0,
    held = new Set(),
    live = false;
  return {
    get active() {
      return live;
    },
    strike(keys) {
      for (const note of keys.keys()) {
        if (held.has(note)) continue;
        const spark = pool[cursor++ % pool.length];
        spark.userData.start = performance.now();
        spark.userData.x = keyboard.instanceMatrix.array[(note - 24) * 16 + 12];
        live = spark.visible = true;
      }
      held = new Set(keys.keys());
    },
    update(now) {
      live = false;
      for (const spark of pool) {
        if (!spark.visible) continue;
        const t = Math.max(0, (now - spark.userData.start) / 980);
        if (t >= 1) {
          spark.visible = false;
          continue;
        }
        live = true;
        const x = spark.userData.x;
        spark.position.set(x + 0.056 * Math.sin(t * 5 + x * 8), 0.975 + 0.85 * t, 0.532);
        spark.scale.setScalar(0.139 + 0.065 * Math.sin(t * 7));
        spark.material.opacity = 1 - t * t;
      }
    },
  };
}
