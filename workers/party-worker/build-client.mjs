// ============================================================
// Party client build — bundles the TV and phone pages for old TV browsers
// ============================================================
//
// Plain scripts (IIFE), not ES modules, lowered to Chromium 53: LG's
// webOS 4.x sets (2018-2019) run Chromium 53 and Samsung's Tizen 4.0 sets
// (2018) run M56. Only what a phone loads when it needs it is a module, in
// parts: most songs need no sound encoder, which weighs more than the rest. wrangler
// runs this before `wrangler dev` and on changes.
//
// Everything lands in public/party/build/, which is generated and git-ignored.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertTvCompatible, copyBrandAssets, } from '../party-shared/build-tv-guard.mjs'
import { meltFaces } from './scripts/melt-faces.mjs'
import { copyBoardFaces } from './scripts/scoreboard-faces.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const repo = join(here, '../..')
const out = join(here, 'public/party/build')
const require = createRequire(import.meta.url)
// esbuild is not a direct dependency of the repo; use the copy vite ships with.
const esbuild = createRequire(require.resolve('vite'))('esbuild')

/** The app's own code, as the party bundles it: `@` and Vite's constants. */
const appCode = {
  alias: { '@': join(repo, 'src') },
  define: { 'import.meta.env': '{"DEV":false,"PROD":true,"MODE":"party"}' },
}

const pages = {
  absWorkingDir: here,
  outdir: 'public/party/build',
  bundle: true,
  format: 'iife',
  target: ['chrome53', 'safari12'],
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'warning',
}

// Its parts have a new name with every change.
rmSync(join(out, 'phone'), { recursive: true, force: true })
mkdirSync(join(out, 'songs'), { recursive: true })

await Promise.all([
  esbuild.build({
    ...pages,
    entryPoints: {
      tv: 'client/tv.ts',
      guest: 'client/guest.ts',
      check: 'client/check.ts',
    },
  }),
  // The app's TV stage: loaded by the TV page when a song of ours comes up.
  esbuild.build({
    ...pages,
    ...appCode,
    entryPoints: { stage: 'stage/stage.ts' },
    minifySyntax: true,
    minifyWhitespace: true,
  }),
  // The scoreboard: loaded by the TV page when a host puts it up first.
  esbuild.build({
    ...pages,
    entryPoints: { scoreboard: 'client/board.ts' },
    minifySyntax: true,
    minifyWhitespace: true,
  }),
  // Direct LRCLIB lookup and sync for YouTube videos: loaded lazily on the TV
  // and host phone only after the host switches video lyrics on.
  esbuild.build({
    ...pages,
    ...appCode,
    define: { ...appCode.define, globalThis: 'window' },
    entryPoints: { 'video-lyrics': 'stage/video-lyrics.ts' },
    target: ['chrome64', 'safari12'],
    minifySyntax: true,
    minifyWhitespace: true,
  }),
  // Reads a song on a phone and sends it, and hears its singer. Phones are
  // newer than TVs.
  esbuild.build({
    ...pages,
    ...appCode,
    entryPoints: {
      'phone-songs': 'stage/phone-songs.ts',
      'phone-mic': 'stage/phone-mic.ts',
    },
    // The detector's neural model, which the party never asks for.
    external: ['onnxruntime-web'],
    format: 'esm',
    splitting: true,
    chunkNames: 'phone/[name]-[hash]',
    target: ['chrome87', 'safari14'],
    minify: true,
  }),
  // Lazy QR fallback decoder for browsers without BarcodeDetector (iOS Safari).
  esbuild.build({
    ...pages,
    entryPoints: { 'qr-decoder': '../party-shared/client/qr-decoder.ts' },
    target: ['chrome87', 'safari14'],
    minify: true,
  }),
  writeExampleSongs(),
  meltFaces(join(repo, 'public/legends'), join(out, 'faces')),
  copyBoardFaces(join(out, 'board')),
])

/** Each example's notes and lyrics, worked out here so the TV only draws. */
async function writeExampleSongs() {
  const built = await esbuild.build({
    ...appCode,
    absWorkingDir: here,
    stdin: {
      contents: `
        export { stageSong } from './stage/stage-song'
        export { lrcTextToSongLines } from '@/lib/jam/jam-song-sources'
        export { EXAMPLE_SONGS } from './src/example-songs'`,
      resolveDir: here,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node22',
    write: false,
    logLevel: 'warning',
  })
  const code = Buffer.from(built.outputFiles[0].contents).toString('base64')
  const { EXAMPLE_SONGS, lrcTextToSongLines, stageSong } = await import(
    `data:text/javascript;base64,${code}`
  )
  const examples = join(repo, 'apps/mercurypitch/native-only/karaoke/examples')
  const read = (path) => JSON.parse(readFileSync(join(examples, path), 'utf8'))
  const manifest = read('manifest.json')
  for (const song of EXAMPLE_SONGS) {
    const source = manifest.songs.find((entry) =>
      entry.notes.endsWith(`/${song.id}/notes.json`),
    )
    if (source === undefined) throw new Error(`No example song ${song.id}`)
    const message = stageSong({
      title: song.title,
      duration: song.duration,
      lines: lrcTextToSongLines(source.lyricsText),
      notes: read(`${song.id}/notes.json`).segmentedNotes,
      fine: read(`${song.id}/notes.json`).mergedNotes,
    })
    writeFileSync(
      join(out, 'songs', `${song.id}.json`),
      JSON.stringify(message),
    )
  }
}

// What the oldest TVs have none of, and no bundler lowers, plus the shared
// brand fonts (Inter, Outfit, Plus Jakarta Sans, Gabarito) and favicon.
assertTvCompatible(out, ['tv', 'stage', 'scoreboard', 'check'])
copyBrandAssets(repo, out)
