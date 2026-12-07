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
            if (js && theme === 'dark' && [375, 1440].includes(width) && url === main + '/')
              await page.screenshot({ path: directory + '/home-' + width + '.png' });
          }
          count++;
        }
        await context.close();
      }
  const page = await browser.newPage();
  await page.goto(main);
  await page.locator('[data-theme-toggle]').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await page.getByRole('button', { name: 'Club identity' }).click();
  assert.ok(await page.locator('[data-plate=crest]').isVisible());
  await page.locator('#pause-gravity').click();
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
