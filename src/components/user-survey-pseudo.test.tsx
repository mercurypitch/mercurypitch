// ============================================================
// The feedback survey, in the pseudo-language
// ============================================================
//
// Every state of user-survey.fixture.tsx, opened in English and turned with it
// up: each line of it comes through the language layer. The notices are raised
// in the pseudo-language, for each is said in the language of its moment. The
// walk is held to every message of user-survey.messages.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./user-survey.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:user-survey',
    'USER_SURVEY',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { Sending, Survey } from './user-survey.fixture'
import { begin, clearAway, SENDINGS, SURVEYS } from './user-survey.fixture'

const EVERY = Object.keys(SURVEYS) as Survey[]
const EVERY_SENDING = Object.keys(SENDINGS) as Sending[]

beforeEach(begin)
afterEach(() => {
  clearAway()
  setAppLocale('en')
})

describe('the feedback survey, in the pseudo-language', () => {
  it.each(EVERY)('turns it %s', async (name) => {
    expect(leftBehind(await SURVEYS[name](), [])).toEqual(NOTHING)
  })

  it.each(EVERY_SENDING)(
    'turns the notice when the answer was %s',
    async (name) => {
      setAppLocale('en-XA')
      const notice = await SENDINGS[name]()
      expect(holdsPlain(notice)).toBe(false)
    },
  )

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      await SURVEYS[name]()
      clearAway()
      begin()
    }
    for (const name of EVERY_SENDING) {
      await SENDINGS[name]()
      clearAway()
      begin()
    }
    expect(neverAsked('i18n:user-survey')).toEqual([])
  })
})
