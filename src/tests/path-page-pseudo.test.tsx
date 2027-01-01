// ============================================================
// The Path page, the cards of its weeks, and the way in, in the
// pseudo-language
// ============================================================
//
// Every screen of path-page.fixture.tsx, opened in English and turned with it
// up: each line of it comes through the language layer, but the titles other
// people gave. The notice is raised in the pseudo-language, for it is said in
// the language of its moment. The walk is held to every message of the
// modules it opens.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock('@/lib/defaults', async (original) => ({
  ...(await original<object>()),
  IS_DEV: false,
}))
vi.mock('@/features/path/ascent-card.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:ascent-card',
    'ASCENT_CARD',
    original,
  ),
)
vi.mock('@/features/path/path-orb.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:path-orb',
    'PATH_ORB',
    original,
  ),
)
vi.mock('@/features/path/path-page.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:path-page',
    'PATH_PAGE',
    original,
  ),
)
vi.mock('@/features/path/path-week-guide.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:path-week-guide',
    'PATH_WEEK_GUIDE',
    original,
  ),
)
vi.mock('@/features/path/path-weeks.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:path-weeks',
    'PATH_WEEKS',
    original,
  ),
)

import { ASCENT_WEEKS } from '@/features/path/path-content'
import { ZEN_EXERCISES } from '@/features/zen/exercise-catalog'
import { setAppLocale } from '@/lib/i18n/locale'
import { loadMarkWords } from '@/lib/mark-words'
import { turned } from './helpers/language-turned'
import { forgetAsked, neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'
import type { Screen } from './path-page.fixture'
import { clearAway, NAMES, NOTICES, raised, SCREENS } from './path-page.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]
const EVERY_NOTICE = Object.keys(NOTICES) as (keyof typeof NOTICES)[]

/** The videos of a week, by their own titles, and who made them. */
const VIDEOS = ASCENT_WEEKS.flatMap((week) =>
  week.resources.flatMap(({ title, author }) => [title, author]),
)

/** The patterns to sing, by the titles the Zen stage has for them. */
const PATTERNS = ZEN_EXERCISES.map(({ title }) => title)

/** The published lesson's id, which is all its chip has while it is not read. */
const UNREAD = ZEN_EXERCISES[0]!.id

/** What these screens draw as it was given, a longer name before one that it
 *  begins with. */
const GIVEN = [NAMES.lesson, UNREAD, ...VIDEOS, ...PATTERNS].sort(
  (a, b) => b.length - a.length,
)

beforeAll(async () => {
  await loadMarkWords()
})
beforeEach(() => {
  setAppLocale('en')
})
afterEach(clearAway)

describe('the Path page, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name](), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(EVERY_NOTICE)('turns the notice that %s', async (name) => {
    const press = await NOTICES[name]()
    setAppLocale('en-XA')
    press()
    expect(raised()).toHaveLength(1)
    expect(raised().filter((line) => holdsPlain(line))).toEqual([])
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      await SCREENS[name]()
      await clearAway()
    }
    for (const name of EVERY_NOTICE) {
      ;(await NOTICES[name]())()
      await clearAway()
    }
    const left = [
      'i18n:ascent-card',
      'i18n:path-orb',
      'i18n:path-page',
      'i18n:path-week-guide',
      'i18n:path-weeks',
    ].flatMap((id) => neverAsked(id).map((key) => `${id} ${key}`))
    expect(left).toEqual([])
  })
})
