// ============================================================
// The website's Home, in the pseudo-language
// ============================================================
//
// Every screen of home-page.fixture.tsx, opened in English and turned with it
// up: each line of it comes through the language layer, but the names and
// what other parts of the website say on these cards. The notices are raised
// in the pseudo-language, for each is said in the language of its moment.
// The walk is held to every message of the modules it opens.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock('@/features/challenges/legend-hero.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:legend-hero',
    'LEGEND_HERO',
    original,
  ),
)
vi.mock('@/features/check-up/home-check-up.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:home-check-up',
    'HOME_CHECK_UP',
    original,
  ),
)
vi.mock('@/features/home/destination-gallery.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:destination-gallery',
    'DESTINATION_GALLERY',
    original,
  ),
)
vi.mock('@/features/home/glassworks-card.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:glassworks-card',
    'GLASSWORKS_CARD',
    original,
  ),
)
vi.mock(
  '@/features/onboarding/museum/home-museum-card.messages',
  async (original) =>
    (await import('./helpers/messages-asked')).noted(
      'i18n:home-museum-card',
      'HOME_MUSEUM_CARD',
      original,
    ),
)
vi.mock(
  '@/features/onboarding/museum/museum-rooms.messages',
  async (original) =>
    (await import('./helpers/messages-asked')).noted(
      'i18n:museum-rooms',
      'MUSEUM_ROOMS',
      original,
    ),
)
vi.mock('@/features/plan/home-plan-card.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:home-plan-card',
    'HOME_PLAN_CARD',
    original,
  ),
)
vi.mock('@/lib/current-lesson.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:current-lesson',
    'CURRENT_LESSON',
    original,
  ),
)
vi.mock('@/pages/home-page.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:home-page',
    'HOME_PAGE',
    original,
  ),
)

import { DIFFICULTIES, FEAT_TYPES, } from '@/features/challenges/challenge-taxonomy'
import { setAppLocale } from '@/lib/i18n/locale'
import { loadMarkWords } from '@/lib/mark-words'
import { turned } from './helpers/language-turned'
import { forgetAsked, neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'
import type { Screen } from './home-page.fixture'
import { clearAway, NAMES, NOTICES, raised, SCREENS, tagsOf, } from './home-page.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]
const EVERY_NOTICE = Object.keys(NOTICES) as (keyof typeof NOTICES)[]

/** A singer, the places behind the arches of the Room Hall, the days, which
 *  the pseudo-language writes as English does, and two signs of a reading. */
const NAMED = [
  NAMES.first,
  'Chronometer Workshop',
  'Afterglow Studio',
  'Tracking Room',
  'Mercury Theater',
  'Vocal Sanctuary',
  'Rehearsal Hall',
  'Wednesday, October 14',
  '6 October',
  '19 September',
  '9 September 2025',
  'Hz',
  'H2',
]

/** What a drill is called in a session, and how much of it is sung: the
 *  words of the exercises. */
const DRILLS = ['Long Note', 'Full']

const GIVEN = [...NAMED, ...DRILLS]

/** A stop of the plan, and the way back to its questions: the plan's words. */
const STOPS = [
  'Start here',
  'Sing',
  'One take, then see it in Progress',
  'Learn',
  'Hear Yourself',
  'Keep a take for your teacher',
  'Play',
  'Karaoke Night',
  'Rehearse it, scored',
  'Change my answers',
]
const OF_OTHERS: Partial<Record<Screen, string[]>> = {
  // The words of the exercises.
  'the question before a tick by hand': [
    'Mark it done without singing?',
    'Long Note records its own score when you finish it, and that score feeds your streak, your calendar and your badges. Ticking it by hand marks the segment complete but records no practice. Do that only if you sang it away from the app, or it failed to save.',
  ],
  'the plan': STOPS,
  'the plan with a stop done': STOPS,
  'the plan to ask for': ["Four quick questions, then I'll make you a plan."],
}

beforeAll(async () => {
  await loadMarkWords()
})
beforeEach(() => {
  setAppLocale('en')
})
afterEach(async () => {
  await clearAway()
})

describe('the website’s Home, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name](), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual(OF_OTHERS[name] ?? [])
  })

  it('turns every feat and level of a Legend', async () => {
    for (const feat of FEAT_TYPES) {
      const level = DIFFICULTIES[FEAT_TYPES.indexOf(feat) % DIFFICULTIES.length]
      expect([feat, turned(await tagsOf(feat, level))]).toEqual([
        feat,
        [2, 2, []],
      ])
      setAppLocale('en')
      await clearAway()
    }
  })

  // The pseudo-language writes a day as English does, so these two are asked
  // in Spanish. A browser's own language never comes into them.
  it('writes a day as the language of the page does', async () => {
    const head = await SCREENS['the head of the page in the morning']()
    setAppLocale('es')
    expect(head.textContent).toContain('miércoles, 14 de octubre')

    setAppLocale('en')
    await clearAway()
    const checkUp = await SCREENS['the Check-up a week later']()
    setAppLocale('es')
    expect(checkUp.textContent).toContain('6 de octubre')
  })

  it.each(EVERY_NOTICE)('turns the notice that %s', async (name) => {
    const press = await NOTICES[name]()
    setAppLocale('en-XA')
    press()
    await vi.waitFor(() => expect(raised()).toHaveLength(1))
    expect(raised().filter((line) => holdsPlain(line))).toEqual([])
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      await SCREENS[name]()
      await clearAway()
    }
    for (const feat of FEAT_TYPES) {
      for (const level of DIFFICULTIES) {
        await tagsOf(feat, level)
        await clearAway()
      }
    }
    for (const name of EVERY_NOTICE) {
      ;(await NOTICES[name]())()
      await vi.waitFor(() => expect(raised()).toHaveLength(1))
      await clearAway()
    }
    const left = [
      'i18n:current-lesson',
      'i18n:destination-gallery',
      'i18n:glassworks-card',
      'i18n:home-check-up',
      'i18n:home-museum-card',
      'i18n:home-page',
      'i18n:home-plan-card',
      'i18n:legend-hero',
      'i18n:museum-rooms',
    ].flatMap((id) => neverAsked(id).map((key) => `${id} ${key}`))
    expect(left).toEqual([])
  })
})
