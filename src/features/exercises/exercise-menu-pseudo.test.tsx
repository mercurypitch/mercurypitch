// ============================================================
// The Exercises page and its menu, in the pseudo-language
// ============================================================
//
// Every screen of exercise-menu.fixture.tsx, opened in English and turned
// with it up: each line of it comes through the language layer. The walk is
// held to every message of the page and every drill's name, so one that no
// screen shows would be named here.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (original) => ({
  ...(await original<object>()),
  WEB_ROOMS: true,
}))
vi.mock('@/contexts/EngineContext', async (original) => ({
  ...(await original<object>()),
  useEngines: () => ({ audioEngine: {}, practiceEngine: {} }),
}))
vi.mock('./rooms/RoomsStrip', () => ({ default: () => null }))
vi.mock('./rooms/WebRoomHost', async () => {
  const { createResource } = await import('solid-js')
  return {
    default: () => {
      const [never] = createResource(
        async () => await new Promise<string>(() => undefined),
      )
      return <>{never()}</>
    },
  }
})
vi.mock('./exercise-menu.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:exercise-menu',
    'EXERCISE_MENU',
    original,
  ),
)
vi.mock('@/stores/exercise-titles.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:exercise-titles',
    'EXERCISE_TITLES',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Screen } from './exercise-menu.fixture'
import { clearAway, EVERY_ID, recent, SCREENS } from './exercise-menu.fixture'
import { exerciseTitle } from './ExerciseMenu'

const EVERY = Object.keys(SCREENS) as Screen[]

/** The row of one exercise in the list of the last runs. */
const ranOnce = (type: (typeof EVERY_ID)[number]): HTMLElement =>
  recent([{ type, score: 80, ago: 0 }])

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('the Exercises page, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name]())
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(EVERY_ID)('turns %s in the list of the last runs', (type) => {
    const [before, after, plain] = turned(ranOnce(type))
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it('names a drill in the language of the page to whoever asks', () => {
    const english = exerciseTitle('long-note')
    setAppLocale('en-XA')
    expect(exerciseTitle('long-note')).toMatch(/^⟦.+⟧$/u)
    setAppLocale('en')
    expect(exerciseTitle('long-note')).toBe(english)
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      clearAway()
      await SCREENS[name]()
    }
    for (const type of EVERY_ID) {
      clearAway()
      ranOnce(type)
    }
    expect(neverAsked('i18n:exercise-menu')).toEqual([])
    expect(neverAsked('i18n:exercise-titles')).toEqual([])
  })
})
