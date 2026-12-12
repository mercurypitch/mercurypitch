// ============================================================
// The app's license, as every file the phone build reads states it
// ============================================================
//
// The app is under the AGPL, version 3 or any later version, as its package
// file says (AGPL-3.0-or-later). The phone build reads the repository's
// own src/ and public/ through the `@` alias, the workspace packages it
// bundles, and this app's folder; a manifest among them that names the
// version 3 only id would state a narrower license than the app's notice
// does.
// The LICENSE file is the license's own text and is left as it is.

import { readdirSync, readFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPO = resolve(APP, '../..')

/** What the phone build reads, from the repository root. */
const ROOTS = ['package.json', 'src', 'public', 'packages', 'apps/mercurypitch']

/** Folders that are build output, installed packages or art sources. */
const SKIP = new Set([
  'node_modules',
  'dist',
  '.native-public',
  'build',
  'Pods',
  '.gradle',
  'DerivedData',
  'art',
  '.wrangler',
])

/** The files that can state a license: code, manifests and documents. */
const TEXT = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.md',
  '.txt',
  '.html',
  '.xml',
  '.plist',
  '.gradle',
  '.properties',
  '.yml',
  '.yaml',
])

/** Spelled in two parts, so this file does not find itself. */
const ONLY = ['AGPL', '3.0', 'only'].join('-')

/**
 * The AGPL's id with neither suffix: SPDX retired it, and it read as
 * version 3 only. The id at the end of a sentence counts too.
 */
const BARE = new RegExp(`${'AGPL-3\\.0'}(?!-(?:or-later|only))`)

/**
 * Where else the project names its own license: the documents beside its
 * source and the mails the workers send.
 */
const NAMING = [
  'README.md',
  'THIRD-PARTY-NOTICES.md',
  'docs/THIRD-PARTY-NOTICES.md',
  'workers',
]

/** @param {string} path @returns {string[]} */
function textFiles(path) {
  const entries = (() => {
    try {
      return readdirSync(path, { withFileTypes: true })
    } catch {
      return null
    }
  })()
  if (entries === null) return TEXT.has(extname(path)) ? [path] : []
  return entries.flatMap((entry) => {
    if (entry.isDirectory()) {
      return SKIP.has(entry.name) ? [] : textFiles(join(path, entry.name))
    }
    return entry.isFile() && TEXT.has(extname(entry.name))
      ? [join(path, entry.name)]
      : []
  })
}

describe("the app's license", () => {
  it('is never stated as version 3 only in a file the phone build reads', () => {
    // Arrange
    const files = ROOTS.flatMap((root) => textFiles(join(REPO, root)))

    // Act
    const stating = files
      .filter((file) => readFileSync(file, 'utf8').includes(ONLY))
      .map((file) => relative(REPO, file))

    // Assert
    expect(files.length).toBeGreaterThan(1000)
    expect(stating).toEqual([])
  })

  it('is never named by the bare version 3 id where the project names it', () => {
    // Arrange
    const files = [...ROOTS, ...NAMING].flatMap((root) =>
      textFiles(join(REPO, root)),
    )

    // Act
    const naming = files
      .filter((file) => BARE.test(readFileSync(file, 'utf8')))
      .map((file) => relative(REPO, file))

    // Assert
    expect(naming).toEqual([])
  })

  it('is AGPL-3.0-or-later in the package file of every workspace it bundles', () => {
    // Arrange
    const manifests = [
      'apps/mercurypitch/package.json',
      'packages/audio-io/package.json',
      'packages/mobile-runtime/package.json',
      'packages/pitch-engine/package.json',
      'packages/purchase-kit/package.json',
    ]

    // Act
    const licenses = manifests.map(
      (path) =>
        JSON.parse(readFileSync(join(REPO, path), 'utf8')).license ?? null,
    )

    // Assert
    expect(licenses).toEqual(manifests.map(() => 'AGPL-3.0-or-later'))
  })
})
