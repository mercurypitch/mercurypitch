// ============================================================
// Ear Lab sound — the stage's level, and the Grid's click voice.
//
// One number for how loud the bench is, on top of the app's own
// volume: every tone the drills play carries it as a trim on the
// engine, and the Grid's clicks take it directly. The click voice
// is a matter of ears and headphones — the bright tick that makes a
// perfect onset also pierces on earbuds — so the default is the
// woodblock and the tick stays a choice.
// ============================================================

import { createClampedPreference } from '@/lib/clamped-preference'
import { formatHundredths } from '@/lib/i18n/format'
import { createPersistedSignal } from '@/lib/storage'
import type { ClickVoice } from './click-synth'
import { EAR_ROOM } from './ear-room.messages'

const volume = createClampedPreference({
  storageKey: 'pitchperfect_ear_volume',
  defaultValue: 0.7,
  min: 0,
  max: 1,
  step: 0.05,
})

export const EAR_VOLUME = volume.spec

export const loadEarVolume = volume.load

export const persistEarVolume = volume.persist

export function formatEarVolume(value: number): string {
  return formatHundredths(Math.round(value * 100))
}

/** The Grid's clicks, each with its name and what it sounds like, read in
 *  the app's language where they are drawn. */
export const CLICK_VOICES: { id: ClickVoice; label: string; note: string }[] = (
  ['wood', 'tick', 'soft'] as const
).map((id) => ({
  id,
  get label() {
    return EAR_ROOM.click(id)
  },
  get note() {
    return EAR_ROOM.clickNote(id)
  },
}))

const isClickVoice = (value: unknown): value is ClickVoice =>
  value === 'tick' || value === 'wood' || value === 'soft'

export const [earClickVoice, setEarClickVoice] =
  createPersistedSignal<ClickVoice>('pitchperfect_ear_click_voice', 'wood', {
    validator: isClickVoice,
  })

/** The engine's playTone resolves when the note is *scheduled*, not when
 *  it ends, and a new note replaces the one before it (an 80 ms
 *  release). A drill that wants two whole tones in a row therefore has
 *  to wait each one out itself — this sounds one and returns when it
 *  has finished. `chordIntervals` colours the note into a block chord
 *  the way Stack voices its stacks. */
export async function playToneFor(
  engine: {
    playTone: (
      frequency: number,
      duration?: number,
      effectType?: undefined,
      targetFreq?: undefined,
      vibratoAmplitude?: undefined,
      tremoloRate?: undefined,
      tremoloDepth?: undefined,
      trillInterval?: undefined,
      trillRate?: undefined,
      staccatoRatio?: undefined,
      chordIntervals?: number[],
    ) => Promise<void>
  },
  frequency: number,
  durationMs: number,
  chordIntervals?: number[],
): Promise<void> {
  await engine.playTone(
    frequency,
    durationMs,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    chordIntervals,
  )
  await new Promise<void>((resolve) => setTimeout(resolve, durationMs))
}
