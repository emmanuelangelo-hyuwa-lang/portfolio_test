import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { notes } from '../src/data/melody.mjs';

const base = process.env.PREVIEW_URL || 'http://localhost:4321';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const errors = [];
async function open(options = {}, disableGL = false) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  if (disableGL)
    await page.addInitScript(() => {
      const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (id, ...args) {
        return id === 'webgl2' ? null : context.call(this, id, ...args);
      };
    });
  await page.goto(base);
  const skip = page.locator('.skip-tour');
  if (await skip.isVisible()) {
    await skip.click();
    await page.locator('.reel').waitFor({ state: 'hidden' });
  }
  return page;
}
async function pinPosition(page) {
  return page.locator('[data-pin=club]').evaluate((el) => el.style.left);
}
async function checkAudio(page, walks = false) {
  const audio = page.locator('#melody');
  assert.ok(await audio.evaluate((el) => el.paused));
  await page.locator('[data-pin=piano]').click();
  if (walks) {
    await page.waitForTimeout(1150);
    assert.ok(await audio.evaluate((el) => el.paused && el.currentTime === 0));
    assert.equal(await page.locator('.hero-actions [data-listen]').innerText(), 'Cancel Melody');
  }
  await page.waitForFunction(() => document.querySelector('#melody').currentTime > 0.15);
  assert.equal(await page.locator('.hero-actions [data-listen]').innerText(), 'Pause Melody');
  assert.ok(
    (await audio.evaluate((el) => el.duration)) > Math.max(...notes.map((e) => e[2])) / 1000,
  );
}

