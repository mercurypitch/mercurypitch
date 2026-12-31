// ============================================================
// The Voice Mirror's painted cards, read as the lines on them
// ============================================================
//
// The card is a picture: its words are drawn on a canvas, and nothing on the
// page says them again. Each of these paints one card, with the readings
// that bring out what it can say, and gives the lines it wrote, in order.
// The English pins and the walk in the pseudo-language paint the same cards.
//
// A test that uses this opens each card on a page of its own
// (mirror-page.fixture.ts), whose canvases keep their words.

import { vi } from 'vitest'
import type { RangeResult } from '@/lib/mirror/metrics'
import type { CardFormat, CardInput } from './card-renderer'
import { renderCard, renderTwinFaceCard } from './card-renderer'
import { painted } from './mirror-page.fixture'
import { shareVoiceprintRecord } from './voiceprint-share'

/** The lines `paint` wrote. */
function linesOf(paint: () => HTMLCanvasElement): string[] {
  painted.length = 0
  paint()
  return [...painted]
}

export const RANGE: RangeResult = {
  lowMidi: 48,
  highMidi: 74,
  lowNote: 'C3',
  highNote: 'D5',
  semitones: 26,
  qualifyingMidis: [],
  voiceHint: 'Tenor',
}

const NOTHING = { range: null, accuracy: null, steadiness: null }
const WHOLE: CardInput['result'] = {
  range: RANGE,
  accuracy: { score: 87, takes: [], scoopMedianMs: null },
  steadiness: {
    referenceCents: 6000,
    referenceNote: 'C4',
    driftCentsPerSec: 0,
    wobbleSdCents: 9,
    vibrato: null,
    score: 92,
    voicedSeconds: 5,
  },
}

const portrait = (): HTMLCanvasElement => document.createElement('canvas')

const run = (format: CardFormat, over: Partial<CardInput> = {}) =>
  linesOf(() => renderCard({ result: WHOLE, glides: [], ...over }, format))

/** The twin's face, with its words under it or the run's own. */
export const twin = (
  over: Partial<Parameters<typeof renderTwinFaceCard>[0]> = {},
): string[] =>
  linesOf(() =>
    renderTwinFaceCard({
      legend: 'Freddie Mercury',
      epithet: 'Champion of the mic stand',
      voiceType: 'Tenor',
      legendImage: portrait(),
      result: WHOLE,
      ...over,
    }),
  )

export const CARDS = {
  'a run, square': () => run('square'),
  'a run, tall': () => run('story'),
  'a run that says what changed': () =>
    run('square', { deltaLine: 'Since 5 Oct: accuracy 60 to 87' }),
  'a run, the twin met': () =>
    run('square', { legend: 'Freddie Mercury', legendImage: portrait() }),
  'a melody, with no range': () =>
    run('story', {
      title: 'Orion Rising · 87',
      result: { ...NOTHING, accuracy: WHOLE.accuracy },
    }),
  'a hold, with no range': () =>
    run('square', { result: { ...NOTHING, steadiness: WHOLE.steadiness } }),
  'a run with nothing read': () => run('square', { result: NOTHING }),
  'the twin': () => twin(),
  'the twin, of no voice type': () => twin({ voiceType: null }),
  'the twin, with the run on it': () => twin({ showData: true }),
} as const satisfies Record<string, () => string[]>

export type Card = keyof typeof CARDS

/** A portrait that is there as soon as it is asked for. */
class ReadyImage {
  onload: (() => void) | null = null
  set src(_: string) {
    queueMicrotask(() => this.onload?.())
  }
}

/** Shares a voiceprint of the account's: its card is painted again from the
 *  numbers that were kept. */
export async function sendKeptVoiceprint(): Promise<void> {
  vi.stubGlobal('Image', ReadyImage)
  await shareVoiceprintRecord(
    {
      id: 'kept',
      takenAt: '2026-10-05T12:00:00.000Z',
      twin: 'Cher',
      source: 'mirror',
      summary: {
        lowMidi: 48,
        highMidi: 74,
        semitones: 26,
        accuracy: 87,
        steadiness: 92,
      },
    },
    'stats',
  )
}
