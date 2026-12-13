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
  return page;
}
async function pinPosition(page) {
  return page.locator('[data-pin=club]').evaluate((el) => el.style.left);
}
async function checkAudio(page) {
  const audio = page.locator('#melody');
  assert.ok(await audio.evaluate((el) => el.paused));
  await page.locator('[data-pin=piano]').click();
  await page.waitForFunction(() => document.querySelector('#melody').currentTime > 0.15);
  assert.equal(await page.locator('.hero-actions button').innerText(), 'Pause Melody');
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
  assert.equal(await page.locator('.stage.rendered').count(), 0);
  await page.locator('.stage').hover();
  await stage.waitFor();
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
  await page.mouse.click(...point(0.415, 0.328));
  await dark;
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await checkAudio(page);
  await page.waitForFunction(
    (start) => document.querySelector('[data-pin=club]').style.left !== start,
    initial,
  );
  await page.locator('.hero-actions button').click();
  assert.ok(await page.locator('#melody').evaluate((a) => a.paused));
  await page.locator('[data-pin=work]').click();
  await page.waitForURL('**/projects.html');
  await page.close();
  console.log('3D rendering, drag, reset, lamp, piano playback, auto-turn and work link passed.');

  const mobile = { viewport: { width: 375, height: 812 }, hasTouch: true, reducedMotion: 'reduce' };
  const phone = await open(mobile);
  await phone.locator('[data-turn="0"]').tap();
  await phone.locator('.stage.rendered').waitFor();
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

  const fallback = await open(mobile, true);
  await fallback.locator('.stage').hover();
  await fallback.locator('.turn').waitFor({ state: 'hidden' });
  assert.match(
    await fallback.locator('.room-poster').evaluate((p) => getComputedStyle(p).backgroundImage),
    /room-780\.webp/,
  );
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
