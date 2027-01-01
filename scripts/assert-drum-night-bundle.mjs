// Drum Night bundle audit proves parsers and main-app graphs stay intent-loaded.
// ============================================================
//
// Run after `pnpm build`:
//   node scripts/assert-drum-night-bundle.mjs

import { readFile, stat } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, '..')
// 2026-08-31: 450k predated the merged guitar/ear shared-chunk growth and the
// room's own sound-and-feel engine. The hard graph rules below still forbid
// parsers and main-app stores; the byte ceiling holds the line at the new
// measured baseline (492078 bytes) plus slack. Trimming is queued with the
// load-performance follow-up.
//
// Rechecked the same day against the gate-parallelisation and theme-containment
// work: 492078 bytes, unchanged to the byte. Neither touches this graph — one
// is CI topology, the other CSS — so the ceiling cannot come back down on their
// account. It falls when a chunk leaves the room's static set, not before.
//
// 2026-11-01: 521k. quiet-console (src/lib/quiet-console.ts) must run before
// any other module in every page entry, this room's included, so production
// keeps console.log/info/debug quiet. It is a 471-byte chunk; with its import
// the room's first paint measured 520,682 bytes against 520,000, from about
// 519,950 before it. The ceiling moves by that cost plus a little slack.
//
// 2026-11-03: 523k. The Sing room's five new covers are entries in the shared
// background catalog (src/lib/backgrounds/background-catalog.ts), and this
// room's first paint carries the catalog for its own backdrop: DrumNightApp
// reads getBackgroundDefinition from it. With the entries, and their
// edition's one-line description in background-surface.ts, the room's first
// paint measured 522,388 bytes against 521,000, from 520,680 on main before
// them. The ceiling moves by that cost plus a little slack. Splitting the
// catalog by surface would let each room carry only its own covers; that is
// a change of its own.
//
// 2026-11-15: 525k. The exercise rooms open on the web (WEB_ROOMS,
// src/lib/native-build.ts), so the web build keeps what they use of two
// chunks every page loads whole: the Solid runtime (vendor-solid, 25,824 to
// 27,185 bytes) and the icons (shared-icons, 34,705 to 35,080). Nothing of a
// room is in this room's first paint; the two shared chunks are. It measured
// 524,565 bytes against 523,000, from 522,828 on main before the rooms. The
// ceiling moves by that cost plus a little slack.
//
// 2026-12-18: 528k. The seek and loop rails this room draws read their words
// from messages now (the English move of the shell chrome, CONVENTIONS.md
// section 9), so its first paint carries the language layer (the i18n chunk,
// 1,737 bytes) and the rails' messages (446 bytes in the rails' chunk, and
// 90 in the room's own). It measured 527,058 bytes against 525,000, from
// 524,785 on main before the move. The ceiling moves by that cost plus a
// little slack.
//
// Raised on 1 Jan 2027 for a page from before a release. Its "Add music"
// dialog is a file that the site no longer has, so what says so has to be in
// the page already: the shared ConfirmDialog with its keyboard file (7,192
// bytes) and the words for a missing file (lib/page-age.ts). It measured
// 528,707 bytes against 528,000, from 519,530 before. Nothing of the app's
// stores came with it.
const MAX_STATIC_JAVASCRIPT_BYTES = 529_500

const FORBIDDEN_CHUNKS = [
  /(?:^|\/)(?:index|advanced|library|pitch-core)-[^/]+\.js$/,
  /(?:^|\/)(?:local-song-library|vendor-db|vendor-media)-[^/]+\.js$/,
  /(?:^|\/)(?:midi-song|gp-import|piano-project)-[^/]+\.js$/,
  /(?:^|\/)vendor-alphatab-[^/]+\.js$/,
]

const FORBIDDEN_SOURCES = [
  /(?:^|\/)src\/(?:App|index)\.tsx$/,
  /(?:^|\/)src\/(?:stores|pages)\//,
  /(?:^|\/)src\/db\/(?:local-database|adapters\/dexie-adapter)/,
  /(?:^|\/)src\/lib\/(?:midi-song|piano-project-parser)\./,
  /(?:^|\/)src\/lib\/tab\/(?:gp-import|gp-to-midi-song)\./,
  /(?:^|\/)src\/features\/drum-night\/session\/DrummerSeatView\.tsx$/,
  /(?:^|\/)src\/features\/drum-night\/DrumKitWorkspace\.tsx$/,
  // The feel engine and its measured grooves: feel is off until switched on.
  /(?:^|\/)src\/features\/drum-night\/groove\/groove-humanize\.ts$/,
  /(?:^|\/)node_modules\/.*\/(?:dexie|mediabunny)\//,
  /(?:^|\/)node_modules\/@coderline\/alphatab\//,
]

function normalizePath(path) {
  return path.replaceAll('\\', '/')
}

function quotedJavaScriptAssets(html) {
  const urls = new Set()
  const pattern = /(?:src|href)=["'](\/assets\/[^"']+\.js)["']/g
  let match = pattern.exec(html)
  while (match !== null) {
    urls.add(match[1])
    match = pattern.exec(html)
  }
  return [...urls]
}

