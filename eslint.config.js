import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  // Browser / React code: components, hooks, entry points.
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  // Node-context files: Vite config and Vercel serverless functions need
  // `process.env` etc.
  {
    files: ['vite.config.js', 'api/**/*.js'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  // eslint-plugin-react-hooks v7+ ships a strict `set-state-in-effect` rule
  // that flags standard data-fetching patterns. Our fetch logic (loading/
  // error/data state machines inside useEffect) uses those patterns
  // intentionally, so we disable just that rule for component files.
  {
    files: ['src/**/*.{js,jsx}'],
    rules: {
      'react-hooks/set-state-in-effect': 'off',
    },
  },
])
