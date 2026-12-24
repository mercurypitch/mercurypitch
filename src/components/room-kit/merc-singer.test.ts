// ============================================================
// Merc sings in a room: his face goes by the call as it was scheduled
// ============================================================

import { describe, expect, it } from 'vitest'
import type { MercVoice } from '@/lib/merc/sim'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'
import { createMercSinger, singing } from './merc-singer'
import { SILENT_VOICE } from './room-constants'
import type { RoundVoice } from './round-voice'

const NOTES: PhraseNote[] = [
  { midi: 57, at: 0, seconds: 0.5 },
  { midi: 59, at: 0.5, seconds: 0.5 },
]

/** A voice that starts `late` seconds after it is asked to. */
const voiceLate = (late: number): RoundVoice => ({
  sing: (_ctx, notes, startAt) => ({
    onsets: notes.map((note) => startAt + late + note.at),
    endAt: startAt + late + 1,
    stop: () => undefined,
  }),
})

/** His face through `voice`'s call: what it did, and how many ms in. */
function faceOver(voice: RoundVoice, notes = NOTES, after?: number) {
  const face: { ms: number; voice: MercVoice }[] = []
  let now = 0
  const waiting: { ms: number; fn: () => void }[] = []
  const singer = createMercSinger({
    voice,
    lead: 0.1,
    tail: 0.18,
    later: (ms, fn) => waiting.push({ ms, fn }),
    face: (sung) => face.push({ ms: now, voice: sung }),
    merc: { set: () => undefined, stopCheering: () => undefined },
    after: () => 'listen',
  })
  const ctx = { currentTime: 3, outputLatency: 0 } as unknown as AudioContext

  const sung = singer.sing(ctx, notes, () => true, undefined, after)

  for (const { ms, fn } of waiting.sort((a, b) => a.ms - b.ms)) {
    now = Math.round(ms)
    fn()
  }
  return { face, endAt: sung.endAt }
}

describe('createMercSinger', () => {
  it.each([
    ['on its time', 0],
    ['late, a voice drawn on a slow phone', 0.4],
  ])('opens his mouth as each note sounds: %s', (_when, late) => {
    const { face, endAt } = faceOver(voiceLate(late))

    const start = 100 + late * 1000
    expect(face).toEqual([
      { ms: start, voice: singing(57) },
      { ms: start + 500, voice: singing(59) },
      { ms: start + 1100, voice: SILENT_VOICE },
    ])
    expect(endAt).toBeCloseTo(3 + 0.1 + late + 1 + 0.18, 9)
  })

  it('goes by the start it asked for with a voice that gives no onsets', () => {
    const { face } = faceOver({
      sing: () => ({ onsets: [], endAt: 4.1, stop: () => undefined }),
    })

    expect(face[0]).toEqual({ ms: 100, voice: singing(57) })
  })

  it('sings after what he has to say, and opens his mouth then', () => {
    const { face, endAt } = faceOver(voiceLate(0), NOTES, 2.5)

    expect(face.map(({ ms }) => ms)).toEqual([2600, 3100, 3700])
    expect(endAt).toBeCloseTo(3 + 0.1 + 2.5 + 1 + 0.18, 9)
  })

  it('keeps his mouth shut over no notes', () => {
    expect(faceOver(voiceLate(0), []).face).toEqual([])
  })
})
