import js from '@eslint/js';
import ts from 'typescript-eslint';
export default ts.config({ ignores: ['.next/**','out/**','node_modules/**','next-env.d.ts'] }, js.configs.recommended, ...ts.configs.recommended, {
  files: ['**/*.{ts,tsx,mts,mjs}'],
  languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly', window: 'readonly', document: 'readonly', localStorage: 'readonly', fetch: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly', setInterval: 'readonly', clearInterval: 'readonly', AbortController: 'readonly' } }
});
