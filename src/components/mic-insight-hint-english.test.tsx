// ============================================================
// The microphone's hint over the notes, in English
// ============================================================
//
// The pill says what its page hands it (mic-feedback.messages.ts) and has one
// word of its own, the way to be rid of the hint that stays.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import { MicInsightHint } from './MicInsightHint'

afterEach(cleanup)

describe("the microphone's hint, in English", () => {
  it('can be put away for good while the microphone is off', () => {
    const { container } = render(() => (
      <MicInsightHint message={() => 'The hint'} insight={() => 'mic-off'} />
    ))
    expect(saidIn(container)).toEqual(['The hint', "Don't show again"])
  })

  it('says any other hint alone', () => {
    const { container } = render(() => (
      <MicInsightHint message={() => 'The hint'} insight={() => 'no-input'} />
    ))
    expect(saidIn(container)).toEqual(['The hint'])
  })
})
