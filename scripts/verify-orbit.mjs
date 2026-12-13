import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const base = process.env.PREVIEW_URL || 'http://localhost:4321';
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const failures = [];
const chapters = ['Hello', 'Software', 'Music', 'Football', 'Writing'];
async function open(options = {}, illustrated = false) {
  const page = await browser.newPage(options);
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(response.url());
  });
  if (illustrated)
    await page.addInitScript(() => {
      delete window.WebGL2RenderingContext;
    });
  page.setDefaultTimeout(13000);
  await page.goto(base);
  return page;
}
async function check(page, index) {
  await page.locator('.line-up[aria-label="' + chapters[index] + '"]:not([inert])').waitFor();
  // Measure settled copy, after it has finished sliding in from outside the viewport.
  await page.waitForFunction(
    (n) => document.querySelectorAll('.line-up')[n].style.opacity === '1',
    index,
  );
  assert.equal(
    await page.locator('.orbit-foot [aria-current]').getAttribute('aria-label'),
    chapters[index],
  );
  for (const selector of ['.line-up:not([inert])', '.orbit-header', '.orbit-foot']) {
    const b = await page.locator(selector).boundingBox();
    assert.ok(
      b.x >= -1 &&
        b.x + b.width <= page.viewportSize().width + 1 &&
        b.y >= 0 &&
        b.y + b.height <= page.viewportSize().height,
      selector + ' clipped',
    );
  }
}
async function tryAction(page, name, result) {
  const control = page.getByRole('button', { name, exact: true });
  await control.waitFor();
  const label = control.locator('.invitation');
  const hit = await label.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return el.contains(
      document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2),
    );
  });
  assert.ok(hit, 'Interaction label covered or offscreen: ' + name);
  await control.press('Enter');
  await page.waitForFunction(
    (expected) => document.querySelector('[data-scene-update]').textContent.includes(expected),
    result,
  );
}
async function navigate(page, index) {
  await page.locator('.orbit-foot [data-jump="' + index + '"]').click();
  await page.waitForFunction(
    (n) => window.scrollY === Math.round((document.querySelector('.journey').offsetHeight * n) / 5),
    index,
  );
  if (index < 5) await check(page, index);
  else await page.locator('.reel').waitFor({ state: 'hidden' });
}
try {
  const page = await open({ viewport: { width: 1366, height: 768 } });
  await check(page, 0);
  assert.match(await page.locator('.act-0 h2').innerText(), /Hey, I’m\s*Emmanuel/);
  await page.mouse.move(900, 440);
  await page.locator('.rolling canvas').waitFor();
  await page.locator('.actor-target').click();
  assert.equal(await page.locator('[data-scene-update]').innerText(), 'Angelo waves back.');
  await page.mouse.wheel(0, 897);
  await check(page, 1);
  await page.mouse.wheel(0, -897);
  await check(page, 0);
  // A short real wheel gesture should not strand the camera halfway through
  // a transition. Small deltas can still accumulate and reverse.
  await page.mouse.wheel(0, 295);
  await check(page, 1);
  await page.keyboard.press('PageUp');
  await check(page, 0);
  await page.locator('.depart').click();
  await check(page, 1);
  const slider = page.locator('.pace input');
  const replay = page.locator('[data-replay]');
  assert.equal(await slider.inputValue(), '495');
  assert.equal(await page.locator('[data-wpm]').innerText(), '108.9');
  await slider.press('Home');
  assert.equal(await page.locator('[data-wpm]').innerText(), '90.2');
  await slider.press('ArrowRight');
  assert.equal(await slider.inputValue(), '26');
  await replay.click();
  await page.waitForFunction(() => +document.querySelector('.pace input').value > 35);
  await replay.click();
  const stopped = await slider.inputValue();
  await page.waitForTimeout(180);
  assert.equal(await slider.inputValue(), stopped);
  await slider.press('End');
  assert.equal(await page.locator('[data-accuracy]').innerText(), '96.6% accuracy');
  await navigate(page, 2);
  await check(page, 2);
  await tryAction(page, 'Flip on the piano', 'flips');
  assert.equal(await page.locator('.stage.rendered,.stage.loading').count(), 0);
  await page.locator('.start-track').click();
  await page.locator('.stage.following').waitFor();
  const melody = page.locator('.hero-actions [data-listen]');
  assert.equal(await melody.innerText(), 'Cancel Melody');
  await page.waitForTimeout(650);
  assert.ok(await page.locator('#melody').evaluate((a) => a.paused && a.currentTime === 0));
  await melody.click();
  await page.waitForTimeout(1800);
  assert.ok(await page.locator('#melody').evaluate((a) => a.paused && a.currentTime === 0));
  await page.mouse.wheel(0, -897);
  await check(page, 4);
  await page.locator('[data-pause-tour]').click();
  await page.locator('.reel.paused').waitFor();
  await navigate(page, 3);
  await page.locator('.match-print').click();
  await page.locator('.match-view[open] img').evaluate((img) => img.decode());
  await page.keyboard.press('Escape');
  await check(page, 3);
  await page.locator('[data-pause-tour]').click();
  await tryAction(page, 'Kick the ball and switch kits', 'yellow');
  await page.locator('.reel.shooting').waitFor({ state: 'detached' });
  await navigate(page, 4);
  await tryAction(page, 'Turn the page', 'Debugging');
  const leaf = page.locator('.actor-target');
  await page.waitForTimeout(260);
  await tryAction(page, 'Turn the page', 'Chess');
  assert.equal(await leaf.locator('i').innerText(), 'Turn page');
  await tryAction(page, 'Turn the page', 'Debugging');
  await page.waitForTimeout(970);
  assert.equal(await leaf.locator('i').innerText(), 'Turn back');
  await tryAction(page, 'Turn the page', 'Chess');
  await navigate(page, 5);
  assert.ok(
    await page.locator('#studio').evaluate((el) => Math.abs(el.getBoundingClientRect().top) < 2),
  );
  await page.mouse.move(300, 357);
  await page.mouse.wheel(0, -897);
  await check(page, 4);
  await page.keyboard.press('Escape');
  await page.locator('.reel').waitFor({ state: 'hidden' });
  await page.close();
  console.log('Scroll, reverse, keys, music, pause, jump controls and studio landing passed.');

  for (const illustrated of [false, true]) {
    const phone = await open(
      { hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } },
      illustrated,
    );
    await phone.locator('.depart').tap();
    await check(phone, 1);
    if (illustrated) assert.equal(await phone.locator('.rolling').count(), 0);
    else await phone.locator('.rolling').waitFor();
    await phone.locator('.pace input').tap();
    assert.ok(+(await phone.locator('.pace input').inputValue()) < 300);
    for (const i of [2, 3, 4]) await navigate(phone, i);
    await phone.locator('.line-up[aria-label=Writing] a').tap();
    await phone.locator('.posts a').first().waitFor();
    await phone.close();
  }
  console.log('Mobile navigation to the blog with WebGL on and off passed.');
  const reduced = await open({ reducedMotion: 'reduce' });
  assert.ok(await reduced.locator('.journey').isHidden());
  assert.equal(await reduced.locator('#studio').evaluate((el) => el.offsetTop), 0);
  await reduced.close();
  assert.deepEqual(failures, []);
  console.log('Reduced motion and resource checks passed.');
} finally {
  await browser.close();
}
