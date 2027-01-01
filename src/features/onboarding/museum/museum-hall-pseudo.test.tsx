// ============================================================
// The hall First Light opens on, in the pseudo-language
// ============================================================
//
// Every state of museum-hall.fixture.tsx, opened in English and turned with
// it up: each line of it comes through the language layer, but the places
// behind the arches and the wordmark, which are names. The walk is held to
// every message of museum-hall.messages.ts.

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./museum-hall.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:museum-hall',
    'MUSEUM_HALL',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { allLessonsDone, chosen, clearAway, hall, ROOMS_OF_THE_HALL, VENUES, } from './museum-hall.fixture'

const GIVEN = [...VENUES, 'MercuryPitch']

afterEach(() => {
  clearAway()
  setAppLocale('en')
})

describe("First Light's hall, in the pseudo-language", () => {
  it.each([
    ['new', false],
    ['back', true],
  ])('turns it all for somebody who is %s', (_, back) => {
    expect(leftBehind(hall(back), GIVEN)).toEqual(NOTHING)
  })

  it.each(ROOMS_OF_THE_HALL)('turns the card of the room %s', (room) => {
    expect(leftBehind(chosen(room), GIVEN)).toEqual(NOTHING)
  })

  it('turns the card of the lessons once every one is done', () => {
    allLessonsDone()
    expect(leftBehind(chosen('lessons'), GIVEN)).toEqual(NOTHING)
  })

  it('has no message that none of these shows', () => {
    forgetAsked()
    for (const back of [false, true]) {
      hall(back)
      clearAway()
    }
    for (const room of ROOMS_OF_THE_HALL) {
      chosen(room)
      clearAway()
    }
    allLessonsDone()
    chosen('lessons')
    expect(neverAsked('i18n:museum-hall')).toEqual([])
  })
})
