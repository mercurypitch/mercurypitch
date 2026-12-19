import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// The party spike's own test run (`pnpm test:party`); the root config does
// not include workers/party-worker.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
})
