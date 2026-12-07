import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
export default [
  { ignores: ['dist/**', '.astro/**', '.artifacts/**', 'node_modules/**'] },
  js.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ['**/*.js', '**/*.mjs', '**/*.astro'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { 'no-unused-vars': ['error', { caughtErrors: 'none', argsIgnorePattern: '^_' }] },
  },
];
