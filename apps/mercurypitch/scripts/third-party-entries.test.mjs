// ============================================================
// The hand-kept notices entries, held to the native manifests
// ============================================================
//
// third-party/entries.mjs is typed by hand, so these tests read what the
// builds actually ask for (the iOS Package.swift files, the Android Gradle
// files) and fail on a native dependency nobody wrote an entry for. They
// also pin the texts that are not ours to edit: SwiftF0's licence beside its
// model, and the npm packages that ship with no licence file.

import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { APP_NOTICE, ENTRIES, EXCLUDED, GROUPS, NATIVE_PACKAGES, NPM_TEXTS, SONG_CHANGES, SONG_LICENSES, matchesMaven, matchesSpm, } from '../third-party/entries.mjs'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPO = resolve(APP, '../..')
const SPM_ROOT = join(APP, 'ios/App/CapApp-SPM')
const ANDROID = join(APP, 'android')

/** A manifest's text without its line comments. @param {string} path */
function source(path) {
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((line) => line.replace(/(^|\s)\/\/.*$/, ''))
    .join('\n')
}

/** The npm package a node_modules path belongs to. @param {string} path */
function npmName(path) {
  const tail = path.slice(path.lastIndexOf('node_modules/') + 13).split('/')
  return tail[0].startsWith('@') ? `${tail[0]}/${tail[1]}` : tail[0]
}

/** @param {string} path */
function swiftPackages(path) {
  const text = source(path)
  return {
    urls: [...text.matchAll(/\.package\(\s*url:\s*"([^"]+)"/g)].map(
      (m) => m[1],
    ),
    paths: [...text.matchAll(/\.package\([^)]*?path:\s*"([^"]+)"/g)].map((m) =>
      resolve(dirname(path), m[1]),
    ),
  }
}

function iosManifests() {
  const root = swiftPackages(join(SPM_ROOT, 'Package.swift'))
  const urls = [...root.urls]
  for (const dir of root.paths) {
    urls.push(...swiftPackages(join(dir, 'Package.swift')).urls)
  }
  return { urls, plugins: root.paths }
}

function androidProjects() {
  const settings = source(join(ANDROID, 'capacitor.settings.gradle'))
  return [...settings.matchAll(/new File\('([^']+)'\)/g)].map((m) =>
    resolve(ANDROID, m[1]),
  )
}

