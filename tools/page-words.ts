// ============================================================
// Page words: the website's translations, cut into files by page
// ============================================================
//
// The phone's app has a language in one file on its own disk. A page of the
// website fetches its words before its first frame, so it gets files with its
// own words and few others, for each language it offers
// (src/lib/i18n/page-languages.ts):
//
//   i18n-<lang>-base     what two or more of the small pages can draw:
//                        signing in, the notices, the legal row, the cookie
//                        banner, the marks
//   i18n-<lang>-<page>   what one small page alone can draw
//   i18n-<lang>-app      what the app alone can draw
//
// A page loads every file that holds a word it can draw, a small page one or
// two, and loads them whole. So a part of it that comes in a late chunk (the
// Ear Quiz's instruments) finds its words there, and never shows in English
// first. The loaders beside a surface's English, which the phone uses, ask
// only for the surfaces that are there already, and cost a page 300 bytes a
// surface in five languages: the website's build leaves them all out
// (`i18nLanguages({ ownLoaders: false })`).
//
// What a page can draw comes from its imports (tools/page-reach.ts). They
// also hold the table to the truth: a build whose table offers a language in
// which one of the page's surfaces has no catalog stops here.
//
// A TEST BUILD'S SWITCH: `VITE_PAGE_LANGUAGES` names pages, with commas
// between them, or `all` for every one, and those offer every language there
// is, whole or not. `build:e2e` sets it for the pages the specs read in
// Spanish. No build the site deploys sets it, and
// scripts/assert-page-languages.mjs holds each of them to the table.

import { existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import type { Plugin } from 'vite'
import { CATALOG_LANGUAGES, catalogLanguage, } from '../scripts/vite-i18n-languages.mjs'
import type { Locale, TranslationLocale } from '../src/lib/i18n/locale'
import type { WebPage } from '../src/lib/i18n/page-languages'
// With their extensions: plain Node loads this file for the dist check, and
// resolves no other spelling.
import { WEB_PAGES } from '../src/lib/i18n/page-languages.ts'
import { surfacesOf } from './page-reach.ts'

export const PAGE_LANGUAGES_ENV = 'VITE_PAGE_LANGUAGES'

/** The pages that offer something besides English, with what they offer. */
export type PageOffers = Readonly<
  Partial<Record<WebPage, readonly TranslationLocale[]>>
>

const PAGES = Object.keys(WEB_PAGES) as WebPage[]

/** The pages the switch names: none unset, every one for `all`. */
export function pagesOnSwitch(value: string | undefined): readonly WebPage[] {
  const names = (value ?? '')
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name !== '')
  if (names.includes('all')) return PAGES
  return names.map((name) => {
    const page = PAGES.find((candidate) => candidate === name)
    if (page === undefined) {
      throw new Error(
        `${PAGE_LANGUAGES_ENV} names "${name}", which is no page. It takes all, or some of ${PAGES.join(', ')} with commas between them.`,
      )
    }
    return page
  })
}

/**
 * What each page of this build offers: the table's languages, and all there
 * are for a page on the switch. Null where every page is English alone.
 *
 * @param value the build's `VITE_PAGE_LANGUAGES`
 */
export function offersInForce(value?: string): PageOffers | null {
  const switched = pagesOnSwitch(value)
  const offers: [WebPage, readonly TranslationLocale[]][] = PAGES.map(
    (page) => [
      page,
      switched.includes(page) ? CATALOG_LANGUAGES : WEB_PAGES[page].languages,
    ],
  )
  const some = offers.filter(([, languages]) => languages.length > 0)
  return some.length === 0 ? null : Object.fromEntries(some)
}

/** Every language that some page of the build shows, English first. */
export function localesOf(offers: PageOffers | null): Locale[] {
  const offered = Object.values(offers ?? {}).flat()
  return ['en', ...CATALOG_LANGUAGES.filter((one) => offered.includes(one))]
}

/** The surfaces each page can draw, as paths from the root. */
export type Drawn = ReadonlyMap<WebPage, readonly string[]>

