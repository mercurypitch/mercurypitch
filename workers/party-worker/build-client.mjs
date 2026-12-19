// ============================================================
// Party client build — bundles the TV and phone pages for old TV browsers
// ============================================================
//
// Plain scripts (IIFE), not ES modules, lowered to Chromium 53: LG's
// webOS 4.x sets (2018-2019) run Chromium 53 and Samsung's Tizen 4.0 sets
// (2018) run M56. wrangler runs this before `wrangler dev` and on changes.

import { copyFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
// esbuild is not a direct dependency of the repo; use the copy vite ships with.
const esbuild = createRequire(require.resolve('vite'))('esbuild')

await esbuild.build({
  absWorkingDir: here,
  entryPoints: {
    tv: 'client/tv.ts',
    guest: 'client/guest.ts',
    check: 'client/check.ts',
  },
  outdir: 'public/build',
  bundle: true,
  format: 'iife',
  target: ['chrome53', 'safari12'],
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'warning',
})

// The app's typeface and favicon, copied from the repo rather than committed a
// second time. public/build/ is generated and git-ignored.
const assets = {
  'inter-latin.woff2':
    require.resolve('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
  'inter-latin-ext.woff2':
    require.resolve('@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2'),
  'favicon.svg': join(here, '../../public/favicon.svg'),
}
mkdirSync(join(here, 'public/build'), { recursive: true })
for (const [name, from] of Object.entries(assets)) {
  copyFileSync(from, join(here, 'public/build', name))
}
