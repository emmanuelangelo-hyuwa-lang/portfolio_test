import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import history from '../src/data/typing.json' with { type: 'json' };

const base = process.env.PREVIEW_URL || 'http://localhost:4321';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = [];
const target = history.points.at(-1)[1];
async function pageFor(options = {}) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(12000);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  return page;
}
try {
  const p = await pageFor({ viewport: { width: 1280, height: 800 } });
  await p.goto(base);
  await p.locator('.depart').click();
  await p.locator('.rolling').waitFor();
  const slider = p.locator('.pace input');
  await slider.press('Home');
  const selected = await slider.inputValue();
  await p.locator('.act-1 [data-race]').click();
  const field = p.locator('#sprint textarea');
  const passage = p.locator('#race-copy');
  const text = await passage.textContent();
  await p.locator('#sprint .animated canvas').waitFor();
  assert.equal(await p.locator('.race-label b').first().innerText(), String(target));
  assert.equal(await p.locator('[data-clock]').innerText(), '0.00s');
  assert.ok(await field.evaluate((el) => el === document.activeElement));
  assert.ok(
    await field.evaluate((el) => !el.dispatchEvent(new Event('paste', { cancelable: true }))),
  );
  await p.keyboard.type(text.slice(0, 5) + 'x');
  await p.locator('.race-passage .wrong').waitFor();
  assert.equal(
    await p.locator('.race-line').last().getAttribute('aria-valuenow'),
    String(Math.floor(600 / text.length)),
  );
  assert.match(await p.locator('#race-tip').textContent(), /lead/);
  async function checkBonus(expected) {
    const [elapsed, progress] = await p.evaluate(() => [
      parseFloat(document.querySelector('[data-clock]').textContent),
      parseFloat(document.querySelector('.race-line').style.getPropertyValue('--progress')),
    ]);
    const bonus = (progress * text.length) / 100 - (elapsed * target) / 12;
    assert.ok(Math.abs(bonus - expected) < 0.06, 'Unexpected rival advantage: ' + bonus);
  }
  await checkBonus(1);
  await p.keyboard.press('Backspace');
  assert.equal(await p.locator('.wrong').count(), 0);
  await checkBonus(0);
  await p.keyboard.type(text.slice(5), { delay: 21 });
  await p.locator('.race-result').waitFor();
  assert.match(await p.locator('[data-verdict]').innerText(), /^You won/);
  assert.match(await p.locator('[data-stats]').innerText(), /99% accuracy/);
  assert.ok(+(await p.locator('.race-score strong').innerText()) > target);
  await p.locator('[data-rematch]').click();
  assert.equal(await passage.textContent(), text);
  assert.equal(await field.inputValue(), '');
  await p.keyboard.type('my codx ' + text.slice(8), { delay: 10 });
  await p.locator('.race-result').waitFor();
  assert.match(await p.locator('[data-stats]').innerText(), /99% accuracy.*1 missed key/);
  await p.locator('[data-rematch]').click();
  await p.keyboard.type('my code');
  await p.locator('[data-reset]').click();
  assert.equal(await p.locator('[data-clock]').innerText(), '0.00s');
  await p.keyboard.type(text[0]);
  await p.waitForFunction(() => parseFloat(document.querySelector('[data-clock]').innerText) > 1);
  const [elapsed, char] = await p.evaluate(() => [
    parseFloat(document.querySelector('[data-clock]').innerText),
    [...document.querySelector('.race-passage').children].findIndex((el) =>
      el.hasAttribute('data-rival'),
    ),
  ]);
  assert.ok(Math.abs((elapsed * target) / 12 - char) < 1.1);
  await p.waitForFunction(
    () => document.querySelector('.race-line').getAttribute('aria-valuenow') === '100',
    null,
    { timeout: 18000 },
  );
  assert.equal(await p.locator('[data-lead]').innerText(), 'Emmanuel finished');
  await p.keyboard.type(text.slice(1));
  await p.locator('.race-result').waitFor();
  assert.match(await p.locator('[data-verdict]').innerText(), /^Emmanuel won/);
  assert.match(await p.locator('[data-stats]').innerText(), /100% accuracy/);
  await p.locator('[data-next]').click();
  assert.notEqual(await passage.textContent(), text);
  await p.keyboard.press('Escape');
  await p.locator('.reel[data-frame="1"] canvas').waitFor();
  assert.equal(await slider.inputValue(), selected);
  await p.locator('[data-replay]').click();
  await p.waitForFunction(
    (before) => document.querySelector('.pace input').value !== before,
    selected,
  );
  await p.close();
  console.log(
    'Pacing, correction, scoring, both winners, restart, rematch, new text and history passed.',
  );

  for (const mode of ['mobile', 'reduced', 'poster']) {
    const phone = await pageFor({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
    });
    if (mode === 'poster')
      await phone.addInitScript(() => {
        delete window.WebGL2RenderingContext;
      });
    await phone.goto(base + '/#race');
    const field = phone.locator('#sprint textarea');
    await field.waitFor();
    if (mode === 'mobile') await phone.locator('.race-model.animated').waitFor();
    await field.tap();
    await phone.keyboard.type('my');
    for (const [width, height] of [
      [375, 812],
      [375, 440],
      [360, 340],
      [320, 568],
      [740, 375],
    ]) {
      await phone.setViewportSize({ width, height });
      await phone.waitForTimeout(180);
      const visible = await phone.locator('#sprint').evaluate((el) => {
        const box = el.querySelector('.race-board').getBoundingClientRect();
        return box.bottom <= innerHeight && box.top >= 0 && el.scrollWidth <= innerWidth;
      });
      assert.ok(visible, 'Typing area clipped at ' + width + 'x' + height);
    }
    assert.equal(await field.inputValue(), 'my');
    await phone.locator('[data-exit]').tap();
    await phone.locator('#sprint').waitFor({ state: 'hidden' });
    if (mode === 'reduced') await phone.locator('.race-alt').tap();
    else await phone.locator('.act-1 [data-race]').tap();
    assert.equal(await field.inputValue(), '');
    await phone.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    'Direct link, touch, keyboard-sized viewports, rotation, reduced motion and poster passed.',
  );
} finally {
  await browser.close();
}
