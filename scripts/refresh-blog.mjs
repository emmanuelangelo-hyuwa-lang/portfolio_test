import { readFile, writeFile, rename } from 'node:fs/promises';
const target = new URL('../blog/substack.json', import.meta.url);
const response = await fetch('https://www.hyuwa.dev/api/substack', {
  signal: AbortSignal.timeout(30000),
});
if (!response.ok) throw Error('Blog bridge returned ' + response.status);
const feed = await response.json();
if (!feed.ok || !feed.posts?.length) throw Error('Feed unavailable. Kept the previous snapshot.');
const bySlug = new Map(JSON.parse(await readFile(target)).map((p) => [p.slug, p]));
for (const p of feed.posts) {
  if (!/^[a-z0-9-]+$/.test(p.slug) || !p.title || !p.html) throw Error('Incomplete feed entry');
  bySlug.set(p.slug, p);
}
const temp = new URL('./substack.' + process.pid + '.tmp', target);
await writeFile(temp, JSON.stringify([...bySlug.values()], null, 2) + '\n');
await rename(temp, target);
