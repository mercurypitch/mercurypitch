// ============================================================
// First Light's voiceprint run, in the pseudo-language
// ============================================================
//
// Every screen of voiceprint-run.fixture.tsx, opened in English and turned
// with it up: each line of it comes through the language layer, the run being
// under way all the same. The walk is held to every message of
// voiceprint-run.messages.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./voiceprint-run.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:voiceprint-run',
    'VOICEPRINT_RUN',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Screen } from './voiceprint-run.fixture'
import { begin, clearAway, SCREENS } from './voiceprint-run.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

beforeEach(begin)
afterEach(() => {
  clearAway()
  setAppLocale('en')
})

describe("First Light's voiceprint run, in the pseudo-language", () => {
  it.each(EVERY)('turns %s', async (name) => {
    expect(leftBehind(await SCREENS[name](), [])).toEqual(NOTHING)
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      await SCREENS[name]()
      clearAway()
      begin()
    }
    expect(neverAsked('i18n:voiceprint-run')).toEqual([])
  })
})
