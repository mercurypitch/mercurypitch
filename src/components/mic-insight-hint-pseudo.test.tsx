// ============================================================
// The microphone's hint over the notes, in the pseudo-language
// ============================================================
//
// What the pill says is its page's (mic-feedback.messages.ts) and is given
// here; the one word of its own turns with the language.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { MicInsightHint } from './MicInsightHint'

afterEach(() => {
  cleanup()
  setAppLocale('en')
})

describe("the microphone's hint, in the pseudo-language", () => {
  it('turns the way to put it away', () => {
    const { container } = render(() => (
      <MicInsightHint message={() => 'The hint'} insight={() => 'mic-off'} />
    ))
    expect(turned(container, ['The hint'])).toEqual([2, 2, []])
  })
})
