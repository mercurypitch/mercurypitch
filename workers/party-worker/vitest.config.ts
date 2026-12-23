import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const here = (path: string): string =>
  fileURLToPath(new URL(path, import.meta.url))

// The party's own test run (`pnpm test:party`); the root config does not
// include workers/party-worker.
export default defineConfig({
  root: here('.'),
  resolve: {
    alias: {
      'cloudflare:workers': here('./src/testing/cloudflare-workers.ts'),
    },
  },
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
})
