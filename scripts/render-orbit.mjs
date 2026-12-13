// Use the dev server so the browser can import the unbundled scene.
// These are transparent WebGL renders. The HTML, type and sky remain responsive.
import { chromium } from 'playwright-core';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
try {
  const page = await browser.newPage();
  // Render in isolation, without the dev server's live reload or the studio.
  const url = 'http://localhost:' + Number(process.env.PORT || 4321) + '/';
  await page.route(url, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<audio id="melody" data-notes="[]"></audio>' }),
  );
  await page.goto(url);
  const posters = await page.evaluate(async () => {
    const { present } = await import('/src/scripts/orbit/stage.js');
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!gl) throw Error('WebGL 2 is required for rendering.');
    let ready;
    const crest = new Promise((resolve) => {
      ready = resolve;
    });
    const scene = present(canvas, gl, ready);
    const files = {};
    for (const mobile of [false, true]) {
      scene.resize(...(mobile ? [768, 1600] : [1920, 1200]));
      const frames = ['hello', 'software', 'music', 'club', 'writing'];
      for (const [i, name] of frames.entries()) {
        const state = {
          p: i,
          i,
          u: 0,
          arc: 0,
          t: [0.06, 0.84, 0.36, 0.4, 0.19][i],
          dt: i === 1 ? 2.14 : 0,
          mx: 0,
          my: 0,
          wave: 0,
          playing: false,
          ms: 0,
          mobile,
          action: Array(5).fill(10),
          turn: Array(5).fill(0),
        };
        if (i === 3) {
          scene.draw(state);
          await Promise.race([
            crest,
            new Promise((_, reject) => setTimeout(() => reject(Error('Missing club crest')), 4500)),
          ]);
        }
        scene.draw(state);
        files[name + (mobile ? '-phone' : '')] = canvas
          .toDataURL('image/webp', 0.915)
          .split(',')[1];
      }
    }
    return files;
  });
  for (const [name, base64] of Object.entries(posters)) {
    if (process.env.SCENE && name.split('-')[0] !== process.env.SCENE) continue;
    const bytes = Buffer.from(base64, 'base64');
    if (bytes.toString('ascii', 8, 12) !== 'WEBP' || bytes.length < 9000)
      throw Error('Unexpected render for ' + name);
    await writeFile('public/assets/orbit/' + name + '.webp', bytes);
    console.log(name, bytes.length);
  }
} finally {
  await browser.close();
}
