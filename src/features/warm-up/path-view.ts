// ============================================================
// What the Warm-up path shows: its state, each stop and the words
// ============================================================
//
// Pure: today's run (routine.ts), the last move (the stop just finished or
// skipped, in memory: warm-up-store.ts) and whether a run may start (the
// free run, N3) in; the path's view out. The screen (WarmUpPath.tsx) draws
// it and runs the motion between views.
//
//   start     a fresh run: "4 min", the first stop next, "Start warm-up"
//   between   back from a stop: its card ("Lip roll: 86% lit", Again),
//             then Skip and "Next: Ng slides", which counts down
//   resume    the same day after leaving halfway, or after a restart: "1
//             of 4 today", results under the names, "Next: Long note" (N4)
//   end       the run has just reached its end with a stop finished: the
//             titles "Warmed up" and "4 of 4 today", every result under its
//             stop's name, Done and Sing a song (§5.8)
//   done      opened again the same day once warmed up: "Warmed up
//             today" and this week's seven dots under it, Warm up again
//             and Sing a song (§5.9, Codex's end frame F4 screen 2)
//   locked    the Warm-up's free run is used: the first visit's path, and a
//             padlocked "Warm up with Premium" (N3, pw-free). Only in a
//             build with the gate (PREMIUM_GATE), the store build among them;
//             a native build without it carries none of the padlock's words
//
// The stops are the plan's, any number of them in any order (owner,
// pw-stops): a room's name and glyph come from its id, and the song stop
// says "Your song". A room is named as its room's bar names it
// (exerciseName), and every other word is in warm-up.messages.ts, read in
// the app's language each time the view is made; the padlock's words are
// in warm-up.cloud.messages.ts, read only in a build with the gate.

import { EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_NG_SLIDES_BRIDGE, } from '@/lib/domain/exercise-contracts'
import { IS_NATIVE_BUILD, PREMIUM_GATE } from '@/lib/native-build'
import type { WarmUpDays, WeekDot } from '@/lib/warm-up-days'
import { weekDots, withDay } from '@/lib/warm-up-days'
import type { ExerciseLevel } from '@/stores/exercise-level'
import { exerciseName } from '@/stores/exercise-names'
import type { MercSpot } from './path-layout'
import type { StopMark, WarmUpDay } from './routine'
import { atEnd, nextStop, tally } from './routine'
import { WARM_UP_CLOUD } from './warm-up.cloud.messages'
import { WARM_UP } from './warm-up.messages'
import type { WarmUpPlan, WarmUpRoomId, WarmUpStop } from './warm-up-plan'
import { isRoomStop } from './warm-up-plan'
import type { LastMove } from './warm-up-store'

export type PathState =
  | 'start'
  | 'between'
  | 'resume'
  | 'end'
  | 'done'
  | 'locked'

/** The orb's look: one sprite each (art/warm-stop-*.webp). */
export type OrbState = 'waiting' | 'next' | 'done' | 'lit'

/** The glyph in the orb: one per room, and the song's notes. */
export type StopGlyph =
  | 'wave'
  | 'glide'
  | 'lantern'
  | 'echo'
  | 'spotlight'
  | 'notes'

const ROOM_GLYPHS: Record<WarmUpRoomId, StopGlyph> = {
  [EXERCISE_LIP_ROLL_BAY]: 'wave',
  [EXERCISE_NG_SLIDES_BRIDGE]: 'glide',
  [EXERCISE_LONG_NOTE_LANTERN]: 'lantern',
  [EXERCISE_ECHO_STARS]: 'echo',
  [EXERCISE_FIRST_NOTE_STAGE]: 'spotlight',
}

/**
 * The words the path says, outside the stops' names: each read where it is
 * drawn, in the app's language.
 */
export const PATH_WORDS = {
  get song(): string {
    return WARM_UP.song
  },
  get start(): string {
    return WARM_UP.start
  },
  get skipped(): string {
    return WARM_UP.skipped
  },
  get skip(): string {
    return WARM_UP.skip
  },
  get again(): string {
    return WARM_UP.again
  },
  get done(): string {
    return WARM_UP.done
  },
  get sing(): string {
    return WARM_UP.sing
  },
  get warmUpAgain(): string {
    return WARM_UP.warmUpAgain
  },
  get warmedUp(): string {
    return WARM_UP.warmedUp
  },
  get warmedUpToday(): string {
    return WARM_UP.warmedUpToday
  },
  // The padlock's: read as they are drawn, so a native build without the
  // gate, which never locks the path, folds them away (PREMIUM_GATE).
  get premium(): string {
    return IS_NATIVE_BUILD && !PREMIUM_GATE ? '' : WARM_UP_CLOUD.premium
  },
  get freeUsed(): string {
    return IS_NATIVE_BUILD && !PREMIUM_GATE ? '' : WARM_UP_CLOUD.freeUsed
  },
  get stay(): string {
    return WARM_UP.stay
  },
  get stops(): string {
    return WARM_UP.stops
  },
}

