// ============================================================
// The web's way in to the exercise rooms, in the pseudo-language
// ============================================================
//
// Every screen of web-rooms.fixture.tsx, opened in English and turned with it
// up: each line of it comes through the language layer, the rooms' names and
// lines among them, which the phone's app has too.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./web-room-screens', async () => {
  const { createResource } = await import('solid-js')
  const Never = () => {
    const [never] = createResource(
      async () => await new Promise<string>(() => undefined),
    )
    return <>{never()}</>
  }
  return { WEB_ROOM_SCREENS: new Proxy({}, { get: () => Never }) }
})
vi.mock('./web-room.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:web-room',
    'WEB_ROOM',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Screen } from './web-rooms.fixture'
import { clearAway, SCREENS } from './web-rooms.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe("the web's way in to the rooms, in the pseudo-language", () => {
  it.each(EVERY)('turns %s', (name) => {
    const [before, after, plain] = turned(SCREENS[name]())
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it('has no message that none of these shows', () => {
    forgetAsked()
    for (const name of EVERY) {
      clearAway()
      SCREENS[name]()
    }
    expect(neverAsked('i18n:web-room')).toEqual([])
  })
})
