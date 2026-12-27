import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/showcase/previews/**/*.{ts,tsx}'],
    rules: {
      // Composite namespaces and preview registries intentionally export objects alongside parts
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['src/components/button/Button.tsx', 'src/components/link/Link.tsx'],
    rules: {
      // asChild ref composition in cloneElement is flagged in react-hooks 7.0.x but resolved in newer versions
      'react-hooks/refs': 'off',
    },
  },
]);
