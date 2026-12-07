import { ESLint } from 'eslint';
import { readFile, readdir } from 'node:fs/promises';
const eslint = new ESLint();
const results = await eslint.lintFiles(['scripts', 'api', 'src', 'public/js', '*.mjs']);
const formatter = await eslint.loadFormatter('stylish');
process.stdout.write(formatter.format(results));
if (results.some((r) => r.errorCount)) process.exitCode = 1;
for (const file of await readdir('src', { recursive: true })) {
  if (!file.endsWith('.astro')) continue;
  const source = await readFile('src/' + file, 'utf8');
  if (source.includes(String.fromCharCode(8212))) throw Error('Punctuation check: ' + file);
}