/**
 * The level pill's lines on the path (pw-level: the path carries the
 * level, the rooms hide theirs in the Warm-up): what each level asks across
 * the stops, from the rooms' own lines.
 */
export const WARM_UP_LEVEL_LINES: Readonly<Record<ExerciseLevel, string>> = {
  get learning() {
    return WARM_UP.levelLearning
  },
  get singer() {
    return WARM_UP.levelSinger
  },
  get professional() {
    return WARM_UP.levelProfessional
  },
}

/** The same lines for a plan without First note: the web's (WEB_ROUTINE). */
const LEVEL_LINES_WITHOUT_FIRST_NOTE: Readonly<Record<ExerciseLevel, string>> =
  {
    get learning() {
      return WARM_UP.levelLearningNoFirstNote
    },
    get singer() {
      return WARM_UP.levelSingerNoFirstNote
    },
    get professional() {
      return WARM_UP.levelProfessionalNoFirstNote
    },
  }

/** The level pill's lines for a plan: none speaks of a stop it does not have. */
export function warmUpLevelLines(
  plan: WarmUpPlan,
): Readonly<Record<ExerciseLevel, string>> {
  const firstNote = plan.stops.some(
    (stop) => isRoomStop(stop) && stop.id === EXERCISE_FIRST_NOTE_STAGE,
  )
  return firstNote ? WARM_UP_LEVEL_LINES : LEVEL_LINES_WITHOUT_FIRST_NOTE
}

/** "Next: Ng slides" */
export function nextLabel(name: string): string {
  return WARM_UP.next({ name })
}

/** "1 of 4 today" */
export function todayLabel(done: number, rooms: number): string {
  return WARM_UP.today(rooms, { done })
}

/** "3 min" */
export function minutesLabel(minutes: number): string {
  return WARM_UP.minutes(minutes)
}

/**
 * What a screen reader hears of the countdown, once: the pause named as
 * its button says it.
 */
export function countdownSaid(name: string, seconds: number): string {
  return WARM_UP.countdown(seconds, { name, stay: WARM_UP.stay })
}

/** A stop's name: its room's, as the room's bar says it, or "Your song". */
export function stopName(stop: WarmUpStop): string {
  return isRoomStop(stop) ? exerciseName(stop.id) : PATH_WORDS.song
}

/**
 * The name as the path draws it, where it has little room: between a stop's
 * orb and the edge of the screen, and in Next. Two rooms have a text of
 * their own there, which a language may shorten.
 */
function stopLabel(stop: WarmUpStop): string {
  const id = isRoomStop(stop) ? stop.id : null
  if (id === EXERCISE_LIP_ROLL_BAY) return WARM_UP.lipRoll
  if (id === EXERCISE_FIRST_NOTE_STAGE) return WARM_UP.firstNote
  return stopName(stop)
}

function stopGlyph(stop: WarmUpStop): StopGlyph {
  return isRoomStop(stop) ? ROOM_GLYPHS[stop.id] : 'notes'
}

export interface StopView {
  readonly index: number
  readonly name: string
  /** The name as the path and Next draw it: the same, or shorter. */
  readonly label: string
  readonly glyph: StopGlyph
  readonly orb: OrbState
  /** Under the name: the result ("86% lit"), "Skipped", or nothing. */
  readonly line: string | null
  /** A screen reader's reading: "Lip roll, done, 86% lit". */
  readonly said: string
  /** The song stop: at the end it opens what Sing a song opens. */
  readonly song: boolean
}

/** The card between stops: the stop just finished or skipped. */
export interface PathCard {
  /** The stop it speaks of: its own line says the same, so the card has it. */
  readonly stop: number
  /** "Lip roll: 86% lit", or "Ng slides skipped". */
  readonly line: string
  /** Again runs this stop once more; null for a skipped one. */
  readonly again: number | null
}

export interface PathView {
  readonly state: PathState
  readonly stops: readonly StopView[]
  /** The stop Start, Next and the countdown open; null at the end. */
  readonly next: number | null
  /** The chip under the bar; null between stops and at the end. */
  readonly chip: string | null
  /** This week's dots under "Warmed up today"; null in every other state. */
  readonly week: readonly WeekDot[] | null
  /** The end's second title: "4 of 4 today". */
  readonly today: string
  /** What a screen reader hears at the end: "Warmed up, 4 of 4 today". */
  readonly endSaid: string
  readonly card: PathCard | null
  /** Where Merc stands once the view has settled. */
  readonly merc: MercSpot
}

