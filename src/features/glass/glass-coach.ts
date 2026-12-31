// ============================================================
// Glass, what the coach says to a voice
// ============================================================
//
// One line over the pane while a rep is sung: precise, encouraging, never
// shaming. It is kept as what there is to say and worded where it is drawn,
// so it follows a change of language. How often it may change is the room's
// to decide.

import { GLASS_CONFIG } from '@/lib/glass/config'
import { centSign } from '@/lib/i18n/format'
import { GLASS_ROOM } from './glass-room.messages'

/** Past this many cents the coach points the way and names no figure. */
const FAR_CENTS = 140
/** From this resonance on the glass is about to give way. */
const NEARLY_THERE = 0.55

export interface CoachLine {
  readonly says: Parameters<typeof GLASS_ROOM.coach>[0]
  /** How far off the note the voice is, in the two lines that say so. */
  readonly cents: number
}

/** What stands there before the singing starts. */
export const COACH_START: CoachLine = { says: 'start', cents: 0 }

/** What to say to a voice that is `offCents` from the note, or not heard. */
export function coachFor(
  offCents: number | null,
  resonance: number,
): CoachLine {
  if (offCents === null) return { says: 'breathe', cents: 0 }
  const away = Math.abs(offCents)
  if (away <= GLASS_CONFIG.target.tolCents) {
    return { says: resonance > NEARLY_THERE ? 'locked' : 'steady', cents: 0 }
  }
  if (away > FAR_CENTS) return { says: offCents < 0 ? 'up' : 'down', cents: 0 }
  return {
    says: offCents < 0 ? 'flat' : 'sharp',
    cents: Math.abs(Math.round(offCents)),
  }
}

/** Whether two lines read the same. */
export function sameCoachLine(one: CoachLine, other: CoachLine): boolean {
  return one.says === other.says && one.cents === other.cents
}

/** The line in the app language. */
export function coachText(line: CoachLine): string {
  return GLASS_ROOM.coach(line.says, { cents: `${line.cents}${centSign()}` })
}