function staticImportSpecifiers(source) {
  const specifiers = new Set()
  const patterns = [
    /\b(?:import|export)\s*[^"'();]*?\bfrom\s*["']([^"']+)["']/g,
    /\bimport\s*["']([^"']+)["']/g,
  ]
  for (const pattern of patterns) {
    let match = pattern.exec(source)
    while (match !== null) {
      specifiers.add(match[1])
      match = pattern.exec(source)
    }
  }
  return [...specifiers]
}

function assertInsideDist(path, distDir) {
  const rel = relative(distDir, path)
  if (rel === '' || (!rel.startsWith(`..${sep}`) && rel !== '..')) return
  throw new Error(
    `Drum Night static import escaped dist: ${normalizePath(path)}`,
  )
}

function resolveAsset(urlPath, distDir) {
  const path = resolve(distDir, `.${urlPath}`)
  assertInsideDist(path, distDir)
  return path
}

function resolveStaticImport(specifier, importer, distDir) {
  if (specifier.startsWith('/')) return resolveAsset(specifier, distDir)
  if (!specifier.startsWith('.')) return null
  const path = resolve(dirname(importer), specifier)
  assertInsideDist(path, distDir)
  return path
}

async function sourceMapSources(chunkPath, source) {
  const matches = [...source.matchAll(/sourceMappingURL=([^\s]+)/g)]
  const specifier = matches.at(-1)?.[1]
  if (specifier === undefined) {
    throw new Error(
      `Cannot prove Drum Night's bundle boundary: ${normalizePath(chunkPath)} has no source map.`,
    )
  }
  const map = JSON.parse(
    await readFile(resolve(dirname(chunkPath), specifier), 'utf8'),
  )
  if (!Array.isArray(map.sources)) {
    throw new Error(
      `Cannot prove Drum Night's bundle boundary: ${normalizePath(chunkPath)} has no sources array.`,
    )
  }
  return map.sources.filter((sourcePath) => typeof sourcePath === 'string')
}

export async function auditDrumNightBundle(distDirectory = 'dist') {
  const distDir = isAbsolute(distDirectory)
    ? resolve(distDirectory)
    : resolve(REPO_ROOT, distDirectory)
  const html = await readFile(resolve(distDir, 'drum-night.html'), 'utf8')
  const queue = quotedJavaScriptAssets(html).map((url) =>
    resolveAsset(url, distDir),
  )
  if (queue.length === 0) {
    throw new Error('dist/drum-night.html has no emitted JavaScript entry.')
  }

  const chunks = new Set()
  const sourcesByChunk = new Map()
  let staticBytes = 0
  while (queue.length > 0) {
    const chunkPath = queue.shift()
    if (chunkPath === undefined || chunks.has(chunkPath)) continue
    chunks.add(chunkPath)
    const source = await readFile(chunkPath, 'utf8')
    staticBytes += (await stat(chunkPath)).size
    sourcesByChunk.set(chunkPath, await sourceMapSources(chunkPath, source))
    for (const specifier of staticImportSpecifiers(source)) {
      const dependency = resolveStaticImport(specifier, chunkPath, distDir)
      if (dependency !== null && !chunks.has(dependency)) queue.push(dependency)
    }
  }

  const violations = []
  for (const chunkPath of chunks) {
    const displayChunk = normalizePath(relative(distDir, chunkPath))
    if (FORBIDDEN_CHUNKS.some((pattern) => pattern.test(displayChunk))) {
      violations.push(`forbidden static chunk: ${displayChunk}`)
    }
    for (const sourcePath of sourcesByChunk.get(chunkPath) ?? []) {
      const displaySource = normalizePath(sourcePath)
      if (FORBIDDEN_SOURCES.some((pattern) => pattern.test(displaySource))) {
        violations.push(
          `forbidden first-paint source: ${displaySource} (via ${displayChunk})`,
        )
      }
    }
  }
  if (staticBytes > MAX_STATIC_JAVASCRIPT_BYTES) {
    violations.push(
      `static JavaScript is ${staticBytes} bytes (budget ${MAX_STATIC_JAVASCRIPT_BYTES})`,
    )
  }
  if (violations.length > 0) {
    throw new Error(
      `Drum Night first paint crossed its bundle boundary:\n${[
        ...new Set(violations),
      ]
        .sort()
        .map((violation) => `- ${violation}`)
        .join('\n')}`,
    )
  }

  const mappedSources = [...sourcesByChunk.values()].reduce(
    (total, sources) => total + sources.length,
    0,
  )
  return { chunks: chunks.size, mappedSources, staticBytes }
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  try {
    const result = await auditDrumNightBundle(process.argv[2] ?? 'dist')
    console.log(
      `Drum Night bundle boundary passed: ${result.chunks} static chunks, ${result.mappedSources} mapped sources, ${result.staticBytes} bytes.`,
    )
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