try {
  assert.ok(
    notes.length > 100 && notes.every(([n, start, end]) => n >= 24 && n < 84 && end > start),
  );
  const page = await open({ viewport: { width: 1440, height: 900 } });
  const stage = page.locator('.stage.rendered');
  await stage.waitFor();
  // The room should wake up without a pointer and the camera should be
  // usable from the keyboard, even after a pause.
  const lens = page.locator('[data-zoom]');
  await lens.press('Enter');
  await page.locator('.stage.following').waitFor();
  assert.equal(await lens.getAttribute('aria-pressed'), 'true');
  await page.locator('#pause-gravity').click();
  await page.locator('.cover.still').waitFor();
  await page.locator('[data-turn="0"]').click();
  await page.locator('.stage.following').waitFor({ state: 'detached' });
  assert.equal(await lens.getAttribute('aria-pressed'), 'false');
  await page.locator('#pause-gravity').click();
  const initial = await pinPosition(page);
  assert.ok(initial);
  const bounds = await stage.boundingBox();
  const point = (x, y) => [bounds.x + bounds.width * x, bounds.y + bounds.height * y];
  await page.mouse.move(...point(0.47, 0.71));
  await page.mouse.down();
  await page.mouse.move(...point(0.68, 0.97), { steps: 5 });
  await page.mouse.up();
  await page.waitForFunction(
    (start) => document.querySelector('[data-pin=club]').style.left !== start,
    initial,
  );
  await page.locator('[data-turn="0"]').click();
  await page.waitForFunction(
    (start) => document.querySelector('[data-pin=club]').style.left === start,
    initial,
  );
  const dark = page.waitForResponse((r) => r.url().endsWith('/studio/night.webp'));
  await page.mouse.click(...point(0.384, 0.35));
  await dark;
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await checkAudio(page, true);
  await page.locator('.stage.following').waitFor();
  assert.equal(await lens.getAttribute('aria-pressed'), 'true');
  await page.waitForFunction(() => document.querySelector('#melody').currentTime > 2.6);
  await lens.click();
  await page.locator('.stage.following').waitFor({ state: 'detached' });
  assert.equal(await lens.getAttribute('aria-pressed'), 'false');
  await page.locator('.hero-actions [data-listen]').click();
  assert.ok(await page.locator('#melody').evaluate((a) => a.paused));
  await page.locator('[data-pin=work]').click();
  await page.waitForURL('**/projects.html');
  await page.close();
  console.log(
    '3D rendering, drag, reset, lamp, piano playback, automatic and manual camera and work link passed.',
  );

  const mobile = { viewport: { width: 375, height: 812 }, hasTouch: true, reducedMotion: 'reduce' };
  const phone = await open(mobile);
  await phone.locator('[data-turn="0"]').tap();
  await phone.locator('.stage.rendered').waitFor();
  await phone.locator('[data-zoom]').tap();
  await phone.locator('.stage.following').waitFor();
  await phone.locator('[data-zoom]').tap();
  await phone.locator('[data-pin=club]').waitFor();
  const resting = await pinPosition(phone);
  await checkAudio(phone);
  assert.equal(await pinPosition(phone), resting);
  await phone.locator('[data-name]').tap();
  assert.ok(await phone.locator('#melody').evaluate((a) => a.paused));
  await phone.keyboard.press('Escape');
  await phone.locator('[data-turn="1"]').tap();
  await phone.waitForFunction(
    (start) => document.querySelector('[data-pin=club]').style.left !== start,
    resting,
  );
  await phone.locator('[data-pin=club]').tap();
  await phone.waitForURL('**/projects/minerva-fc');
  await phone.close();
  console.log('Touch controls, reduced motion, name menu pause and Minerva FC link passed.');

  const tour = await open({ viewport: { width: 1366, height: 768 } });
  const flight = tour.locator('#flight');
  await tour.locator('[data-turn="-1"]').click();
  await tour.locator('[data-enter]').click();
  await flight.locator('canvas').waitFor();
  await tour.waitForTimeout(1550);
  const project = flight.locator('[data-panel=desk] a:visible');
  assert.match(await project.getAttribute('href'), /minerva-connect$/);
  for (const slug of [
    'forum-customizer',
    'ancestor-calendar',
    'tracktest-arena',
    'minerva-connect',
  ]) {
    const next =
      slug === 'minerva-connect'
        ? null
        : tour.waitForResponse(
            (r) => r.url().includes('/assets/projects/') && r.url().endsWith('.webp') && r.ok(),
            { timeout: 6000 },
          );
    await flight.getByRole('button', { name: 'Next project' }).click();
    if (next) await next;
    assert.ok((await project.getAttribute('href')).endsWith(slug));
  }
  await tour.keyboard.press('ArrowRight');
  assert.equal(await flight.getAttribute('data-at'), 'piano');
  await flight.locator('[data-panel=piano] [data-listen]').click();
  await tour.waitForFunction(() => document.querySelector('#melody').currentTime > 1.2);
  await tour.keyboard.press('a');
  assert.ok(await tour.locator('#melody').evaluate((el) => el.paused));
  await flight.locator('[data-panel=piano] [data-listen]').click();
  await tour.waitForFunction(() => !document.querySelector('#melody').paused);
  await tour.mouse.click(683, 520);
  assert.ok(await tour.locator('#melody').evaluate((el) => el.paused));
  await tour.keyboard.press('ArrowRight');
  assert.equal(await flight.getAttribute('data-at'), 'books');
  await flight.getByRole('button', { name: 'Next essay' }).click();
  assert.match(
    await flight.locator('[data-panel=books] a:visible').getAttribute('href'),
    /debugging-is-fun-until-it-isnt/,
  );
  await flight.locator('[data-stop=club]').click();
  assert.match(
    await flight.locator('[data-panel=club] a:visible').getAttribute('href'),
    /minerva-fc$/,
  );
  await flight.locator('[data-lights]').click();
  assert.equal(await tour.locator('html').getAttribute('data-theme'), 'dark');
  await tour.keyboard.press('Escape');
  await tour.locator('.stage.rendered canvas').waitFor();
  assert.ok(await tour.locator('[data-enter]').evaluate((el) => el === document.activeElement));
  await tour.close();
  console.log(
    'Studio entry, project slides, piano keys, essays, club, lights and keyboard exit passed.',
  );

  const small = await open(mobile);
  await small.locator('[data-enter]').tap();
  await small.locator('#flight canvas').waitFor();
  for (const station of ['desk', 'club', 'piano', 'books']) {
    await small.locator('[data-stop=' + station + ']').tap();
    await small.waitForFunction(
      () => !!document.querySelector('#flight [data-panel]:not([hidden]) a:not([hidden])'),
    );
    const box = await small.locator('[data-panel=' + station + ']').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 375 && box.y + box.height <= 812);
  }
  await small.locator('[data-outside]').tap();
  await small.locator('.stage canvas').waitFor();
  await small.locator('[data-enter]').tap();
  await small.locator('#flight canvas').waitFor();
  await small.locator('[data-stop=books]').tap();
  await small.waitForTimeout(150);
  await small.touchscreen.tap(147, 403);
  // The preview build rewrites blog-host links to local article files.
  await small.waitForURL((url) =>
    ['/chess-has-a-serious-problem', '/articles/chess-has-a-serious-problem.html'].includes(
      url.pathname,
    ),
  );
  assert.ok((await small.locator('.prose').first().innerText()).length > 300);
  await small.close();
  console.log('Touch tour, repeat entry, and opening an article by tapping a 3D book passed.');

  const fallback = await open(mobile, true);
  await fallback.locator('.stage').hover();
  await fallback.locator('.turn').waitFor({ state: 'hidden' });
  assert.match(
    await fallback.locator('.room-poster').evaluate((p) => getComputedStyle(p).backgroundImage),
    /room-780\.webp/,
  );
  assert.ok(await fallback.locator('[data-work]').isVisible());
  await checkAudio(fallback);
  await fallback.locator('[data-pin=writing]').tap();
  await fallback.locator('.posts a').first().click();
  assert.ok((await fallback.locator('.prose').first().innerText()).length > 300);
  await fallback.close();
  assert.deepEqual(errors, []);
  console.log('No-WebGL poster, audio and blog article passed.');
} finally {
  await browser.close();
}
