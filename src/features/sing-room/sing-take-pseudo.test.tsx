// ============================================================
// The take card and the takes list in the pseudo-language
// ============================================================
//
// Every word the card after a take and the list of kept takes write comes
// through the language layer (sing-take.messages.ts), so in the
// pseudo-language none of it is plain English: the heading, the caption,
// the labels, the count, the range, the line that sums a take up, the line
// against the last kept take, the buttons, where Keep stores a take, the
// list's rows, their spoken lines and their Remove buttons, and the empty
// list. What is left is named where it is asserted: a take's duration and
// how far off it held ("42 sec", "7 cents"), each a number with its unit: a
// duration's is the one `Intl` writes, and the pseudo-language has English's,
// while the cents are written in code. The date, the clock times and the
// room's name sit inside their messages, formatted in code too.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import type { SingTake } from '@/stores/sing-takes-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { SingTakeSheet } from './SingTakeSheet'
import { SingTakesSheet } from './SingTakesSheet'
import type { TakeSummary } from './take-summary'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** A take's duration and how far off it held, each with its unit. */
const NUMBERS = ['42 sec', '7 cents']

const SUMMARY: TakeSummary = {
  durationMs: 42_000,
  voicedMs: 30_000,
  takeNumber: 2,
  range: { lowMidi: 50, highMidi: 69, lowLabel: 'D3', highLabel: 'A4' },
  heldWithinCents: 7,
}

function take(overrides: Partial<SingTake> = {}): SingTake {
  return {
    id: 'take-1',
    startedAt: new Date(2026, 8, 2, 9, 38).getTime(),
    endedAt: new Date(2026, 8, 2, 9, 41).getTime(),
    durationMs: 182_000,
    takeNumber: 1,
    lowNote: 'D3',
    highNote: 'A4',
    heldWithinCents: 12,
    ...overrides,
  }
}

function card(summary: TakeSummary, previous: SingTake | null): HTMLElement {
  render(() => (
    <SingTakeSheet
      isOpen
      summary={summary}
      previous={previous}
      startedAt={new Date(2026, 8, 2, 9, 38).getTime()}
      endedAt={new Date(2026, 8, 2, 9, 41).getTime()}
      roomLabel="Retro Analog Studio"
      onKeep={vi.fn()}
      onDismiss={vi.fn()}
      onDiscard={vi.fn()}
    />
  ))
  return screen.getByTestId('sing-take-sheet')
}

function list(takes: SingTake[]): HTMLElement {
  render(() => (
    <SingTakesSheet
      isOpen
      close={vi.fn()}
      takes={() => takes}
      onRemove={vi.fn()}
    />
  ))
  return screen.getByTestId('sing-takes-sheet')
}

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  setAppLocale('en')
})

describe('the card after a take in the pseudo-language', () => {
  it("says a take with a range, and the last kept one, in the layer's words", () => {
    const sheet = card(SUMMARY, take())

    expect(sheet.querySelector('h2')?.textContent).toMatch(PSEUDO)
    expect(screen.getByTestId('sing-stat-takes').textContent).toMatch(PSEUDO)
    expect(screen.getByTestId('sing-stat-range').textContent).toMatch(PSEUDO)
    expect(screen.getByTestId('sing-take-sentence').textContent).toMatch(PSEUDO)
    expect(screen.getByTestId('sing-take-history').textContent).toMatch(PSEUDO)
    expect(screen.getByTestId('sing-take-keep').textContent).toMatch(PSEUDO)
    expect(plainEnglish(document.body)).toEqual(NUMBERS)
  })

  it("says a take that held no range, against one that held none, in the layer's words", () => {
    card({ ...SUMMARY, range: null }, take({ lowNote: null, highNote: null }))

    expect(screen.getByTestId('sing-stat-range').textContent).toBe('--')
    expect(screen.getByTestId('sing-take-sentence').textContent).toMatch(PSEUDO)
    expect(screen.getByTestId('sing-take-history').textContent).toMatch(PSEUDO)
    expect(plainEnglish(document.body)).toEqual(NUMBERS)
  })
})

describe('the takes list in the pseudo-language', () => {
  it("says each row, its spoken line and its Remove in the layer's words", () => {
    const sheet = list([
      take(),
      take({ id: 'take-2', lowNote: null, highNote: null }),
      take({ id: 'take-3', endedAt: Number.NaN }),
    ])

    expect(sheet.querySelector('h2')?.textContent).toMatch(PSEUDO)
    expect(screen.getAllByTestId('sing-takes-row')).toHaveLength(3)
    for (const remove of screen.getAllByTestId('sing-takes-remove')) {
      expect(remove.getAttribute('aria-label')).toMatch(PSEUDO)
    }
    expect(plainEnglish(document.body)).toEqual([])
  })

  it("says the empty list in the layer's words", () => {
    list([])

    expect(screen.getByTestId('sing-takes-empty').textContent).toMatch(PSEUDO)
    expect(plainEnglish(document.body)).toEqual([])
  })
})
