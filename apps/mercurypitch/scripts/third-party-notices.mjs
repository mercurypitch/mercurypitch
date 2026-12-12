// ============================================================
// The third-party notices list, written into the native bundle
// ============================================================
//
// The phone app shows the licences of what it ships (W10). Which npm
// packages it ships is a fact about one build, not about package.json: the
// graph decides, and it changes whenever an import does. So the list is
// built where the graph is known. thirdPartyNotices() is a Vite plugin: it
// reads the ids of every module in the main chunks and in each worker's
// bundle (worker bundles are separate Rollup builds, so it gives the workers
// a collector of their own through `worker.plugins`), maps each id under
// node_modules to its package, and writes dist/third-party-notices.json.
//
// A package brings its own LICENSE, LICENCE, COPYING and NOTICE files. One
// that ships none needs a text in third-party/entries.mjs (NPM_TEXTS), and
// the build stops until it has one: a list that is quietly incomplete is the
// failure this exists to prevent. The same goes for an MPL-2.0 package with
// no repository to link (MPL 2.0, section 3.2(a)). The hand-kept ENTRIES
// join when the bundle holds what they cover; the songs come from the
// Karaoke examples manifest the build ships, and the app's own notice
// (APP_NOTICE) carries the repository's LICENSE as its text.
//
// Texts are stored once and referenced by id, so the packages that share
// one licence text with one copyright line cost one copy.

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { APP_NOTICE, ENTRIES, GROUPS, NATIVE_PACKAGES, NPM_TEXTS, SONG_CHANGES, SONG_LICENSES, } from '../third-party/entries.mjs'

/** The file's name, at the bundle root. */
export const NOTICES_FILE = 'third-party-notices.json'

/** Where the Karaoke examples manifest sits in the bundle. */
const SONGS_MANIFEST = 'karaoke/examples/manifest.json'

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPO_DIR = resolve(APP_DIR, '../..')

/** A package's own licence and notice files, by name. */
const TEXT_FILE = /^(licen[cs]e|copying|notice|copyrightnotice)([.\-_].*)?$/i

/** The packages Fontsource publishes a font in, one font each. */
const FONTSOURCE = /^@fontsource(?:-variable)?\//

/** @typedef {import('../third-party/entries.mjs').Entry} Entry */
/** @typedef {import('../third-party/entries.mjs').Group} Group */

/**
 * @typedef {object} NoticeEntry
 * @property {string} id
 * @property {Group} group
 * @property {string} name
 * @property {string} [package]  the npm package, when `name` is not it: a font's family
 * @property {string} [version]
 * @property {string} [by]
 * @property {string} license
 * @property {string} [licenseName]
 * @property {string} [licenseUrl]
 * @property {boolean} [openSource]
 * @property {string} [url]
 * @property {string} [source]
 * @property {string} [terms]
 * @property {'ios' | 'android'} [platform]
 * @property {string} [changes]  what was changed in a song (SONG_CHANGES)
 * @property {string[]} [texts]   ids into `texts`
 */

/**
 * @typedef {object} Notices
 * @property {1} version
 * @property {Record<string, string>} [app]  APP_NOTICE, its `text` an id into `texts`
 * @property {NoticeEntry[]} entries
 * @property {Record<string, string>} texts
 */

/**
 * @typedef {object} Song
 * @property {string} [slug]
 * @property {string} title
 * @property {string} artist
 * @property {{ url?: string, license: string, licenseUrl?: string }} attribution
 */

/**
 * The package directory and name a module id lies in, or null for the
 * app's own code and for virtual modules.
 *
 * @param {string} id
 */
export function packageOf(id) {
  if (id.startsWith('\0')) return null
  const path = id.split('?')[0].replaceAll('\\', '/')
  const at = path.lastIndexOf('/node_modules/')
  if (at < 0) return null
  const rest = path.slice(at + '/node_modules/'.length).split('/')
  const segments = rest[0].startsWith('@') ? 2 : 1
  if (rest.length <= segments || rest[0].startsWith('.')) return null
  const name = rest.slice(0, segments).join('/')
  return { name, dir: `${path.slice(0, at)}/node_modules/${name}` }
}

