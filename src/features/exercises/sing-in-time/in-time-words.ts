// ============================================================
// Sing It in Time: what Merc says, before, during and after a run
// ============================================================
//
// Merc says the drill (the stage's rule for every drill): its brief before a
// run, one line for each moment of it (his do, the count-in's four beats,
// then a line for each note as its beat comes), a line on each tune once it
// is heard, and after the run the one thing worth singing again.
//
// A note's line names its syllable only while the names are on: with them
// off, the staff is all the singer has, and Merc says only the count.
// Once a tune is over its notes are named either way.
//
// The words are the lessons' where the lessons have them: "We didn't hear a
// steady note there" for a note not heard (Lesson 18 FACTS 54), and the
// count-in singers use, "one, two, ready, sing".
//
// Each line is whole in sing-in-time.messages.ts, with places for what is a
// number or a syllable. This file says which line it is, and puts a line on
// what to do behind the one on what went wrong. Pure, and read afresh at each
// call, in the page's language.

import { SING_IN_TIME } from './sing-in-time.messages'
import type { NoteVerdict } from './take-judge'
import type { Tune, TuneNote } from './tune-plan'
import { BAR_BEATS, IN_TIME_LEVELS, levelFor, levelWords } from './tune-plan'

/** Under the brief: the run's length, tempo and what its tunes hold. */
export function hintLine(level: number): string {
  const lv = levelFor(level)
  return SING_IN_TIME.facts({ bpm: lv.bpm, notes: levelWords(lv) })
}

/** While Merc's do sounds. */
export const doLine = (tune: Tune): string =>
  SING_IN_TIME.thisIsDo({ key: tune.key.name })

const COUNTS = ['1', '2', '3', '4'] as const

/** The count-in so far, beat `count` of 4: "One, two, ready." */
export const countLine = (count: number): string =>
  SING_IN_TIME.count(COUNTS[Math.max(1, Math.min(4, count)) - 1])

/** A line with a capital in front, for one that a syllable begins. */
const capital = (line: string): string =>
  line.charAt(0).toUpperCase() + line.slice(1)

/** The beat of its bar that a note starts on or just after, 1 to 4. */
const beatOf = (note: TuneNote): number =>
  (Math.floor(note.beat) % BAR_BEATS) + 1

/** The line for the note whose beat has come: "Mi, on 3." or, with the names off, "On 3." */
export function noteLine(note: TuneNote, names: boolean): string {
  const beat = beatOf(note)
  const at = { beat, next: beat + 1 }
  const how = note.beat % 1 !== 0 ? 'and' : note.beats >= 2 ? 'hold' : 'on'
  return names
    ? capital(SING_IN_TIME.note(how, { note: note.syllable, ...at }))
    : SING_IN_TIME.noteHidden(how, at)
}

/** How much a note wants singing again: not heard most, then off, then a timing slip, then a note at the band's edge. */
function needOf(v: NoteVerdict): number {
  if (v.pitch === 'not-heard') return 4
  if (v.pitch === 'off') return 3
  if (v.timing === 'early' || v.timing === 'late') return 2
  if (v.cents !== null && Math.abs(v.cents) > 35) return 1
  return 0
}

interface Worst {
  readonly index: number
  readonly v: NoteVerdict
}

/** The tune's note most worth singing again, the first of equals; null when none needs it. */
function worstNote(verdicts: readonly (NoteVerdict | null)[]): Worst | null {
  let best: Worst | null = null
  for (let index = 0; index < verdicts.length; index++) {
    const v = verdicts[index]
    if (v === null || needOf(v) === 0) continue
    if (best === null || needOf(v) > needOf(best.v)) best = { index, v }
  }
  return best
}

/**
 * What went wrong with a note, by the name its lines are filed under. One
 * that was off says how it sat. One that was in tune says when it came in,
 * and adds the side it sat on where that was at the band's edge.
 */
function slipOf(v: NoteVerdict) {
  const cents = v.cents ?? 0
  const side = cents < 0 ? 'Flat' : 'Sharp'
  if (v.pitch === 'off' && Math.abs(cents) > 60)
    return cents < 0 ? 'flat' : 'sharp'
  if (v.pitch === 'off' || v.timing === null || v.timing === 'on-time')
    return `touch${side}` as const
  return Math.abs(cents) > 35 ? (`${v.timing}${side}` as const) : v.timing
}

/** Merc's line on a tune just sung. */
export function tuneLine(
  tune: Tune,
  verdicts: readonly (NoteVerdict | null)[],
  voice: boolean,
): string {
  if (!voice) return SING_IN_TIME.noVoice
  const total = tune.notes.length
  const inTune = verdicts.filter((v) => v?.pitch === 'in-tune').length
  const worst = worstNote(verdicts)
  if (worst === null && inTune === total) return SING_IN_TIME.allOnBeat(total)
  const head =
    inTune === total
      ? SING_IN_TIME.allInTune(total)
      : SING_IN_TIME.someInTune(total, { inTune })
  if (worst === null) return head
  const note = tune.notes[worst.index].syllable
  const then =
    worst.v.pitch === 'not-heard'
      ? SING_IN_TIME.notHeard({ note })
      : SING_IN_TIME.slip(slipOf(worst.v), { note })
  return `${head} ${capital(then)}`
}

/** Merc's line after a run at `level`: the one thing worth singing again, or the next level. */
export function coachLine(
  tunes: readonly Tune[],
  marks: readonly (readonly (NoteVerdict | null)[])[],
  shifts: readonly (number | null)[],
  level: number,
): string {
  const heard = marks.flat().some((v) => v !== null && v.pitch !== 'not-heard')
  if (!heard) return SING_IN_TIME.nothingHeard
  // the one that most wants singing again, across the run; a note only at
  // the band's edge is not worth a line of its own
  let chosen: (Worst & { readonly tune: number }) | null = null
  for (let tune = 0; tune < marks.length; tune++) {
    const worst = worstNote(marks[tune])
    if (worst === null || needOf(worst.v) < 2) continue
    if (chosen === null || needOf(worst.v) > needOf(chosen.v))
      chosen = { ...worst, tune }
  }
  const came = shifts.some(
    (s, i) => s !== null && s > (0.3 * 60) / tunes[i].bpm,
  )
  if (chosen === null) {
    if (came) return SING_IN_TIME.allButLate
    return level < IN_TIME_LEVELS.length
      ? SING_IN_TIME.allGood
      : SING_IN_TIME.allGoodLast
  }
  const note = tunes[chosen.tune].notes[chosen.index]
  const where = { note: note.syllable, tune: chosen.tune + 1 }
  if (chosen.v.pitch === 'not-heard')
    return capital(SING_IN_TIME.notHeardInTune(where))
  const slip = capital(SING_IN_TIME.slipInTune(slipOf(chosen.v), where))
  if (chosen.v.pitch === 'off')
    return `${slip} ${SING_IN_TIME.findIt({ note: note.syllable })}`
  // the beats to count out loud before the note, its own last: "3, 4"
  const beat = beatOf(note)
  const before = beat === 1 ? BAR_BEATS : beat - 1
  return `${slip} ${SING_IN_TIME.countIt({ before, beat })}`
}
