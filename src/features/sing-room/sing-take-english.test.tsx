// ============================================================
// The take card and the takes list in English, word for word
// ============================================================
//
// The words the end card and the list of kept takes build with values,
// rendered or called with sample values and held to their whole English:
// the card's caption, a count of one take and of more, a take that held no
// range, where Keep stores the take on an Android tablet, a row's numbers
// with and without a range, and the line a screen reader hears for a row,
// a broken timestamp's included. The numbers, the units and the dates are
// formatted in code as before; these hold the sentences around them.
// Written before the English moved into messages, and left as it was by
// the move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SingTake } from '@/stores/sing-takes-store'
import { SingTakeSheet } from './SingTakeSheet'
import { SingTakesSheet } from './SingTakesSheet'
import { singTakeRow } from './take-list'
import type { TakeSummary } from './take-summary'
import { formatCentsValue, formatRange, formatTakeCount, takeSentence, } from './take-summary'

afterEach(cleanup)

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const SUMMARY: TakeSummary = {
  durationMs: 42_000,
  voicedMs: 30_000,
  takeNumber: 1,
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

function card(
  summary: TakeSummary = SUMMARY,
  startedAt = new Date(2026, 8, 2, 9, 38),
): void {
  render(() => (
    <SingTakeSheet
      isOpen
      summary={summary}
      previous={null}
      startedAt={startedAt.getTime()}
      endedAt={new Date(2026, 8, 2, 9, 41).getTime()}
      roomLabel="Retro Analog Studio"
      onKeep={vi.fn()}
      onDismiss={vi.fn()}
      onDiscard={vi.fn()}
    />
  ))
}

describe('the end card', () => {
  it('names the room, the day and the two ends of the take', () => {
    card()
    const caption = screen
      .getByTestId('sing-take-sheet')
      .querySelector('h2 + p')?.textContent
    expect(caption).toBe(
      'Sing · Retro Analog Studio · 2 September 2026, 9:38 to 9:41',
    )
  })

  // Most takes are shorter than a minute: "9:41 to 9:41" says nothing.
  it('names one time for a take that ends in the minute it began', () => {
    card(SUMMARY, new Date(2026, 8, 2, 9, 41))
    const caption = screen
      .getByTestId('sing-take-sheet')
      .querySelector('h2 + p')?.textContent
    expect(caption).toBe('Sing · Retro Analog Studio · 2 September 2026, 9:41')
  })

  it('counts one take, and more than one', () => {
    expect(formatTakeCount(1)).toBe('1 take')
    expect(formatTakeCount(2)).toBe('2 takes')
    expect(formatTakeCount(0)).toBe('0 takes')
    expect(formatTakeCount(21)).toBe('21 takes')
    card()
    expect(screen.getByTestId('sing-stat-takes').textContent).toBe('1 take')
  })

  it('says the range, and two hyphens for a take that held none', () => {
    expect(formatRange(SUMMARY.range)).toBe('D3 to A4')
    expect(formatCentsValue(7)).toBe('7\u00a0cents')
    expect(formatCentsValue(1)).toBe('1\u00a0cents')
    card({ ...SUMMARY, range: null })
    expect(screen.getByTestId('sing-stat-range').textContent).toBe('--')
  })

  it('says the sentence for a first take in seconds', () => {
    expect(takeSentence(SUMMARY)).toBe(
      '42\u00a0sec · 1 take · D3 to A4 touched · held within 7\u00a0cents',
    )
    card()
    expect(screen.getByTestId('sing-take-sentence').textContent).toBe(
      '42\u00a0sec · 1 take · D3 to A4 touched · held within 7\u00a0cents',
    )
  })

  it('says Keep stores the take on this tablet, on an Android tablet', () => {
    const agent = vi
      .spyOn(navigator, 'userAgent', 'get')
      .mockReturnValue(ANDROID_TABLET)
    try {
      card()
      const footer = [...screen.getByTestId('sing-take-sheet').children].at(-1)
      expect(footer?.textContent).toBe('Keep stores it on this tablet.')
    } finally {
      agent.mockRestore()
    }
  })

  it('says Keep stores the take on this phone, as the footer whole', () => {
    card()
    const footer = [...screen.getByTestId('sing-take-sheet').children].at(-1)
    expect(footer?.textContent).toBe('Keep stores it on this phone.')
  })
})

describe('the takes list', () => {
  function list(takes: SingTake[]): void {
    render(() => (
      <SingTakesSheet
        isOpen
        close={vi.fn()}
        takes={() => takes}
        onRemove={vi.fn()}
      />
    ))
  }

  /** A row's two lines, as the eye reads them, and its spoken one. */
  function lines(): string[] {
    const row = screen.getByTestId('sing-takes-row')
    return [...row.querySelectorAll('span')].map((s) => s.textContent ?? '')
  }

  it('says a row with a range, seen and heard', () => {
    list([take()])
    expect(lines()).toEqual([
      '2 September 2026, 9:41, 3\u00a0min, D3 to A4 touched, held within 12\u00a0cents',
      '2 September 2026, 9:41',
      '3\u00a0min · D3 to A4 · held within 12\u00a0cents',
    ])
    expect(
      screen.getByTestId('sing-takes-remove').getAttribute('aria-label'),
    ).toBe('Remove the take from 2 September 2026, 9:41')
    expect(screen.getByTestId('sing-takes-remove').textContent).toBe('Remove')
  })

  it('says a row with no range: two hyphens seen, the clause left out heard', () => {
    list([take({ lowNote: null, highNote: null })])
    expect(lines()).toEqual([
      '2 September 2026, 9:41, 3\u00a0min, held within 12\u00a0cents',
      '2 September 2026, 9:41',
      '3\u00a0min · -- · held within 12\u00a0cents',
    ])
  })

  it('reads a broken timestamp as nothing, and the rest of the line as it was', () => {
    const row = singTakeRow(take({ endedAt: Number.NaN }))
    expect(row.announce).toBe(
      ', 3\u00a0min, D3 to A4 touched, held within 12\u00a0cents',
    )
    expect(
      singTakeRow(take({ endedAt: Number.NaN, lowNote: null })).announce,
    ).toBe(', 3\u00a0min, held within 12\u00a0cents')
  })

  it('says a row of seconds', () => {
    const row = singTakeRow(take({ durationMs: 42_000, heldWithinCents: 7 }))
    expect(row.announce).toBe(
      '2 September 2026, 9:41, 42\u00a0sec, D3 to A4 touched, held within 7\u00a0cents',
    )
  })
})