/** Walk the imports of the pages that offer something. */
export async function drawnBy(
  root: string,
  offers: PageOffers,
): Promise<Drawn> {
  const pages = Object.keys(offers) as WebPage[]
  const surfaces = await surfacesOf(
    root,
    pages.map((page) => WEB_PAGES[page].entry),
  )
  return new Map(
    pages.map((page) => [page, surfaces.get(WEB_PAGES[page].entry) ?? []]),
  )
}

/** A surface's catalog in a language, as a path from the root. */
function catalogOf(surface: string, language: string): string {
  return surface.replace(/\.ts$/u, `.${language}.ts`)
}

/**
 * Where the offers are not true: a line for each page and language in which
 * a surface that the page can draw has no catalog.
 */
export function gapsIn(
  root: string,
  offers: PageOffers,
  drawn: Drawn,
): string[] {
  return [...drawn].flatMap(([page, surfaces]) =>
    (offers[page] ?? []).flatMap((language) => {
      const missing = surfaces.filter(
        (surface) => !existsSync(join(root, catalogOf(surface, language))),
      )
      return missing.length === 0
        ? []
        : [
            `${page} in ${language}: no catalog for ${missing.length} of the ${surfaces.length} surfaces it can draw (${missing.join(', ')})`,
          ]
    }),
  )
}

/** The files the words are cut into, each named `<lang>/<file>`. */
export interface WordFiles {
  /** The catalogs in each file, as paths from the root. */
  readonly holds: ReadonlyMap<string, readonly string[]>
  /** The files a page loads for a language, by `<page>.<lang>`. */
  readonly loads: ReadonlyMap<string, readonly string[]>
}

/** Cut the words of the pages into files, as the header says. */
export function cutWords(
  root: string,
  offers: PageOffers,
  drawn: Drawn,
): WordFiles {
  const holds = new Map<string, string[]>()
  const loads = new Map<string, string[]>()
  for (const language of localesOf(offers).filter((one) => one !== 'en')) {
    const pages = [...drawn.keys()].filter((page) =>
      ((offers[page] ?? []) as readonly string[]).includes(language),
    )
    const surfaces = new Set(pages.flatMap((page) => drawn.get(page) ?? []))
    for (const surface of [...surfaces].sort()) {
      const catalog = catalogOf(surface, language)
      if (!existsSync(join(root, catalog))) continue
      const by = pages.filter((page) =>
        (drawn.get(page) ?? []).includes(surface),
      )
      const small = by.filter((page) => page !== 'app')
      const file = `${language}/${small.length > 1 ? 'base' : (small[0] ?? 'app')}`
      holds.set(file, [...(holds.get(file) ?? []), catalog])
      for (const page of by) {
        const key = `${page}.${language}`
        loads.set(key, [...new Set([...(loads.get(key) ?? []), file])].sort())
      }
    }
  }
  return { holds, loads }
}

/** The module of the source that a build writes anew. */
const FILES_MODULE = 'src/lib/page-word-files.ts'

/** Each file of words as a module: `virtual:page-words/es/base`. */
const VIRTUAL = 'virtual:page-words/'
const RESOLVED = `\0${VIRTUAL}`

/**
 * What a bundle says where a page loads a language: `page:ear-quiz.es`.
 * scripts/assert-page-languages.mjs reads it out of the build.
 */
export function pageMarker(page: string, language: string): string {
  return `page:${page}.${language}`
}

/**
 * The late files that a page asks for out of the code it loads first: what
 * shows its words (src/lib/page-words.ts), the marks' table and the row
 * "Language". All they import is on the page already, and Vite would name it
 * where they are asked for: lists that each visitor in English loads for
 * nothing.
 */
const NOTHING_TO_PRELOAD =
  /\/(?:page-words|mark-table|LanguageRow)-[\w-]{8}\.js$/u

