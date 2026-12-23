// ============================================================
// The voice-rest timer in the pseudo-language
// ============================================================
//
// The pill opened in English while the voice works and while it rests, and
// the app turned to the pseudo-language with the pill up: its time is all
// that stays plain. Then the two notices, each drawn once, in the language
// of its moment. Every message is read.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/stores/voice-rest.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { VOICE_REST } = await importOriginal<{ VOICE_REST: object }>()
  return { VOICE_REST: noteAsked('i18n:voice-rest', VOICE_REST) }
})

import { withLocale } from '@/lib/i18n/testing'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { noticed, pass, pill, timer, timerOff } from './voice-rest.fixture'

afterEach(() => {
  cleanup()
  timerOff()
})

describe('the voice-rest timer, in the pseudo-language', () => {
  it('turns the pill while the voice works', () => {
    timer(20, 5)
    pass(65, 'singing')
    expect(turned(pill().element)).toEqual([5, 5, []])
  })

  it('turns the pill while it rests', () => {
    timer(5, 1)
    pass(5 * 60, 'singing')
    pass(20, 'resting')
    expect(turned(pill().element)).toEqual([5, 5, []])
  })

  it('turns the notice as each phase ends', () => {
    const said = withLocale('en-XA', () => {
      timer(5, 1)
      pass(5 * 60, 'singing')
      const due = noticed()
      pass(60, 'resting')
      return [...due, ...noticed()]
    }).map((line) => line.replace(/^\w+: /u, ''))
    expect(said).toHaveLength(2)
    expect(said.filter((line) => holdsPlain(line))).toEqual([])
  })

  it('has no message that none of these says', () => {
    expect(neverAsked('i18n:voice-rest')).toEqual([])
  })
})