/** A package.json repository field as an https URL. @param {unknown} repository */
function repositoryUrl(repository) {
  const raw =
    typeof repository === 'string'
      ? repository
      : repository && typeof repository === 'object' && 'url' in repository
        ? String(repository.url)
        : ''
  if (raw === '') return undefined
  const shorthand = /^(?:github:)?([\w.-]+)\/([\w.-]+)$/.exec(raw)
  if (shorthand) return `https://github.com/${shorthand[1]}/${shorthand[2]}`
  const url = raw
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^ssh:\/\/git@/, 'https://')
    .replace(/^git@([^:]+):/, 'https://$1/')
    .replace(/\.git$/, '')
  return url.startsWith('https://') ? url : undefined
}

/**
 * A text as the list stores it: line endings and trailing blank lines
 * evened out, so two copies of one licence that differ only there are the
 * same text.
 *
 * @param {string} raw
 */
export function storedText(raw) {
  return `${raw.replace(/\r\n?/g, '\n').trimEnd()}\n`
}

/** One copy of each text, under a short hash of it. */
function textStore() {
  /** @type {Record<string, string>} */
  const texts = {}
  return {
    texts,
    /** @param {string} raw */
    add(raw) {
      const text = storedText(raw)
      const id = createHash('sha256').update(text).digest('hex').slice(0, 16)
      texts[id] = text
      return id
    },
  }
}

/**
 * The family of the font a Fontsource package carries, as the package's own
 * metadata.json names it ("Inter" for @fontsource-variable/inter), so the
 * Fonts group reads as font names, beside the hand-kept ones. Undefined for
 * any other package, and for one that names no family.
 *
 * @param {string} dir
 * @param {string} name
 */
export function fontFamily(dir, name) {
  if (!FONTSOURCE.test(name)) return undefined
  const file = join(dir, 'metadata.json')
  if (!existsSync(file)) return undefined
  try {
    const family = JSON.parse(readFileSync(file, 'utf8')).family
    return typeof family === 'string' && family.trim() !== ''
      ? family.trim()
      : undefined
  } catch {
    return undefined
  }
}

/** A package's own licence texts, LICENSE before NOTICE. @param {string} dir */
export function ownTexts(dir) {
  const notice = (/** @type {string} */ name) => /^notice/i.test(name)
  return readdirSync(dir)
    .filter((file) => TEXT_FILE.test(file))
    .sort((a, b) => Number(notice(a)) - Number(notice(b)) || a.localeCompare(b))
    .map((file) => readFileSync(join(dir, file), 'utf8'))
}

/**
 * The notices list for one build.
 *
 * @param {object} input
 * @param {Iterable<string>} input.moduleIds  every module in the bundle, the workers' included
 * @param {Iterable<string>} [input.assetFiles]  absolute paths of files emitted as assets
 * @param {(path: string) => boolean} [input.ships]  whether a bundle-relative file ships
 * @param {string} [input.appDir]   apps/mercurypitch: text paths and native packages resolve here
 * @param {string} [input.repoDir]  the repository root: `when.module` paths resolve here
 * @param {Entry[]} [input.entries]
 * @param {typeof NPM_TEXTS} [input.npmTexts]
 * @param {typeof NATIVE_PACKAGES} [input.nativePackages]
 * @param {Song[]} [input.songs]
 * @param {Partial<typeof APP_NOTICE>} [input.appNotice]
 * @param {Record<string, string>} [input.songChanges]
 * @returns {Notices}
 */
