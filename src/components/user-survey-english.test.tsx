// ============================================================
// The feedback survey, in English
// ============================================================
//
// Every state of user-survey.fixture.tsx, word for word, and the notice that
// each way of sending leaves.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import type { Sending, Survey } from './user-survey.fixture'
import { begin, clearAway, SENDINGS, SURVEYS } from './user-survey.fixture'

beforeEach(begin)
afterEach(clearAway)

const QUESTIONS = [
  'I am a…',
  'Pick any',
  'Singer / Vocalist',
  'Guitarist',
  'Musician (multi-instrument)',
  'Producer / Songwriter',
  'Just exploring',
  'What were you trying to do the last time the app got in your way?',
  'hint: For example, load my own song',
]
const WAIT = 'tip: Just a moment, so this is not dismissed by accident'
const NOTHING_TO_SEND = ['tip: Answer a question first', 'Submit']

const BY_ITSELF = ['Two questions', 'Both optional. One answer is enough.']
const FROM_SETTINGS = [
  'name: Share feedback',
  'name: Close survey',
  'Share your feedback',
  'Tell us what would make Mercury Pitch better. No account needed.',
  ...QUESTIONS,
  'Close',
]

const SAID: Record<Survey, string[]> = {
  'by itself, its way out not open yet': [
    'name: Quick survey',
    'name: Close survey',
    WAIT,
    ...BY_ITSELF,
    ...QUESTIONS,
    WAIT,
    'Skip (3)',
    ...NOTHING_TO_SEND,
  ],
  'by itself, its way out open': [
    'name: Quick survey',
    'name: Close survey',
    ...BY_ITSELF,
    ...QUESTIONS,
    'Skip',
    ...NOTHING_TO_SEND,
  ],
  'from Settings': [...FROM_SETTINGS, ...NOTHING_TO_SEND],
  'answered, and not sent yet': [...FROM_SETTINGS, 'Submit'],
  'on its way': [...FROM_SETTINGS, 'Sending...'],
}

const NOTICE: Record<Sending, string> = {
  sent: 'Thank you for sharing!',
  failed: 'Could not send right now. Your answer is still here, so try again.',
  'failed, after the survey was closed':
    "Your answer didn't send, and the survey has closed. Send it again from Share feedback in Settings → Account.",
}

describe('the feedback survey, in English', () => {
  it.each(Object.keys(SURVEYS) as Survey[])('says it %s', async (name) => {
    expect(saidIn(await SURVEYS[name]())).toEqual(SAID[name])
  })

  it.each(Object.keys(SENDINGS) as Sending[])(
    'leaves a notice when the answer was %s',
    async (name) => {
      expect(await SENDINGS[name]()).toBe(NOTICE[name])
    },
  )
})
