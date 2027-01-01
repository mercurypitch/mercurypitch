// ============================================================
// First Light's Map, in the pseudo-language
// ============================================================
//
// Every state of map.fixture.tsx, opened in English and turned with it up:
// each line of it comes through the language layer, but the names, and the
// words of others that it says. The walk is held to every message of
// first-light-map.messages.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./first-light-map.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:first-light-map',
    'FIRST_LIGHT_MAP',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { MapState } from './map.fixture'
import { begin, clearAway, MAPS } from './map.fixture'

const EVERY = Object.keys(MAPS) as MapState[]

/** Names: a room of ours, and the two shops a phone app comes from. */
const NAMES = ['Voice Mirror', 'App Store', 'Google Play']
/** Words of others: the line about the gift that the flow hands over, the
 *  title of a lesson, and two exercises. */
const OF_OTHERS = [
  'Use all 5 by 14 January and your next credit pack comes with 10 extra credits.',
  'What is a note?',
  'Long Note',
  'Interval Trainer',
]
const GIVEN = [...NAMES, ...OF_OTHERS]

beforeEach(begin)
afterEach(() => {
  clearAway()
  setAppLocale('en')
})

describe("First Light's Map, in the pseudo-language", () => {
  it.each(EVERY)('turns %s', (name) => {
    expect(leftBehind(MAPS[name](), GIVEN)).toEqual(NOTHING)
  })

  it('has no message that none of these shows', () => {
    forgetAsked()
    for (const name of EVERY) {
      MAPS[name]()
      clearAway()
      begin()
    }
    expect(neverAsked('i18n:first-light-map')).toEqual([])
  })
})