export function buildNotices({
  moduleIds,
  assetFiles = [],
  ships = () => false,
  appDir = APP_DIR,
  repoDir = REPO_DIR,
  entries = ENTRIES,
  npmTexts = NPM_TEXTS,
  nativePackages = NATIVE_PACKAGES,
  songs = [],
  appNotice = APP_NOTICE,
  songChanges = SONG_CHANGES,
}) {
  const { texts, add } = textStore()
  /** @param {string} path */
  const handKept = (path) => add(readFileSync(resolve(appDir, path), 'utf8'))

  const ids = [...moduleIds].map((id) => id.split('?')[0])
  /** @type {Map<string, { name: string, dir: string, native?: (typeof NATIVE_PACKAGES)[number] }>} */
  const packages = new Map()
  for (const id of [...ids, ...assetFiles]) {
    const found = packageOf(id)
    if (found && !packages.has(found.dir)) packages.set(found.dir, found)
  }
  for (const native of nativePackages) {
    const dir = realpathSync(join(appDir, 'node_modules', native.package))
    packages.set(dir, { name: native.package, dir, native })
  }

  /** @type {NoticeEntry[]} */
  const out = []
  /** @type {string[]} */
  const unlisted = []
  const seen = new Set()
  for (const { dir, name, native } of packages.values()) {
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    const id = `npm:${name}@${manifest.version}`
    if (seen.has(id)) continue
    seen.add(id)
    const own = ownTexts(dir)
    const kept = npmTexts[name]
    if (own.length === 0 && !kept) {
      unlisted.push(`${name}@${manifest.version} has no license file (${dir})`)
      continue
    }
    const license =
      (typeof manifest.license === 'string' && manifest.license) ||
      manifest.licenses?.[0]?.type ||
      kept?.license ||
      'UNKNOWN'
    const source = repositoryUrl(manifest.repository)
    if (license.includes('MPL') && !source) {
      unlisted.push(
        `${name}@${manifest.version} is ${license} and names no repository to link as its source`,
      )
      continue
    }
    const homepage =
      typeof manifest.homepage === 'string' &&
      manifest.homepage.startsWith('https://')
        ? manifest.homepage
        : undefined
    const family = fontFamily(dir, name)
    out.push({
      id,
      group:
        native?.group ?? (license.startsWith('OFL') ? 'fonts' : 'libraries'),
      name: family ?? name,
      ...(family ? { package: name } : {}),
      version: manifest.version,
      license,
      ...(homepage || source ? { url: homepage ?? source } : {}),
      ...(source ? { source } : {}),
      ...(native?.platform ? { platform: native.platform } : {}),
      texts: own.length > 0 ? own.map(add) : (kept?.texts ?? []).map(handKept),
    })
  }
  if (unlisted.length > 0) {
    throw new Error(
      `[third-party-notices] ${unlisted.length} package(s) in the bundle cannot be listed:\n` +
        unlisted.map((line) => `  - ${line}`).join('\n') +
        '\nGive each a text (NPM_TEXTS) or a source in apps/mercurypitch/third-party/entries.mjs.',
    )
  }

  /** @param {string} path */
  const holds = (path) =>
    ids.some(
      (id) =>
        id === resolve(repoDir, path) || id.endsWith(`/node_modules/${path}`),
    )
  for (const entry of entries) {
    const {
      when,
      texts: paths,
      match: _match,
      from: _from,
      note: _note,
      ...shown
    } = entry
    if (
      when &&
      !(when.module ?? []).some(holds) &&
      !(when.file ?? []).some(ships)
    ) {
      continue
    }
    out.push({
      ...shown,
      ...(paths && paths.length > 0 ? { texts: paths.map(handKept) } : {}),
    })
  }

  songs.forEach((song, index) => {
    const license = SONG_LICENSES[song.attribution.license]
    if (!license) {
      throw new Error(
        `[third-party-notices] "${song.title}" is under ${song.attribution.license}, which SONG_LICENSES in third-party/entries.mjs does not know.`,
      )
    }
    const changes = song.slug === undefined ? undefined : songChanges[song.slug]
    out.push({
      id: `song:${index + 1}`,
      group: 'songs',
      name: song.title,
      by: song.artist,
      license: license.spdx,
      // As the manifest says it: the song line on the screen shows this.
      licenseName: song.attribution.license,
      ...(song.attribution.url ? { url: song.attribution.url } : {}),
      ...(song.attribution.licenseUrl
        ? { licenseUrl: song.attribution.licenseUrl }
        : {}),
      ...(changes ? { changes } : {}),
      texts: [handKept(license.text)],
    })
  })

  const rank = (/** @type {NoticeEntry} */ entry) => GROUPS.indexOf(entry.group)
  out.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (a.group === 'songs' ? 0 : a.name.localeCompare(b.name, 'en')) ||
      (a.version ?? '').localeCompare(b.version ?? '', 'en'),
  )

  // The app's own notice, its empty parts left out: assert-bundle fails a
  // notice that lacks one. Its license text is stored as the entries' are.
  /** @type {Record<string, string>} */
  const app = Object.fromEntries(
    Object.entries(appNotice).filter(
      ([, value]) => typeof value === 'string' && value.trim() !== '',
    ),
  )
  if (app.text !== undefined) app.text = handKept(app.text)
  return {
    version: 1,
    ...(Object.keys(app).length > 0 ? { app } : {}),
    entries: out,
    texts,
  }
}

