// ============================================================
// The lines Pulse and The Chart put together alike: what a take came to,
// and the small print of the plate a run ends on. Their words are in
// rhythm-drills.messages.ts.
// ============================================================

import type { Subdivision } from '@/lib/ear/rhythm-take'
import { EAR_INSTRUMENTS } from './instruments.messages'
import { RHYTHM_DRILLS } from './rhythm-drills.messages'
import type { DrumReveal } from './RhythmDrum'

/** The verdict on a take: clean, nothing tapped, or what was missed and what
 *  was extra. `begun` is whether its first tap ever came. */
export function takeVerdict(take: DrumReveal, begun: boolean): string {
  if (take.correct) return RHYTHM_DRILLS.clean
  if (!begun) return RHYTHM_DRILLS.noTake
  const missed = take.met.filter((met) => !met).length
  const extra = take.extras.length
  if (extra === 0) return RHYTHM_DRILLS.missedOnly(missed)
  if (missed === 0) return RHYTHM_DRILLS.extraOnly(extra)
  return RHYTHM_DRILLS.missedAndExtra({
    missed: RHYTHM_DRILLS.onsetsMissed(missed),
    extra: RHYTHM_DRILLS.extraTaps(extra),
  })
}

/** Under a plate's number: the finest notes the rating clears, and that the
 *  taps were `raw`, with no round trip taken off. */
export function rhythmPlateLines(
  cleared: Subdivision | null,
  raw: boolean,
): string[] {
  const lines: string[] = []
  if (cleared !== null) {
    const value = EAR_INSTRUMENTS.clearedValue(cleared)
    lines.push(RHYTHM_DRILLS.clears({ value }))
  }
  if (raw) lines.push(RHYTHM_DRILLS.rawTaps)
  return lines
}