export interface PathInput {
  readonly day: WarmUpDay
  readonly last: LastMove | null
  /** A run may start: the Warm-up's free run is not used (N3). */
  readonly canStart: boolean
  /** The chip's estimate at the singer's level (estimate.ts). */
  readonly minutes: number
  /** The days warmed up, synced (src/lib/warm-up-days.ts); none if left out. */
  readonly days?: WarmUpDays
}

/** The last move still describes the run: its stop is marked as it says. */
function liveMove(day: WarmUpDay, last: LastMove | null): LastMove | null {
  if (last === null) return null
  return day.marks[last.index]?.state === last.state ? last : null
}

export function pathState(input: PathInput): PathState {
  const { day } = input
  const { done, skipped } = tally(day)
  const last = liveMove(day, input.last)
  if (atEnd(day) && done > 0) return last === null ? 'done' : 'end'
  if (done + skipped === 0) return input.canStart ? 'start' : 'locked'
  return last === null ? 'resume' : 'between'
}

function orbOf(
  mark: StopMark | undefined,
  state: PathState,
  isNext: boolean,
): OrbState {
  const ended = state === 'end' || state === 'done'
  if (mark?.state === 'done') return ended ? 'lit' : 'done'
  if (isNext && state !== 'locked') return 'next'
  return 'waiting'
}

function lineOf(mark: StopMark | undefined): string | null {
  if (mark?.state === 'done') return mark.line
  if (mark?.state === 'skipped') return PATH_WORDS.skipped
  return null
}

/** Where a stop stands, as a screen reader hears it: its orb, by its case. */
const SAID_STATE: Record<OrbState, 'waiting' | 'next' | 'done'> = {
  waiting: 'waiting',
  next: 'next',
  done: 'done',
  lit: 'done',
}

function stopView(
  day: WarmUpDay,
  state: PathState,
  next: number | null,
  index: number,
): StopView {
  const stop = day.plan.stops[index]!
  const mark = day.marks[index]
  const song = !isRoomStop(stop)
  const ended = state === 'end' || state === 'done'
  const orb = song && ended ? 'lit' : orbOf(mark, state, index === next)
  const line = song ? null : lineOf(mark)
  const skipped = mark?.state === 'skipped'
  const name = stopName(stop)
  return {
    index,
    name,
    label: stopLabel(stop),
    glyph: stopGlyph(stop),
    orb,
    line,
    said:
      line === null || skipped
        ? WARM_UP.stopSaid(skipped ? 'skipped' : SAID_STATE[orb], { name })
        : WARM_UP.stopSaidLine({ name, line }),
    song,
  }
}

function cardOf(day: WarmUpDay, last: LastMove | null): PathCard | null {
  if (last === null) return null
  const stop = day.plan.stops[last.index]
  const mark = day.marks[last.index]
  if (stop === undefined || mark === undefined) return null
  const name = stopName(stop)
  if (mark.state === 'done') {
    return {
      stop: last.index,
      line: WARM_UP.card({ name, line: mark.line }),
      again: last.index,
    }
  }
  return { stop: last.index, line: WARM_UP.cardSkipped({ name }), again: null }
}

function chipOf(input: PathInput, state: PathState): string | null {
  const { done, rooms } = tally(input.day)
  switch (state) {
    case 'start':
    case 'locked':
      return minutesLabel(input.minutes)
    case 'resume':
      return todayLabel(done, rooms)
    case 'done':
      return PATH_WORDS.warmedUpToday
    default:
      return null
  }
}

/**
 * The week under "Warmed up today": the synced days and today's own, since
 * the run that counts it may be newer than the days it has written.
 */
function weekShown(
  input: PathInput,
  state: PathState,
): readonly WeekDot[] | null {
  if (state !== 'done') return null
  const { date } = input.day
  return weekDots(withDay(input.days ?? [], date), date)
}

/** The song stop, or the top stop of a plan without one: Merc's at the end. */
function topIndex(day: WarmUpDay): number {
  return day.plan.stops.length - 1
}

function mercOf(
  day: WarmUpDay,
  state: PathState,
  next: number | null,
): MercSpot {
  if (state === 'end' || state === 'done') {
    return { at: 'on', index: topIndex(day) }
  }
  if (state === 'start' || state === 'locked' || next === null) {
    return { at: 'floor' }
  }
  return { at: 'beside', index: next }
}

export function pathView(input: PathInput): PathView {
  const { day } = input
  const state = pathState(input)
  const next = nextStop(day)
  const { done, rooms } = tally(day)
  return {
    state,
    stops: day.plan.stops.map((_, i) => stopView(day, state, next, i)),
    next: state === 'end' || state === 'done' ? null : next,
    chip: chipOf(input, state),
    week: weekShown(input, state),
    today: todayLabel(done, rooms),
    endSaid: WARM_UP.endSaid(rooms, { done }),
    card: state === 'between' ? cardOf(day, liveMove(day, input.last)) : null,
    merc: mercOf(day, state, next),
  }
}
