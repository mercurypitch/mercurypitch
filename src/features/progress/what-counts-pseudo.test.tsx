// ============================================================
// What counts where, in the pseudo-language
// ============================================================
//
// The guide opened in English and then turned to the pseudo-language: every
// word of it comes through the language layer (what-counts.messages.ts, with
// the kinds of run), so none is left in plain English. The Learn chapter
// says the same sentences, and keeps a heading and a word in brackets of its
// own in English until the web's Learn moves (what-counts-copy.ts).

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./what-counts.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { WHAT_COUNTS } = await importOriginal<{ WHAT_COUNTS: object }>()
  return { WHAT_COUNTS: noteAsked('i18n:what-counts', WHAT_COUNTS) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { outsideMessages, plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { whatCountsMarkdown } from './what-counts-copy'
import { WhatCountsGuide } from './WhatCountsGuide'

afterEach(cleanup)

describe('What counts where in the pseudo-language', () => {
  it('leaves nothing in plain English, and draws every message', () => {
    const { container } = render(() => <WhatCountsGuide />)
    // A title and a lede, three words a kind, two a section.
    const lines = 2 + 4 * 3 + 4 * 2
    expect(plainEnglish(container)).toHaveLength(lines)
    setAppLocale('en-XA')
    expect(plainEnglish(container)).toEqual([])
    expect(neverAsked('i18n:what-counts')).toEqual([])
  })

  it("leaves a heading and a word of the Learn chapter's own", () => {
    const chapter = withLocale('en-XA', whatCountsMarkdown)
    expect(
      chapter
        .split('\n')
        .map((line) => outsideMessages(line).replace(/\s+/gu, ' ').trim())
        .filter((line) => /[a-z]/iu.test(line)),
    ).toEqual([
      '## The four kinds of run',
      '- ** ** (not ranked):',
      '- ** ** (not ranked):',
      '- ** ** (ranked):',
      '- ** ** (ranked):',
    ])
  })
})
