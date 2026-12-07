import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.hyuwa.dev',
  output: 'static',
  build: { format: 'file' },
  devToolbar: { enabled: false },
});
