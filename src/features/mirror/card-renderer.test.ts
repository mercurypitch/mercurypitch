// ============================================================
// The returning visitor's change line: plain words, no arrow
// ============================================================
//
// It read "▲ +2 semitones · accuracy +1 · steadiness -11 since 7 Jul": an up
// arrow for a wider span reads as a reward for range (REQ-GVC-072), and every
// change, however small, got a direction (REQ-GVC-065, REQ-GVC-066). No
// validated noise figure exists for these readings, so only an unchanged
// reading is "similar"; any other change is its two readings, earlier then
// today, and no word says which way is better.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatDate } from '@/lib/i18n/format'
import type { MirrorResult, MirrorSummary } from '@/lib/mirror/metrics'
import { formatDeltaLine, renderCard, renderTwinFaceCard, } from './card-renderer'

const SINCE = new Date('2026-05-12T12:00:00Z')
// The page's language on a device in any other, and an English device's own
// order of the two ("May 12"), so the test asks for the same.
const DAY = formatDate(SINCE, { day: 'numeric', month: 'short' })

function run(
  semitones: number | null,
  accuracy: number | null,
  steadiness: number | null,
): MirrorSummary {
  return {
    lowMidi: semitones === null ? null : 48,
    highMidi: semitones === null ? null : 48 + semitones,
    semitones,
    accuracy,
    steadiness,
  }
}

describe('formatDeltaLine', () => {
  it('says "Similar today" when no reading changed', () => {
    expect(formatDeltaLine(run(14, 71, 71), run(14, 71, 71), SINCE)).toBe(
      `Similar today to your run on ${DAY}`,
    )
  })

  it('gives a wider span as its two readings, with no arrow and no sign', () => {
    expect(formatDeltaLine(run(14, 71, 71), run(16, 71, 71), SINCE)).toBe(
      `Since ${DAY}: span 14 to 16 semitones · accuracy similar · steadiness similar`,
    )
  })

  it('gives a narrower span in the same words', () => {
    expect(formatDeltaLine(run(16, 71, 71), run(14, 71, 71), SINCE)).toBe(
      `Since ${DAY}: span 16 to 14 semitones · accuracy similar · steadiness similar`,
    )
  })

  it('gives accuracy and steadiness the same way', () => {
    expect(formatDeltaLine(run(14, 71, 71), run(14, 72, 60), SINCE)).toBe(
      `Since ${DAY}: span similar · accuracy 71 to 72 · steadiness 71 to 60`,
    )
  })

  it('leaves out a reading either run lacks', () => {
    expect(formatDeltaLine(run(14, null, 71), run(15, 80, 71), SINCE)).toBe(
      `Since ${DAY}: span 14 to 15 semitones · steadiness similar`,
    )
    expect(formatDeltaLine(run(null, null, null), run(15, 80, 71), SINCE)).toBe(
      '',
    )
  })

  it('never gives a change an arrow, a sign or a direction', () => {
    const lines: string[] = []
    for (let earlier = 0; earlier <= 30; earlier += 3) {
      for (let today = 0; today <= 30; today += 2) {
        lines.push(
          formatDeltaLine(
            run(earlier, earlier * 3, 100 - earlier),
            run(today, today * 3, 100 - today),
            SINCE,
          ),
        )
      }
    }

    expect(lines.filter((line) => line === '')).toEqual([])
    expect(
      lines.filter((line) =>
        /[▲▼↑↓+−-]|\b(?:up|down|wider|narrower|more|less|better|worse|improv\w*|grew|gain\w*|lost)\b/iu.test(
          line,
        ),
      ),
    ).toEqual([])
  })
})

// The range the card prints is built from the run's lowest and highest
// notes. jsdom draws nothing, so the context is a stand-in that keeps the
// words it is asked to write.
describe('the range a card prints', () => {
  const original = HTMLCanvasElement.prototype.getContext
  let written: string[] = []

  function recordText(): void {
    written = []
    const ctx = new Proxy({} as Record<string | symbol, unknown>, {
      get(target, prop) {
        if (prop in target) return target[prop]
        if (prop === 'fillText') {
          return (text: string) => {
            written.push(text)
          }
        }
        if (prop === 'measureText') return () => ({ width: 10 })
        if (typeof prop === 'symbol' || prop === 'then') return undefined
        // Gradients and patterns are asked for and then given colour stops.
        return () => ({ addColorStop: () => undefined })
      },
      set(target, prop, value) {
        target[prop] = value
        return true
      },
    })
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => ctx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext
  }

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = original
  })

  const result: MirrorResult = {
    range: {
      lowMidi: 48,
      highMidi: 69,
      lowNote: 'C3',
      highNote: 'A4',
      semitones: 21,
      qualifyingMidis: [48, 69],
      voiceHint: null,
    },
    accuracy: null,
    steadiness: null,
  }

  it('reads "C3 to A4" on the voiceprint card', () => {
    recordText()
    renderCard({ result, glides: [], showTrace: false }, 'square')
    expect(written).toContain('C3 to A4')
  })

  it('reads the same on the twin card with its numbers shown', () => {
    recordText()
    renderTwinFaceCard({
      legend: 'A Legend',
      epithet: 'the epithet',
      voiceType: null,
      legendImage: document.createElement('canvas'),
      showData: true,
      result,
    })
    expect(written).toContain('C3 to A4')
  })
})
