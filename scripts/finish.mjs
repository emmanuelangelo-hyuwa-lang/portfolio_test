import { cp, mkdir, readdir, rename, writeFile, readFile } from 'node:fs/promises';
import { posts, blogHost, aliases } from '../src/data/blog.mjs';
const projects = JSON.parse(await readFile('src/data/projects.json'));
const mainHost = 'https://www.hyuwa.dev';
const esc = (value) =>
  String(value).replace(
    /[<>&"']/g,
    (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[ch],
  );
const pages = [
  '/',
  '/projects.html',
  '/experience.html',
  '/about.html',
  '/honours.html',
  '/contact.html',
  '/music',
  ...projects.map((p) => '/projects/' + p.slug),
];
function sitemap(urls) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((loc) => '<url><loc>' + esc(loc) + '</loc></url>').join('') +
    '</urlset>'
  );
}
const rss =
  '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Angelo’s field notes</title><link>' +
  blogHost +
  '/</link><description>Writing by Emmanuel Angelo-Hyuwa</description>' +
  posts
    .map(
      (p) =>
        '<item><title>' +
        esc(p.title) +
        '</title><link>' +
        esc(p.url) +
        '</link><guid>' +
        esc(p.url) +
        '</guid><pubDate>' +
        new Date(p.date + 'T00:00:00Z').toUTCString() +
        '</pubDate><description>' +
        esc(p.summary) +
        '</description></item>',
    )
    .join('') +
  '</channel></rss>';
await rename('dist/index.html', 'dist/home.html');
await mkdir('dist/sitemaps', { recursive: true });
await mkdir('dist/downloads', { recursive: true });
await cp('blog/posts.json', 'dist/blog/posts.json', { recursive: true });
await writeFile('dist/rss.xml', rss);
await writeFile('dist/sitemaps/main.xml', sitemap(pages.map((p) => mainHost + p)));
await writeFile('dist/sitemaps/blog.xml', sitemap([blogHost + '/', ...posts.map((p) => p.url)]));
for (const p of posts) {
  await writeFile(
    'dist/downloads/' + p.slug + '.md',
    '# ' + p.title + '\n\n' + p.date + ' · ' + p.url + '\n\n' + p.markdown + '\n',
  );
}
const config = JSON.parse(await readFile('vercel.json'));
for (const [old, canonical] of Object.entries(aliases)) {
  if (
    !config.redirects.some(
      (r) => r.source === '/' + old && r.destination === blogHost + '/' + canonical,
    )
  )
    throw Error('Add the permanent blog redirect for ' + old + ' to vercel.json');
}

// Keep cross-host navigation inside a branch preview while retaining production canonicals.
if (process.env.VERCEL_ENV === 'preview') {
  for (const file of await readdir('dist', { recursive: true })) {
    if (!file.endsWith('.html')) continue;
    const path = 'dist/' + file;
    const html = await readFile(path, 'utf8');
    const linked = html.replace(
      /(<a\b[^>]*?\shref=")https:\/\/(www|blog)\.hyuwa\.dev\/([^"]*)"/g,
      (match, prefix, host, tail) => {
        if (host === 'www') return prefix + '/' + tail + '"';
        if (!tail) return prefix + '/journal.html"';
        const slug = aliases[tail] ?? tail;
        if (posts.some((p) => p.slug === slug)) return prefix + '/articles/' + slug + '.html"';
        return match;
      },
    );
    if (linked !== html) await writeFile(path, linked);
  }
}
