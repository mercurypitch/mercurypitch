// @vitest-environment node
// ============================================================
// The languages of the website's pages: the table, and the files they load
// ============================================================

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import type { WebPage } from '../src/lib/i18n/page-languages'
import { WEB_PAGES } from '../src/lib/i18n/page-languages'
import { ENTRY_PAGES } from '../src/seo/entry-pages'
import { surfacesOf } from './page-reach'
import type { Drawn } from './page-words'
import { cutWords, drawnBy, gapsIn, localesOf, offersInForce, PAGE_LANGUAGES_ENV, pagesOnSwitch, } from './page-words'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PAGES = Object.keys(WEB_PAGES) as WebPage[]

let made: string | undefined

/** A repository of a few files, gone after the test. */
function repositoryOf(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'page-words-'))
  made = root
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), text)
  }
  return root
}

afterEach(() => {
  if (made !== undefined) rmSync(made, { recursive: true, force: true })
  made = undefined
})

const surface = (name: string): string =>
  `export const ${name} = { word: '${name}' }\n`

/** A page with a word on its first screen, one in its foot, one that comes late. */
const QUIZ = {
  'src/features/ear-quiz/main.tsx': `
    import type { Only } from './only-a-type.messages'
    import { START } from './start.messages'
    import '@/components/foot'
    export const show = (it: Only) => <p title={it.word}>{START.word}</p>
    export const later = () => import('./late')
  `,
  'src/features/ear-quiz/start.messages.ts': surface('START'),
  'src/features/ear-quiz/start.messages.es.ts': surface('START'),
  'src/features/ear-quiz/late.ts': `export { LATE } from './late.messages'\n`,
  'src/features/ear-quiz/late.messages.ts': surface('LATE'),
  'src/features/ear-quiz/only-a-type.messages.ts': `export interface Only { word: string }\n`,
  'src/components/foot.ts': `import { FOOT } from './foot.messages'\nconsole.log(FOOT)\n`,
  'src/components/foot.messages.ts': surface('FOOT'),
  'src/components/foot.messages.es.ts': surface('FOOT'),
}

describe('the languages of the website’s pages', () => {
  it(
    'are whole: every surface a page can draw has its catalog in each',
    { timeout: 30_000 },
    async () => {
      const offers = offersInForce() ?? {}

      expect(gapsIn(REPO, offers, await drawnBy(REPO, offers))).toEqual([])
    },
  )

  it('are refused where a part that comes later has no catalog', async () => {
    const root = repositoryOf(QUIZ)
    const offers = { 'ear-quiz': ['es'] } as const

    expect(gapsIn(root, offers, await drawnBy(root, offers))).toEqual([
      'ear-quiz in es: no catalog for 1 of the 3 surfaces it can draw (src/features/ear-quiz/late.messages.ts)',
    ])
  })

  it('are asked for by each page’s first file, under the page’s own name', () => {
    const asks = PAGES.filter((page) =>
      new RegExp(`\\binPageLanguage\\(\\s*'${page}',`, 'u').test(
        readFileSync(join(REPO, WEB_PAGES[page].entry), 'utf8'),
      ),
    )

    expect(asks).toEqual(PAGES)
  })

  it('leave out no document with words of the language layer', async () => {
    const known: string[] = PAGES.map((page) => WEB_PAGES[page].entry)
    const others = [
      ...new Set(ENTRY_PAGES.map((page) => page.boot.slice(1))),
      'src/cast-receiver/main.ts',
    ].filter((entry) => !known.includes(entry))

    const surfaces = [...(await surfacesOf(REPO, others)).values()].flat()

    expect(others).toContain('src/features/glass-adventure/main.tsx')
    expect(surfaces).toEqual([])
  })
})

describe('what a build offers', () => {
  it('is the table’s, with nothing on the switch', () => {
    const table = PAGES.filter((page) => WEB_PAGES[page].languages.length > 0)

    expect(Object.keys(offersInForce() ?? {})).toEqual(table)
    expect(offersInForce('')).toEqual(offersInForce())
  })

  it('is every language there is, for a page on the switch', () => {
    const offers = offersInForce('ear-quiz')

    expect(offers?.['ear-quiz']).toEqual(['es', 'de', 'fr', 'it', 'hr'])
    expect(localesOf(offers)).toEqual(['en', 'es', 'de', 'fr', 'it', 'hr'])
  })

  it('is English where no page offers more', () => {
    expect(localesOf(null)).toEqual(['en'])
  })

  it('names each language once, however many pages offer it', () => {
    expect(localesOf({ mirror: ['it', 'es'], glass: ['es'] })).toEqual([
      'en',
      'es',
      'it',
    ])
  })
})

