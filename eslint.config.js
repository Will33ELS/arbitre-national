import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/',
      'coverage/',
      'node_modules/',
      'aidlc/',
      '.aidlc/',
      '.github/',
      '.claude/',
      'terraform/',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['site/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: [
      'src/**/*.ts',
      'tests/**/*.ts',
      'scripts/**/*.mjs',
      'vitest.config.ts',
      'eslint.config.js',
    ],
    languageOptions: { globals: globals.node },
  },
);