/**
 * The Vite plugin: collects the module ids of the main build and of every
 * worker build, and emits NOTICES_FILE when the main bundle is generated.
 *
 * @param {Partial<Parameters<typeof buildNotices>[0]>} [options]
 */
export function thirdPartyNotices(options = {}) {
  /** @type {Set<string>} */
  const workerIds = new Set()
  /** @type {string[]} */
  const workerAssets = []
  let root = APP_DIR
  /** @type {string | undefined} */
  let publicDir

  /**
   * @param {Record<string, any>} bundle
   * @param {Set<string>} ids
   * @param {string[]} assets
   */
  const collect = (bundle, ids, assets) => {
    for (const output of Object.values(bundle)) {
      if (output.type === 'chunk') {
        for (const id of output.moduleIds ?? []) ids.add(id)
      } else {
        for (const name of output.originalFileNames ?? []) {
          assets.push(resolve(root, name))
        }
      }
    }
  }

  // Vite builds each worker with this plugin list, so the collector sees
  // every worker bundle before the main bundle is generated.
  const collector = {
    name: 'mercurypitch:third-party-notices-worker',
    /** @param {unknown} _options @param {Record<string, any>} bundle */
    generateBundle(_options, bundle) {
      collect(bundle, workerIds, workerAssets)
    },
  }

  return {
    name: 'mercurypitch:third-party-notices',
    apply: /** @type {const} */ ('build'),
    /** @param {{ worker?: { plugins?: unknown } & Record<string, unknown> }} config */
    config(config) {
      const previous = config.worker?.plugins
      config.worker = {
        ...config.worker,
        plugins: () => [
          ...(typeof previous === 'function'
            ? previous()
            : Array.isArray(previous)
              ? previous
              : []),
          collector,
        ],
      }
    },
    /** @param {{ root: string, publicDir: string }} resolved */
    configResolved(resolved) {
      root = resolved.root
      publicDir = resolved.publicDir || undefined
    },
    /**
     * @this {{ emitFile: (file: { type: 'asset', fileName: string, source: string }) => unknown }}
     * @param {unknown} _options
     * @param {Record<string, any>} bundle
     */
    generateBundle(_options, bundle) {
      const ids = new Set(workerIds)
      const assets = [...workerAssets]
      collect(bundle, ids, assets)
      /** @param {string} path */
      const ships = (path) =>
        path in bundle ||
        (publicDir !== undefined && existsSync(join(publicDir, path)))
      const manifest =
        publicDir !== undefined ? join(publicDir, SONGS_MANIFEST) : undefined
      const songs =
        manifest !== undefined && existsSync(manifest)
          ? JSON.parse(readFileSync(manifest, 'utf8')).songs
          : []
      const notices = buildNotices({
        moduleIds: ids,
        assetFiles: assets,
        ships,
        songs,
        ...options,
      })
      this.emitFile({
        type: 'asset',
        fileName: NOTICES_FILE,
        source: JSON.stringify(notices),
      })
    },
  }
}
