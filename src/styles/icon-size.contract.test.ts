// An icon keeps its size on every page that draws one.
// ============================================================
//
// The rule is one small sheet, icon-size.css, and a page has it only if its
// entry takes it in: most do through mobile-kit.css, and the pages that load
// no kit (Voice Mirror, Break a glass, the Ear Quiz) import it themselves. A
// page that forgets it looks right until a label wraps, in another language or
// at a larger text, and then its icon is drawn small beside it.
//
// So this walks what each document's script imports, as the bundler resolves
// it, and holds every page that can draw one of the shared icons to the sheet.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ENTRY_PAGES } from '@/seo/entry-pages'

const ROOT = resolve(__dirname, '../..')
const PHONE = 'apps/mercurypitch'
const SHEET = 'src/styles/icon-size.css'
const ICONS = 'src/components/icons.tsx'

const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8')
const withoutComments = (css: string): string =>
  css.replace(/\/\*[\s\S]*?\*\//g, '')

const STATIC =
  /(?:import|export)\s+(?!type\s)(?:[^'"`;]*?\sfrom\s+)?['"]([^'"]+)['"]/g
const LAZY = /import\(\s*['"]([^'"]+)['"]\s*\)/g
const SHEETS = /@import\s+['"]([^'"]+)['"]/g

function resolveImport(from: string, specifier: string): string | null {
  let base: string
  if (specifier.startsWith('@/')) base = join('src', specifier.slice(2))
  else if (specifier.startsWith('.')) base = join(dirname(from), specifier)
  else return null
  return (
    ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
      .map((ending) => base + ending)
      .find(
        (file) =>
          ['.ts', '.tsx', '.css'].includes(extname(file)) &&
          existsSync(join(ROOT, file)) &&
          statSync(join(ROOT, file)).isFile(),
      ) ?? null
  )
}

const known = new Map<string, { now: string[]; later: string[] }>()

function importsOf(file: string): { now: string[]; later: string[] } {
  const had = known.get(file)
  if (had !== undefined) return had
  const text = read(file)
  const all = (pattern: RegExp): string[] =>
    [...text.matchAll(pattern)]
      .map((match) => resolveImport(file, match[1]))
      .filter((path) => path !== null)
  const found = file.endsWith('.css')
    ? { now: all(SHEETS), later: [] }
    : { now: all(STATIC), later: all(LAZY) }
  known.set(file, found)
  return found
}

/** Whether `entry` takes `wanted` in, however far down. With `lazily`, what it
 *  only loads on demand counts too. */
function reaches(entry: string, wanted: string, lazily: boolean): boolean {
  const seen = new Set([entry])
  for (const file of seen) {
    if (file === wanted) return true
    const { now, later } = importsOf(file)
    for (const next of lazily ? [...now, ...later] : now) seen.add(next)
  }
  return false
}

/** The module scripts of a document kept in the repository, as paths. */
const scriptsOf = (document: string, base: string): string[] =>
  [
    ...read(document).matchAll(
      /<script\s[^>]*type="module"[^>]*src="\/([^"]+)"/g,
    ),
  ].map((match) => join(base, match[1]))

const documentsIn = (folder: string): string[] =>
  readdirSync(join(ROOT, folder))
    .filter((name) => name.endsWith('.html'))
    .map((name) => join(folder, name))

/** What starts each page: the website's documents, those written from the
 *  model of its entries, and the phone app's. */
const entries = [
  ...new Set([
    ...ENTRY_PAGES.map((page) => page.boot.slice(1)),
    ...['', 'learn'].flatMap((folder) =>
      documentsIn(folder).flatMap((document) => scriptsOf(document, '')),
    ),
    ...documentsIn(PHONE).flatMap((document) => scriptsOf(document, PHONE)),
  ]),
].sort()

describe('icon-size.css', () => {
  it('is loaded by every page that draws the shared icons', () => {
    const drawing = entries.filter((entry) => reaches(entry, ICONS, true))

    // It finds the pages it means to, the ones without the kit included.
    expect(drawing).toEqual(
      expect.arrayContaining([
        'src/index.tsx',
        'src/features/karaoke-night/main.tsx',
        'src/features/mirror/main.tsx',
        'src/features/glass/main.tsx',
        'src/features/ear-quiz/main.tsx',
        `${PHONE}/src/main.tsx`,
      ]),
    )
    expect(drawing.filter((entry) => !reaches(entry, SHEET, false))).toEqual([])
  })

  it('holds the width of every shared icon, and carries no weight', () => {
    const rules = [
      ...withoutComments(read(SHEET)).matchAll(/([^{}]+)\{([^{}]*)\}/g),
    ].map(([, selector, body]) => [
      selector.trim(),
      body.replace(/\s+/g, ' ').trim(),
    ])
    // `:where()` alone: a rule of a component's own always wins.
    expect(rules).toEqual([
      [":where(svg[viewBox='0 0 24 24'])", 'flex-shrink: 0;'],
    ])

    const boxes = [...read(ICONS).matchAll(/viewBox="([^"]*)"/g)].map(
      (match) => match[1],
    )
    expect(boxes.length).toBeGreaterThan(90)
    expect(boxes.filter((box) => box !== '0 0 24 24')).toEqual([])
  })
})