/** src/lib/page-word-files.ts as a build has it: each page's files. */
function filesModule(words: WordFiles): string {
  const rows = [...words.loads].map(([of, files]) => {
    const [page, language] = of.split('.')
    const imports = files.map(
      (file) => `import(${JSON.stringify(VIRTUAL + file)})`,
    )
    return `  ${JSON.stringify(pageMarker(page, language))}: () => Promise.all([${imports.join(', ')}]),`
  })
  return `const FILES = {
${rows.join('\n')}
}
export function loadPageWords(page, language) {
  return FILES[\`page:\${page}.\${language}\`]()
}
`
}

export interface PageWords {
  /** Writes the modules above, and stops a build whose table is not true. */
  readonly plugin: Plugin
  /** For `manualChunks`: the chunk of a file of words, or undefined. */
  readonly chunk: (id: string) => string | undefined
}

/**
 * The words of the pages in this build.
 *
 * @param root the repository
 * @param offers what each page offers (`offersInForce`)
 */
export function pageWords(root: string, offers: PageOffers | null): PageWords {
  let words: WordFiles = { holds: new Map(), loads: new Map() }
  const fileOf = new Map<string, string>()

  const plugin: Plugin = {
    name: 'mercurypitch:page-words',
    enforce: 'pre',
    config() {
      if (offers === null) return undefined
      return {
        build: {
          modulePreload: {
            resolveDependencies: (file, imports) =>
              NOTHING_TO_PRELOAD.test(file) ? [] : imports,
          },
        },
      }
    },
    async buildStart() {
      if (offers === null) return
      const drawn = await drawnBy(root, offers)
      const table = offersInForce()
      const untrue = table === null ? [] : gapsIn(root, table, drawn)
      if (untrue.length > 0) {
        this.error(
          `src/lib/i18n/page-languages.ts offers what is not there:\n  ${untrue.join('\n  ')}\nA page offers a language once it is whole in it.`,
        )
      }
      for (const line of gapsIn(root, offers, drawn)) {
        this.warn(`${PAGE_LANGUAGES_ENV} offers ${line}`)
      }
      words = cutWords(root, offers, drawn)
      fileOf.clear()
      for (const [file, catalogs] of words.holds) {
        for (const catalog of catalogs) fileOf.set(catalog, file)
      }
    },
    resolveId(id) {
      return id.startsWith(VIRTUAL) ? `\0${id}` : null
    },
    load(id) {
      if (id.startsWith(RESOLVED)) {
        const catalogs = words.holds.get(id.slice(RESOLVED.length)) ?? []
        return catalogs
          .map((catalog) => `import ${JSON.stringify(`/${catalog}`)}\n`)
          .join('')
      }
      return offers !== null && pathFrom(root, id) === FILES_MODULE
        ? filesModule(words)
        : null
    },
    // A file of words holds catalogs and nothing else. Rollup files what a
    // named module imports in that module's chunk where it has no name of
    // its own, so a catalog that imported a part of the app would take it
    // along, and every page that needs the part would load the language.
    generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk' || !/^i18n-[a-z]{2}-/u.test(chunk.name))
          continue
        const strangers = Object.keys(chunk.modules).filter(
          (id) => catalogLanguage(id) === undefined && !id.startsWith(RESOLVED),
        )
        if (strangers.length > 0) {
          this.error(
            `${chunk.fileName} is a file of words and holds more than that: ${strangers.map((id) => pathFrom(root, id)).join(', ')}. Give what a catalog imports a chunk of its own in vite.config.ts.`,
          )
        }
      }
    },
  }

  return {
    plugin,
    chunk(id) {
      const file = id.startsWith(RESOLVED)
        ? id.slice(RESOLVED.length)
        : fileOf.get(pathFrom(root, id))
      return file === undefined ? undefined : `i18n-${file.replace('/', '-')}`
    },
  }
}

/** A module's id as a path from the root, its query left out. */
function pathFrom(root: string, id: string): string {
  return relative(root, id.replace(/\?.*$/u, '')).replaceAll('\\', '/')
}