describe('the switch of a test build', () => {
  it('names pages, with commas between them, or all of them', () => {
    expect(pagesOnSwitch(undefined)).toEqual([])
    expect(pagesOnSwitch('ear-quiz, mirror')).toEqual(['ear-quiz', 'mirror'])
    expect(pagesOnSwitch('all')).toEqual(PAGES)
  })

  it('stops a build at a name that is no page', () => {
    expect(() => pagesOnSwitch('quiz')).toThrow(
      `${PAGE_LANGUAGES_ENV} names "quiz", which is no page`,
    )
  })

  it('is off in every build the site deploys, which the finished build is asked', () => {
    const file = (path: string): string =>
      readFileSync(join(REPO, path), 'utf8')
    const { scripts } = JSON.parse(file('package.json')) as {
      scripts: Record<string, string>
    }
    const deployed = ['build', 'build:dev', 'build:tours'].map(
      (name) => scripts[name],
    )

    for (const script of deployed) {
      expect(script).not.toContain(PAGE_LANGUAGES_ENV)
      expect(script).toMatch(/assert-page-languages\.mjs dist(?! --switch)/u)
    }
    for (const env of ['.env.development', '.env.production'])
      expect(file(env)).not.toContain(PAGE_LANGUAGES_ENV)
  })

  it('is the same in the browser tests’ build as in its check', () => {
    const { scripts } = JSON.parse(
      readFileSync(join(REPO, 'package.json'), 'utf8'),
    ) as { scripts: Record<string, string> }
    const build = scripts['build:e2e']
    const [, pages] = new RegExp(`${PAGE_LANGUAGES_ENV}=(\\S+)`, 'u').exec(
      build,
    ) ?? [undefined, '']

    expect(pagesOnSwitch(pages)).toContain('ear-quiz')
    expect(build).toContain(`assert-page-languages.mjs dist --switch ${pages}`)
  })
})

describe('the files a page’s words come in', () => {
  const CATALOGS = {
    'src/shared.messages.es.ts': '',
    'src/shared.messages.de.ts': '',
    'src/quiz.messages.es.ts': '',
    'src/quiz.messages.de.ts': '',
    'src/mirror.messages.es.ts': '',
    'src/app.messages.es.ts': '',
  }
  const DRAWN: Drawn = new Map([
    ['app', ['src/app.messages.ts', 'src/shared.messages.ts']],
    ['mirror', ['src/mirror.messages.ts', 'src/shared.messages.ts']],
    ['ear-quiz', ['src/quiz.messages.ts', 'src/shared.messages.ts']],
  ])

  it('are one with what small pages share, and one of the page’s own', () => {
    const root = repositoryOf(CATALOGS)

    const { holds, loads } = cutWords(
      root,
      { app: ['es'], mirror: ['es'], 'ear-quiz': ['es'] },
      DRAWN,
    )

    expect(Object.fromEntries(holds)).toEqual({
      'es/app': ['src/app.messages.es.ts'],
      'es/base': ['src/shared.messages.es.ts'],
      'es/mirror': ['src/mirror.messages.es.ts'],
      'es/ear-quiz': ['src/quiz.messages.es.ts'],
    })
    expect(Object.fromEntries(loads)).toEqual({
      'app.es': ['es/app', 'es/base'],
      'mirror.es': ['es/base', 'es/mirror'],
      'ear-quiz.es': ['es/base', 'es/ear-quiz'],
    })
  })

  it('are cut for each language by the pages that offer it', () => {
    const root = repositoryOf(CATALOGS)

    const { loads } = cutWords(
      root,
      { mirror: ['es'], 'ear-quiz': ['es', 'de'] },
      DRAWN,
    )

    // One small page alone has all of its German in one file.
    expect(loads.get('ear-quiz.de')).toEqual(['de/ear-quiz'])
    expect(loads.get('ear-quiz.es')).toEqual(['es/base', 'es/ear-quiz'])
    expect(loads.has('mirror.de')).toBe(false)
  })
})

describe('the surfaces a page can draw', () => {
  it('are those its first file imports, now or later, and no type', async () => {
    const root = repositoryOf(QUIZ)
    const entry = 'src/features/ear-quiz/main.tsx'

    expect((await surfacesOf(root, [entry])).get(entry)).toEqual([
      'src/components/foot.messages.ts',
      'src/features/ear-quiz/late.messages.ts',
      'src/features/ear-quiz/start.messages.ts',
    ])
  })
})
