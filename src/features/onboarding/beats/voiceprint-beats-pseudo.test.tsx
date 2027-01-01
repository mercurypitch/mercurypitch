// ============================================================
// First Light's beats around the voiceprint, in the pseudo-language
// ============================================================
//
// Every state of voiceprint-beats.fixture.tsx, opened in English and turned
// with it up: each line of it comes through the language layer, but the
// singers' names and the days, which the pseudo-language writes as English
// does. The walk is held to every message of voiceprint-beats.messages.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./voiceprint-beats.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:voiceprint-beats',
    'VOICEPRINT_BEATS',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { State } from './voiceprint-beats.fixture'
import { begin, clearAway, STATES } from './voiceprint-beats.fixture'

const EVERY = Object.keys(STATES) as State[]

const SINGERS = ['David Bowie', 'Frank Sinatra']
/** The flow words the newest day for the Fork and hands it over in English
 *  here; the others these beats write themselves. */
const DAYS = [
  'Oct 10, 2026',
  'Sep 1, 2026',
  'Aug 2, 2026',
  '14 January',
  '1 January',
]
const GIVEN = [...SINGERS, ...DAYS]

beforeEach(begin)
afterEach(() => {
  clearAway()
  setAppLocale('en')
})

describe("First Light's beats around the voiceprint, in the pseudo-language", () => {
  it.each(EVERY)('turn %s', async (name) => {
    expect(leftBehind(await STATES[name](), GIVEN)).toEqual(NOTHING)
  })

  // The pseudo-language writes a day as English does, so these are asked in
  // Spanish. A browser's own language never comes into them.
  it('write a day as the language of the page does', async () => {
    const takes = await STATES['three takes, drawn']()
    setAppLocale('es')
    expect(takes.textContent).toContain('10 oct 2026')

    setAppLocale('en')
    clearAway()
    begin()
    const gift = await STATES['to keep: a twin, with the gift until a day']()
    setAppLocale('es')
    expect(gift.textContent).toContain('1 de enero')
  })

  it('have no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      await STATES[name]()
      clearAway()
      begin()
    }
    expect(neverAsked('i18n:voiceprint-beats')).toEqual([])
  })
})
