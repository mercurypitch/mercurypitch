// ============================================================
// Legend lines — the Legend room's words, from the challenge it shows
// ============================================================
//
// Pure, so the wording is tested without drawing the room: which of the
// room's messages (legend-room.messages.ts) a challenge, a board or a take
// is told in, and the values that go in it. Never a period ("this week",
// "weekly"): a Legend runs one to eight weeks and stays open two days past
// its close (challenge-period-neutral.test.ts), so the close is said as time
// left, in words. A score is the web's percentage, so the phone and the
// board say the same number.
//
// Read by the room alone, so its words stay in its lazy chunk. The close as
// the More sheet and the card say it is legend-close.ts, which loads with
// the app.

import type { WeeklyTier } from '@/features/challenges/weekly-attempt'
import type { ArchivedWeeklyChallenge, WeeklyBoard, } from '@/features/challenges/weekly-service'
import { formatDate, formatPlain } from '@/lib/i18n/format'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { VOICE_NAMES } from '@/lib/voice-names.messages'
import type { VocalRangePreset } from '@/stores/settings-store'
import type { MelodyItem } from '@/types'
import { durationInWords } from '../duration-words'
import { LEGEND_CARD } from './legend-card.messages'
import type { Miss } from './legend-lane'
import { LEGEND_ROOM } from './legend-room.messages'

export { closesShortLine, LEGEND_GRACE_MS } from './legend-close'

/** Under the title: how long the Legend has left. */
export function closesLine(endsAt: string, nowMs: number): string {
  const left = Date.parse(endsAt) - nowMs
  if (!Number.isFinite(left)) return ''
  // The worker counts takes for two days past the close.
  if (left <= 0) return LEGEND_ROOM.takesStillCount
  return LEGEND_CARD.endsIn({ time: durationInWords(left) })
}

/** A past Legend's close, as a date. */
export function endedLine(archived: ArchivedWeeklyChallenge): string {
  const at = Date.parse(archived.results?.closedAt ?? archived.endsAt)
  if (!Number.isFinite(at)) return LEGEND_ROOM.closed
  return LEGEND_ROOM.closedOn({
    date: formatDate(at, { day: 'numeric', month: 'short' }),
  })
}

/** Where the line sits against the singer's range, if outside it. */
export function rangeSide(
  items: readonly MelodyItem[],
  range: { min: number; max: number },
): 'above' | 'below' | null {
  // Untrusted, as challengeToZenExercise reads it: a note with no pitch
  // is left out, never a reason for the room not to draw.
  const midis = items
    .map((item) => item.note?.midi)
    .filter((midi): midi is number => Number.isFinite(midi))
  if (midis.length === 0) return null
  if (Math.max(...midis) > range.max) return 'above'
  if (Math.min(...midis) < range.min) return 'below'
  return null
}

/**
 * Said before the take, never fixed by moving the line: a Legend is sung at
 * its written pitch, so everyone on the board sang the same notes
 * (MISTAKES.md, "Never transpose a weekly challenge to the singer's range").
 */
export function rangeLine(
  side: 'above' | 'below',
  preset: VocalRangePreset,
): string {
  return LEGEND_ROOM.range(side, { voice: VOICE_NAMES.nameInLine(preset) })
}

/** How many sang it, and finished it. */
export function countsLine(board: WeeklyBoard): string | null {
  if (board.attemptedCount <= 0) return null
  const sang = LEGEND_ROOM.sang(board.attemptedCount, {
    n: formatPlain(board.attemptedCount),
  })
  return board.completedCount > 0
    ? LEGEND_ROOM.counts({
        sang,
        completed: LEGEND_ROOM.completed(board.completedCount, {
          n: formatPlain(board.completedCount),
        }),
      })
    : sang
}

/**
 * The singer's own standing, in words. Never their rank beside the top
 * rows' ranks: the Founder sits in the top rows but not in the singer's
 * count, so the two numbers are on different scales.
 */
export function standingLine(board: WeeklyBoard): string | null {
  const you = board.you
  if (you === null) return null
  const best = Math.round(you.best)
  if (!you.ranked) return LEGEND_ROOM.notRanked({ best })
  if (you.beatFounder) return LEGEND_ROOM.beatFounder({ best })
  if (board.rankedCount > 0 && you.percentile > 0) {
    const top = Math.max(1, Math.round(you.percentile))
    return LEGEND_ROOM.bestInTop(board.rankedCount, {
      best,
      top,
      n: formatPlain(board.rankedCount),
    })
  }
  return LEGEND_CARD.best({ best })
}

/** The chip over the door's poster: how many notes, from where to where. */
export function notesLine(line: readonly { midi: number }[]): string | null {
  if (line.length === 0) return null
  const midis = line.map((note) => Math.round(note.midi))
  const low = midiToNoteNameOctave(Math.min(...midis))
  const high = midiToNoteNameOctave(Math.max(...midis))
  return low === high
    ? LEGEND_ROOM.notesOn(line.length, { note: low })
    : LEGEND_ROOM.notesFromTo(line.length, { low, high })
}

/**
 * Under a take's score, which the big number already says: what the Legend
 * asks for, and whether the take reached it. Practice passes no score.
 */
export function askLine(score: number | null, targetScore: number): string {
  return score !== null && score >= targetScore
    ? LEGEND_ROOM.asksReached({ target: targetScore })
    : LEGEND_ROOM.asks({ target: targetScore })
}

/** How many of the line's notes the take lit. */
export function litLine(lit: number, total: number): string {
  return LEGEND_ROOM.lit(total, { lit })
}

/** A missed note inside a line that names more than one: "E4 flat". */
function missedNote(miss: Miss): string {
  return LEGEND_ROOM.missedNote(miss.side, { note: miss.label })
}

/**
 * Which notes a take missed, and which way: "E4 missed, sung flat", "E4
 * flat, F4 sharp", "4 missed: E4 flat, F4 sharp and 2 more". Null when
 * every note was lit.
 */
export function missLine(misses: readonly Miss[]): string | null {
  if (misses.length === 0) return null
  const [a, b] = misses
  if (b === undefined) return LEGEND_ROOM.missedOne(a.side, { note: a.label })
  const first = missedNote(a)
  const second = missedNote(b)
  return misses.length === 2
    ? LEGEND_ROOM.missedTwo({ first, second })
    : LEGEND_ROOM.missedMany(misses.length, {
        first,
        second,
        more: misses.length - 2,
      })
}

/** Merc's word on a posted take, by how far it went. */
export function mercLine(tier: WeeklyTier): string {
  return LEGEND_ROOM.merc(tier)
}
