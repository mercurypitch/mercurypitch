import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const here = (path: string): string =>
  fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  root: here('.'),
  resolve: {
    alias: {
      'cloudflare:workers': here(
        '../party-shared/src/testing/cloudflare-workers.ts',
      ),
    },
  },
  test: {
    include: ['{src,client,games,pages}/**/*.test.ts'],
    environment: 'node',
  },
})