/** Every `group:artifact` an implementation or api line names. @param {string} path */
function gradleCoordinates(path) {
  const text = source(path)
  return [
    ...text.matchAll(
      /^\s*(?:implementation|api)\s*\(?\s*["']([^"':$]+):([^"':$]+)(?::[^"']*)?["']/gm,
    ),
  ].map((m) => `${m[1]}:${m[2]}`)
}

function androidCoordinates() {
  const files = [
    join(ANDROID, 'app/build.gradle'),
    ...androidProjects().map((dir) => join(dir, 'build.gradle')),
  ]
  return [...new Set(files.flatMap((file) => gradleCoordinates(file)))]
}

/** @param {string} path relative to apps/mercurypitch */
const text = (path) => readFileSync(resolve(APP, path), 'utf8')

const LICENSE_FILE = /^(licen[cs]e|copying|notice)([.\-_].*)?$/i

describe('the native manifests', () => {
  it('name no Swift package without an entry or an exclusion', () => {
    const { urls } = iosManifests()
    expect(urls.length).toBeGreaterThan(3)
    const missing = urls.filter(
      (url) =>
        !ENTRIES.some((entry) => matchesSpm(entry.match?.spm, url)) &&
        !EXCLUDED.some((out) => matchesSpm(out.match.spm, url)),
    )
    expect(missing).toEqual([])
  })

  it('list every iOS plugin package among the native packages', () => {
    const { plugins } = iosManifests()
    expect(plugins.length).toBeGreaterThan(10)
    const listed = new Set(NATIVE_PACKAGES.map((native) => native.package))
    expect(plugins.map(npmName).filter((name) => !listed.has(name))).toEqual([])
  })

  it('list every Android plugin project among the native packages', () => {
    const projects = androidProjects()
    expect(projects.length).toBeGreaterThan(10)
    const listed = new Set(NATIVE_PACKAGES.map((native) => native.package))
    expect(projects.map(npmName).filter((name) => !listed.has(name))).toEqual(
      [],
    )
  })

  it('name no Android library without an entry or an exclusion', () => {
    const coordinates = androidCoordinates()
    expect(coordinates).toContain('org.apache.cordova:framework')
    const missing = coordinates.filter(
      (coordinate) =>
        !ENTRIES.some((entry) =>
          matchesMaven(entry.match?.maven, coordinate),
        ) &&
        !NATIVE_PACKAGES.some((native) =>
          matchesMaven(native.match?.maven, coordinate),
        ) &&
        !EXCLUDED.some((out) => matchesMaven(out.match.maven, coordinate)),
    )
    expect(missing).toEqual([])
  })

  it('keep Facebook out only while the config turns its provider off', () => {
    expect(EXCLUDED.map((out) => out.id)).toContain('facebook')
    expect(source(join(APP, 'capacitor.config.ts'))).toMatch(
      /\bfacebook:\s*false\b/,
    )
  })
})

describe('the texts that are not ours to edit', () => {
  it("give SwiftF0 the license beside its model, as upstream's commit has it", () => {
    const entry = ENTRIES.find((candidate) => candidate.id === 'model:swiftf0')
    expect(entry?.texts).toHaveLength(1)
    const file = resolve(APP, entry?.texts?.[0] ?? '')
    expect(dirname(file)).toBe(join(REPO, 'public/models'))
    expect(existsSync(join(dirname(file), 'swiftf0.onnx'))).toBe(true)
    const bytes = readFileSync(file)
    const blob = createHash('sha1')
      .update(`blob ${bytes.length}\0`)
      .update(bytes)
      .digest('hex')
    // The LICENSE at lars76/swift-f0 64700fce8, the commit whose
    // swift_f0/model.onnx is byte for byte public/models/swiftf0.onnx.
    expect(blob).toBe('a9622022e5dc2d45383d693c3bdc96f39871283d')
  })

  it('cover the eight shipped npm packages that carry no license file', () => {
    const shipped = [
      'guid-typescript@1.0.9',
      '@revenuecat/purchases-capacitor-ui@13.4.0',
      '@revenuecat/purchases-typescript-internal-esm@18.29.0',
      'onnxruntime-common@1.26.0',
      'onnxruntime-common@1.31.0-dev.20260911-2a43ec07e',
      'onnxruntime-web@1.26.0',
      'onnxruntime-web@1.31.0-dev.20260914-8d85527a0',
      'signalsmith-stretch@1.3.2',
    ]
    const store = join(REPO, 'node_modules/.pnpm')
    const stored = readdirSync(store)
    for (const spec of shipped) {
      const at = spec.lastIndexOf('@')
      const name = spec.slice(0, at)
      const folder = stored.find((dir) =>
        dir.startsWith(`${name.replace('/', '+')}@${spec.slice(at + 1)}`),
      )
      expect(folder, spec).toBeDefined()
      const dir = join(store, folder ?? '', 'node_modules', name)
      expect(
        readdirSync(dir).filter((file) => LICENSE_FILE.test(file)),
        spec,
      ).toEqual([])
      const texts = NPM_TEXTS[name]?.texts ?? []
      expect(texts.length, spec).toBeGreaterThan(0)
      for (const path of texts) expect(text(path).trim(), path).not.toBe('')
    }
  })
})

describe('every hand-kept entry', () => {
  const PLACEHOLDER = /<year>|<owner>|<copyright holders>|\bTODO\b|\bTBD\b/

  it('has a unique id, a known group and a text or a terms page', () => {
    expect(ENTRIES.length).toBeGreaterThan(0)
    const ids = ENTRIES.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const entry of ENTRIES) {
      expect(GROUPS, entry.id).toContain(entry.group)
      if (entry.openSource === false) {
        expect(entry.terms, entry.id).toMatch(/^https:\/\//)
        expect(entry.group, entry.id).toBe('other-software')
      } else {
        expect(entry.texts?.length ?? 0, entry.id).toBeGreaterThan(0)
      }
      if (entry.license === 'MPL-2.0') {
        expect(entry.source, entry.id).toMatch(/^https:\/\//)
      }
      expect(entry.from.length, entry.id).toBeGreaterThan(0)
      for (const where of entry.from) {
        expect(where.url, entry.id).toMatch(/^https:\/\//)
        expect(where.read, entry.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    }
  })

  it('points at texts that exist, hold words and stand in for nothing', () => {
    const paths = new Set([
      ...ENTRIES.flatMap((entry) => entry.texts ?? []),
      ...Object.values(NPM_TEXTS).flatMap((npm) => npm.texts),
    ])
    for (const path of paths) {
      const file = resolve(APP, path)
      expect(statSync(file).size, path).toBeGreaterThan(100)
      expect(text(path), path).not.toMatch(PLACEHOLDER)
      expect(basename(file), path).not.toMatch(/\s/)
    }
  })

  it("states the app's own notice in answers, never a stand-in", () => {
    for (const value of Object.values(APP_NOTICE)) {
      expect(typeof value).toBe('string')
      expect(value).not.toMatch(PLACEHOLDER)
      expect(String(value).trim()).not.toBe('')
    }
  })
})

describe("the app's own notice", () => {
  it('names the app, its holder, its first year and its license, version 3 or later', () => {
    expect(APP_NOTICE).toMatchObject({
      name: 'Mercury Pitch',
      holder: 'Irchiinnuss',
      years: '2026',
      license: 'AGPL-3.0-or-later',
    })
    expect(APP_NOTICE.license).toBe(
      JSON.parse(readFileSync(join(APP, 'package.json'), 'utf8')).license,
    )
  })

  it('points to the source by its address alone, with no scheme to make it a link', () => {
    expect(APP_NOTICE.source).toBe('github.com/mercurypitch/mercurypitch')
  })

  it("opens the repository's own LICENSE as its full text", () => {
    expect(resolve(APP, APP_NOTICE.text)).toBe(join(REPO, 'LICENSE'))
    expect(text(APP_NOTICE.text)).toMatch(
      /^\s*GNU AFFERO GENERAL PUBLIC LICENSE\s+Version 3, 19 November 2007/,
    )
  })
})

describe('the example songs', () => {
  const manifest = JSON.parse(
    readFileSync(
      join(APP, 'native-only/karaoke/examples/manifest.json'),
      'utf8',
    ),
  )

  it('say what was changed in every song under a CC BY license', () => {
    const attributed = manifest.songs.filter(
      (/** @type {{ attribution: { license: string } }} */ song) =>
        SONG_LICENSES[song.attribution.license]?.spdx.startsWith('CC-BY'),
    )
    expect(attributed.length).toBe(manifest.songs.length)
    for (const song of attributed) {
      expect(SONG_CHANGES[song.slug], song.slug).toMatch(/^\S.*\.$/)
    }
  })

  it('name the mix-down to mono only where the stems are mono', () => {
    expect(SONG_CHANGES).toEqual({
      'karaoke-night':
        'Split into a vocal and a backing track and encoded as AAC.',
      josephine:
        'Split into a vocal and a backing track, mixed down to mono and encoded as AAC.',
      'nothing-in-the-dark':
        'Split into a vocal and a backing track and encoded as AAC.',
    })
    expect(Object.keys(SONG_CHANGES).sort()).toEqual(
      manifest.songs
        .map((/** @type {{ slug: string }} */ song) => song.slug)
        .sort(),
    )
  })
})
