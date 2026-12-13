import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { posts } from '../src/data/blog.mjs';
const projects = JSON.parse(await readFile('src/data/projects.json'));
const main = 'http://localhost:4321',
  blog = 'http://localhost:4322';
const paths = [
  '/',
  '/projects.html',
  '/experience.html',
  '/about.html',
  '/honours.html',
  '/contact.html',
  '/music',
  ...projects.map((p) => '/projects/' + p.slug),
];
const pages = [
  ...paths.map((p) => main + p),
  blog + '/',
  ...posts.map((p) => blog + '/' + p.slug),
  main + '/missing-page',
  main + '/studio-1a4d9db7381d.html',
];
const directory = '.artifacts';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  headless: true,
  args: ['--no-sandbox'],
});
let count = 0;
const issues = [];
async function checkCover(page, js) {
  const name = page.locator('[data-name]');
  const links = page.locator('#orbit-links');
  if (js) {
    assert.equal(await links.getAttribute('inert'), '');
    await name.press('Enter');
    assert.equal(await name.getAttribute('aria-expanded'), 'true');
    assert.equal(await links.getAttribute('inert'), null);
  }
  assert.equal(await links.getByRole('link').count(), 9);
  const collisions = await page.locator('.cover').evaluate((cover) => {
    const controls = [...cover.querySelectorAll('a, button:enabled, .name strong')];
    const boxes = controls
      .filter((node) => node.offsetWidth && !node.matches('[data-name]'))
      .map((node) => ({ name: node.innerText.trim(), rect: node.getBoundingClientRect() }));
    const bounds = cover.getBoundingClientRect();
    const errors = [];
    for (const [index, { name, rect }] of boxes.entries()) {
      if (
        rect.left < bounds.left ||
        rect.right > bounds.right ||
        rect.top < bounds.top ||
        rect.bottom > bounds.bottom
      )
        errors.push(name + ' clipped');
      for (const { name: other, rect: r } of boxes.slice(index + 1)) {
        if (
          rect.left < r.right &&
          rect.right > r.left &&
          rect.top < r.bottom &&
          rect.bottom > r.top
        )
          errors.push(name + ' overlaps ' + other);
      }
    }
    return errors;
  });
  assert.deepEqual(collisions, [], JSON.stringify(page.viewportSize()) + ' JS ' + js);
  if (js) {
    await page.keyboard.press('Tab');
    assert.ok(
      await links
        .locator('a')
        .first()
        .evaluate((el) => el.matches(':focus')),
    );
    await page.keyboard.press('Escape');
    assert.ok(await name.evaluate((el) => el.matches(':focus')));
    assert.equal(await name.getAttribute('aria-expanded'), 'false');
  }
}
try {
  for (const width of [375, 768, 1440])
    for (const theme of ['dark', 'light'])
      for (const js of [true, false]) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          javaScriptEnabled: js,
          reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        page.on('pageerror', (e) => issues.push(e.message));
        for (const url of pages) {
          const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
          assert.equal(response.status(), url.endsWith('missing-page') ? 404 : 200, url);
          if (!url.includes('/studio-')) {
            await page.evaluate((t) => {
              document.documentElement.dataset.theme = t;
            }, theme);
            // With scripting disabled, DOMContentLoaded may precede the stylesheet.
            if (!js) await page.waitForLoadState('load');
            await page.evaluate(() => document.fonts.ready);
            if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
              issues.push('Overflow at ' + url + ' ' + width + ' ' + theme + ' JS ' + js);
            assert.ok(await page.locator('h1').first().isVisible(), url);
            if (!js && url.endsWith('about.html'))
              assert.deepEqual(await page.locator('[data-count]').allTextContents(), [
                '6',
                '2',
                '4',
                '3',
              ]);
            if (url.startsWith(blog) && url !== blog + '/')
              assert.ok((await page.locator('.prose').first().innerText()).length > 300);
            if (js && theme === 'light' && [375, 1440].includes(width) && url === main + '/')
              await page.screenshot({ path: directory + '/home-' + width + '.png' });
            if (url === main + '/') await checkCover(page, js);
          }
          count++;
        }
        await context.close();
      }
  for (const js of [true, false]) {
    const cover = await browser.newPage({ javaScriptEnabled: js, reducedMotion: 'reduce' });
    await cover.goto(main);
    await cover.evaluate(() => document.fonts.ready);
    for (const [width, height] of [
      [320, 568],
      [667, 375],
      [768, 560],
      [920, 640],
      [1366, 768],
    ]) {
      await cover.setViewportSize({ width, height });
      await checkCover(cover, js);
    }
    await cover.close();
  }
  const page = await browser.newPage();
  await page.goto(main);
  await page.locator('.skip-tour').click();
  await page.locator('.reel').waitFor({ state: 'hidden' });
  await page.locator('[data-theme-toggle]').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.locator('[data-name]').click();
  assert.equal(await page.locator('[data-name]').getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Tab');
  assert.ok(
    await page
      .locator('.orbit')
      .first()
      .evaluate((el) => el.matches(':focus')),
  );
  await page.locator('#orbit-links').getByRole('link', { name: 'Writing' }).click();
  assert.equal(page.url(), blog + '/');
  await page.locator('.posts a').first().click();
  assert.equal(page.url(), blog + '/' + posts[0].slug);
  await page.locator('header .brand').click();
  assert.equal(page.url(), main + '/');
  await page.getByRole('button', { name: 'On the ball' }).click();
  await page.locator('[data-plate=player] img').evaluate((img) => img.decode());
  await page.getByRole('button', { name: 'Club identity' }).click();
  assert.ok(await page.locator('[data-plate=crest]').isVisible());
  assert.equal(
    await page.getByRole('list', { name: 'Tools I use' }).getByRole('listitem').count(),
    7,
  );
  assert.equal(await page.locator('.ticker.scrolling').count(), 1);
  await page.locator('#pause-gravity').click();
  assert.equal(await page.locator('.ticker.scrolling').count(), 0);
  assert.match(await page.locator('#pause-gravity').textContent(), /Play/);
  await page.goto(main + '/music');
  await page.locator('[data-play]').focus();
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.querySelector('audio').currentTime > 0, {
    timeout: 10000,
  });
  await page.locator('#seek').focus();
  await page.keyboard.press('End');
  await page.locator('[data-play]').click();
  await page.goto(main + '/projects/monkeytype-analysis');
  await page.selectOption('#month', { index: 1 });
  assert.match(await page.locator('output').textContent(), /WPM/);
  for (const [url, status, target] of [
    [main + '/extension', 307, 'chromewebstore.google.com'],
    [blog + '/the-canvas-that-was-twice-too-big', 308, 'debugging-is-fun'],
    [main + '/post.html?slug=chess-has-a-serious-problem', 308, 'chess-has-a-serious-problem'],
  ]) {
    const r = await fetch(url, { redirect: 'manual' });
    assert.equal(r.status, status);
    assert.ok(r.headers.get('location').includes(target));
  }
  for (const url of [
    main + '/resume.pdf',
    blog + '/rss.xml',
    blog + '/sitemap.xml',
    main + '/sitemap.xml',
    ...posts.map((p) => blog + '/downloads/' + p.slug + '.md'),
  ])
    assert.ok((await fetch(url)).ok, url);
  assert.equal((await fetch(blog + '/missing-page')).status, 404);
  await writeFile(directory + '/matrix.json', JSON.stringify({ count, issues }, null, 2));
  console.log(count + ' viewport/theme/JS checks. ' + issues.length + ' issues.');
  console.log(issues.slice(0, 12));
  assert.equal(issues.length, 0);
} finally {
  await browser.close();
}
