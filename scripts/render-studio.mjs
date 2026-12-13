// Recreate all four fallback posters from the same room and seated pose as
// the live scene, with the sky and navigation left to the page.
import { chromium } from 'playwright-core';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
try {
  const url = 'http://localhost:' + Number(process.env.PORT || 4321) + '/';
  for (const dark of [false, true]) {
    const page = await browser.newPage({ reducedMotion: 'reduce', deviceScaleFactor: 2 });
    await page.route(url, (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<html data-theme="${dark ? 'dark' : 'light'}">
      <section class="cover">
        <div class="stage"><canvas></canvas>
          <i data-pin="club"></i><i data-pin="writing"></i>
          <i data-pin="piano"></i><i data-pin="work"></i>
        </div>
        <dialog id="flight"><div class="panorama"></div></dialog>
      </section></html>`,
      }),
    );
    await page.goto(url);
    const renders = await page.evaluate(async () => {
      const { mount } = await import('/src/scripts/studio/view.js');
      const stage = document.querySelector('.stage');
      const canvas = document.querySelector('canvas');
      const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      if (!gl) throw Error('WebGL 2 is required.');
      const files = [];
      let model;
      for (const width of [1708, 780]) {
        stage.style.width = width / 2 + 'px';
        stage.style.height = Math.round((width * 788) / 854) / 2 + 'px';
        // A fixed size removes dependence on the machine's pixel density.
        if (!model) model = await mount(stage, gl);
        else
          await new Promise((resolve) =>
            new ResizeObserver(([entry], observer) => {
              observer.disconnect();
              resolve(entry.contentRect.width);
            }).observe(stage),
          );
        files.push(canvas.toDataURL('image/webp', 0.92).split(',')[1]);
      }
      return files;
    });
    for (const [i, base64] of renders.entries()) {
      const bytes = Buffer.from(base64, 'base64');
      const file = 'room' + (dark ? '-night' : '') + (i ? '-780' : '') + '.webp';
      if (bytes.toString('ascii', 8, 12) !== 'WEBP' || bytes.length < 20000)
        throw Error('Bad render ' + file);
      await writeFile('public/assets/studio/' + file, bytes);
      console.log(file, bytes.length);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
