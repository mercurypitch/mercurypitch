// ============================================================
// Games client build — bundles /games hub, TV stage, and phone pages for old TVs
// ============================================================
//
// Plain IIFE scripts lowered to Chromium 53 / Safari 12, validated with the
// shared TV built-in guard, plus brand fonts/keepawake and game art copying.

import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertTvCompatible, copyBrandAssets, } from '../party-shared/build-tv-guard.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const repo = join(here, '../..')
const out = join(here, 'public/games/build')
const require = createRequire(import.meta.url)
const esbuild = createRequire(require.resolve('vite'))('esbuild')

const pages = {
  absWorkingDir: here,
  outdir: 'public/games/build',
  bundle: true,
  format: 'iife',
  target: ['chrome53', 'safari12'],
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'warning',
}

mkdirSync(out, { recursive: true })

await Promise.all([
  esbuild.build({
    ...pages,
    entryPoints: {
      hub: 'client/hub.ts',
      tv: 'client/tv.ts',
      guest: 'client/guest.ts',
      collections: 'client/collections.ts',
    },
  }),
  esbuild.build({
    ...pages,
    entryPoints: { 'qr-decoder': '../party-shared/client/qr-decoder.ts' },
    target: ['chrome87', 'safari14'],
    minify: true,
  }),
])

assertTvCompatible(out, ['hub', 'tv', 'guest', 'collections'])
copyBrandAssets(repo, out)

function copyDirWebp(fromDir, toDir) {
  if (!existsSync(fromDir)) return
  mkdirSync(toDir, { recursive: true })
  for (const name of readdirSync(fromDir)) {
    if (!name.endsWith('.webp')) continue
    copyFileSync(join(fromDir, name), join(toDir, name))
  }
}

copyDirWebp(join(here, 'games/debate/art'), join(out, 'art/debate'))
copyDirWebp(join(here, 'games/quiz/art'), join(out, 'art/quiz'))
copyDirWebp(join(here, 'games/quiz/visuals'), join(out, 'art/quiz-visuals'))
