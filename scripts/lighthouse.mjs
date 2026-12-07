import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { posts } from '../src/data/blog.mjs';
const projects = JSON.parse(await readFile('src/data/projects.json'));
const main = 'http://localhost:4321',
  blog = 'http://localhost:4322';
const urls = [
  '/',
  '/projects.html',
  '/about.html',
  '/experience.html',
  '/honours.html',
  '/contact.html',
  '/music',
  ...projects.map((p) => '/projects/' + p.slug),
]
  .map((p) => main + p)
  .concat(
    blog + '/',
    posts.map((p) => blog + '/' + p.slug),
    main + '/studio-1a4d9db7381d.html',
    main + '/missing-page',
  );
const chrome = await launch({
  chromePath: process.env.CHROME_PATH,
  chromeFlags: [
    '--headless=new',
    '--no-sandbox',
    '--disable-extensions',
    '--disable-background-networking',
  ],
});
const scores = [];
await mkdir('.artifacts', { recursive: true });
try {
  for (const url of urls.filter((u) => !process.argv[2] || u.includes(process.argv[2]))) {
    const { lhr } = await lighthouse(url, {
      port: chrome.port,
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      maxWaitForLoad: 18000,
    });
    const categories = Object.fromEntries(
      Object.entries(lhr.categories).map(([k, v]) => [
        k,
        v.score === null ? null : Math.round(v.score * 100),
      ]),
    );
    const failed = Object.values(lhr.audits)
      .filter((a) => a.score !== null && a.score < 0.9)
      .map((a) => a.id);
    scores.push({ url, ...categories, failed });
    console.log(url, JSON.stringify(categories), failed.join(','));
    await writeFile(
      '.artifacts/lighthouse' + (process.argv[2] ? '-retry' : '') + '.json',
      JSON.stringify(scores, null, 2),
    );
  }
} finally {
  await chrome.kill();
}
