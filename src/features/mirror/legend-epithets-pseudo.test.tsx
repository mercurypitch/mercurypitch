// ============================================================
// The legends' epithets in the pseudo-language
// ============================================================
//
// Each line under a famous singer's name, the one a singer without a line
// of their own gets, and what a screen reader says of the portrait: all of
// them messages (legend-epithets.messages.ts), read again as the language
// changes, though the table they stand in is made once.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./legend-epithets.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { LEGEND_EPITHETS } = await importOriginal<{
    LEGEND_EPITHETS: object
  }>()
  return {
    LEGEND_EPITHETS: noteAsked('i18n:legend-epithets', LEGEND_EPITHETS),
  }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { legendArt, LegendCaricature, LEGENDS } from './LegendCaricature'

afterEach(cleanup)

const SINGERS = [...Object.keys(LEGENDS), 'Grace Hopper']

describe("the legends' epithets in the pseudo-language", () => {
  it('leaves nothing in plain English, and reads every line', () => {
    const { container } = render(() =>
      SINGERS.map((name) => (
        <>
          <LegendCaricature legend={name} />
          <p>{legendArt(name).epithet}</p>
        </>
      )),
    )
    const plain = (): string[] => plainEnglish(container, { names: SINGERS })
    expect(plain()).toHaveLength(2 * SINGERS.length)
    setAppLocale('en-XA')
    expect(plain()).toEqual([])
    expect(neverAsked('i18n:legend-epithets')).toEqual([])
  })
})
