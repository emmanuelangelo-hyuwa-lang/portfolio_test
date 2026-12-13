import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { aliases, posts } from '../src/data/blog.mjs';
const root = resolve('dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.mid': 'audio/midi',
  '.pdf': 'application/pdf',
  '.csv': 'text/csv',
  '.md': 'text/markdown',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain',
};
const port = Number(process.env.PORT ?? 4321);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = decodeURIComponent(url.pathname);
    const blog = req.headers.host?.startsWith('blog.') || Number(req.socket.localPort) === port + 1;
    const redirect = (url, status = 308) => {
      res.writeHead(status, { Location: url });
      res.end();
    };
    if (path === '/extension')
      return redirect(
        'https://chromewebstore.google.com/detail/nmmmmkiaceabknbpfdlalgjhpeimhapf',
        307,
      );
    if (path === '/index.html' || path === '/home.html') return redirect('/');
    if (path === '/post.html' || path === '/blog' || path === '/blog.html')
      return redirect(
        'http://localhost:' + (port + 1) + '/' + (url.searchParams.get('slug') ?? ''),
      );
    if (path.startsWith('/p/')) return redirect('http://localhost:' + (port + 1) + path.slice(2));
    const slug = path.slice(1);
    if (blog && Object.hasOwn(aliases, slug)) return redirect('/' + aliases[slug]);
    let file = path;
    if (path === '/') file = blog ? '/journal.html' : '/home.html';
    else if (path === '/sitemap.xml' || path === '/api/sitemap')
      file = '/sitemaps/' + (blog ? 'blog' : 'main') + '.xml';
    else if (blog && posts.some((p) => p.slug === slug)) file = '/articles/' + slug + '.html';
    else if (path === '/music' || path.startsWith('/projects/')) file = path + '.html';
    const target = resolve(root, '.' + file);
    if (!target.startsWith(root + sep) || !(await stat(target)).isFile()) throw Error('missing');
    let data = await readFile(target);
    if (extname(target) === '.html')
      data = data
        .toString()
        .replaceAll('href="https://blog.hyuwa.dev/', 'href="http://localhost:' + (port + 1) + '/')
        .replaceAll('href="https://www.hyuwa.dev/', 'href="http://localhost:' + port + '/');
    // Browsers use single byte ranges to seek through the recording.
    if (extname(target) === '.mp3') {
      res.setHeader('Accept-Ranges', 'bytes');
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
      if (range) {
        const start = Number(range[1]);
        const end = Math.min(data.length - 1, Number(range[2] || data.length - 1));
        if (start > end) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + data.length });
          return res.end();
        }
        res.writeHead(206, {
          'Content-Type': types['.mp3'],
          'Content-Length': end - start + 1,
          'Content-Range': 'bytes ' + start + '-' + end + '/' + data.length,
        });
        return res.end(data.subarray(start, end + 1));
      }
      res.setHeader('Content-Length', data.length);
    }
    res.writeHead(200, { 'Content-Type': types[extname(target)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(resolve(root, '404.html')));
  }
}).listen(port, '127.0.0.1', function () {
  const blogServer = createServer(this.listeners('request')[0]);
  blogServer.listen(port + 1, '127.0.0.1');
  console.log('Portfolio and blog on ports ' + port + ' and ' + (port + 1));
});
