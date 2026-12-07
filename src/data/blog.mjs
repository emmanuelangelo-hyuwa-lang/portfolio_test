import { readFileSync } from 'node:fs';
import { marked } from 'marked';
import sanitize from 'sanitize-html';
import Turndown from 'turndown';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const images = read('src/data/blog-images.json');
const imported = read('blog/substack.json');
const native = read('blog/posts.json').posts;
export const blogHost = 'https://blog.hyuwa.dev';
const normalize = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const matches = new Map(imported.map((post) => [normalize(post.title), post.slug]));
export const aliases = Object.fromEntries(
  native
    .filter((p) => matches.has(normalize(p.title)) && matches.get(normalize(p.title)) !== p.slug)
    .map((p) => [p.slug, matches.get(normalize(p.title))]),
);
const md = new Turndown({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
const entries = [...imported, ...native.filter((p) => !matches.has(normalize(p.title)))];
export const posts = entries
  .map((post) => {
    const html = sanitize(post.html ?? marked.parse(post.markdown), {
      allowedTags: [...sanitize.defaults.allowedTags, 'img'],
      allowedAttributes: { a: ['href'], img: ['src', 'alt', 'width', 'height', 'loading'] },
      allowedSchemes: ['http', 'https', 'mailto'],
    });
    const markdown = post.markdown ?? md.turndown(html);
    const illustrated = html.replace(/<img [^>]*src="([^"]+)"[^>]*>/g, (original, url) => {
      const image = images[url];
      if (!image) return original;
      const base = '/assets/writing/' + image.name;
      const srcset = image.widths.map((w) => base + '-' + w + '.webp ' + w + 'w').join(', ');
      return `<picture><source type="image/webp" srcset="${srcset}" sizes="(max-width: 800px) 90vw, 768px"><img src="${base}.jpg" alt="${image.alt}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async"></picture>`;
    });
    return { ...post, html: illustrated, markdown, url: blogHost + '/' + post.slug };
  })
  .sort((a, b) => b.date.localeCompare(a.date));
