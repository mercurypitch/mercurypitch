// ============================================================
// Party shared TV build guard & asset copier
// ============================================================
//
// Rejects modern JS built-ins that esbuild cannot lower for 2018 TV browsers
// (LG webOS 4.x Chromium 53, Samsung Tizen 4.0 M56) and copies the shared
// Inter Latin/Latin-Ext fonts, favicon, and keepawake clip without duplicating
// binary assets across workers.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const require = createRequire(import.meta.url)

export const TOO_NEW_BUILTINS = {
  globalThis: 71,
  queueMicrotask: 71,
  structuredClone: 98,
  AbortController: 66,
  ResizeObserver: 64,
  'Object.fromEntries': 73,
  'Promise.allSettled': 76,
  '.flat(': 69,
  '.flatMap(': 69,
  '.finally(': 63,
  '.matchAll(': 73,
  '.replaceAll(': 85,
  '.replaceChildren(': 86,
  '.roundRect(': 99,
  '.findLast(': 97,
}

export function assertTvCompatible(outDir, pageNames) {
  for (const page of pageNames) {
    const code = readFileSync(join(outDir, `${page}.js`), 'utf8')
    const found = Object.keys(TOO_NEW_BUILTINS).filter((name) =>
      code.includes(name),
    )
    if (found.length === 0) continue
    const names = found.map(
      (name) => `${name} (Chromium ${TOO_NEW_BUILTINS[name]})`,
    )
    throw new Error(`${page}.js uses what older TVs lack: ${names.join(', ')}`)
  }
}

export function copyBrandAssets(repoRoot, outDir) {
  mkdirSync(outDir, { recursive: true })
  const assets = {
    'inter-latin.woff2':
      require.resolve('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
    'inter-latin-ext.woff2':
      require.resolve('@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2'),
    'outfit-latin.woff2':
      require.resolve('@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2'),
    'outfit-latin-ext.woff2':
      require.resolve('@fontsource-variable/outfit/files/outfit-latin-ext-wght-normal.woff2'),
    'jakarta-latin.woff2':
      require.resolve('@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'),
    'jakarta-latin-ext.woff2':
      require.resolve('@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2'),
    'gabarito-latin.woff2':
      require.resolve('@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2'),
    'gabarito-latin-ext.woff2':
      require.resolve('@fontsource-variable/gabarito/files/gabarito-latin-ext-wght-normal.woff2'),
    'favicon.svg': join(repoRoot, 'public/favicon.svg'),
    'keepawake.mp4': join(
      repoRoot,
      'workers/party-worker/public/party/keepawake.mp4',
    ),
  }
  for (const [name, from] of Object.entries(assets)) {
    copyFileSync(from, join(outDir, name))
  }
}
