// ============================================================
// Merc's lines, and the room's own words — everything the Ear Lab with
// Merc says that the drills did not already say, in one place.
//
// The drills keep their words: a prompt, a verdict and a reading are
// said exactly as the older stage says them. These are Merc's: the line on the
// bench tied to its one action, the one over a plate, and the few the
// room needs that no drill had (ending a run, the sound stopping, the
// sealed protocol, a day's three done). Dry and warm. No exclamation
// marks, no streak headlines, no "three for three": he says what
// happened and what is next, and leaves the counting to the numbers.
//
// The words are messages: Merc's in merc-lines.messages.ts, a station's
// sheet in station-sheet.messages.ts, the day's close in
// day-done.messages.ts. This file chooses which one a moment says and hands
// it its numbers. Each is read as its function is called, or by a getter as
// a screen draws it, so it is said in the app's language: never spread one
// of these tables at module scope, which reads its words once, in English.
// ============================================================

import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { IDENTIFICATION_DRILL } from '@/features/ear-lab/identification-drill.messages'
import type { RatingOwner, RoomPlate } from '@/features/ear-lab/stage-room'
import { THRESHOLD_DRILL } from '@/features/ear-lab/threshold-drill.messages'
import type { FacultyId } from '@/lib/ear/drills'
import { EAR_LAB_CLOUD } from '@/lib/ear/ear-lab.cloud.messages'
import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import { DAY_DONE, DAY_DONE_ENGLISH } from './day-done.messages'
import { MERC_LINES, MERC_LINES_ENGLISH } from './merc-lines.messages'
import { STATION_SHEET, STATION_SHEET_ENGLISH } from './station-sheet.messages'
import { EAR_STATIONS } from './stations.messages'

// ── Reading a message by its case ───────────────────────────────

/** The English of a message with cases, which names each case. */
interface Cased<Case extends string> {
  readonly cases: Readonly<Record<Case, string>>
}

/** A table over a message with cases: under each case its words, read when
 *  they are asked for. */
function wordsByCase<Case extends string>(
  english: Cased<Case>,
  read: (id: Case) => string,
): Readonly<Record<Case, string>> {
  const words = {} as Record<Case, string>
  for (const id of Object.keys(english.cases) as Case[]) {
    Object.defineProperty(words, id, { enumerable: true, get: () => read(id) })
  }
  return words
}

/** A count's line: in words where its message has a case for that count,
 *  and in digits, by the message beside it, for any other. */
export function countedLine<Case extends string>(
  english: Cased<Case>,
  count: number,
  inWords: (count: Case) => string,
  inDigits: (count: number) => string,
): string {
  const key = String(count)
  return Object.hasOwn(english.cases, key)
    ? inWords(key as Case)
    : inDigits(count)
}

// ── The bench ───────────────────────────────────────────────────

/** Today's state, as the bench and Merc read it. */
export interface TodayState {
  /** Segments not yet run today. */
  left: number
  /** The next segment's drill, by name. */
  next: string | null
  /** Nothing measured anywhere yet. */
  firstRun: boolean
}

/** Over the bench: one line, tied to the one filled button. */
export function benchLine(today: TodayState): string {
  if (today.firstRun) return MERC_LINES.newHere
  if (today.next === null) return MERC_LINES.doneForToday
  const left = today.left === 1 ? '1' : today.left === 2 ? '2' : '3'
  return MERC_LINES.drillsLeft(left, { drill: today.next })
}

/** The bench headline before anything is measured. */
export const FIRST_RUN_HEADLINE = {
  get lead(): string {
    return MERC_LINES.noReadings
  },
  get rest(): string {
    return MERC_LINES.firstThree
  },
}

/** Under the glass: its last mark's day, and practice's estimate. */
export function glassCaption(args: {
  sealed: number | null
  /** The day of the seal; null with it. */
  sealedOn: string | null
  estimate: number | null
}): string {
  if (args.sealed === null && args.estimate === null) {
    return MERC_LINES.glassEmpty
  }
  const sealed =
    args.sealed === null
      ? MERC_LINES.glassNotSealed
      : MERC_LINES.glassSealed({ date: args.sealedOn ?? '' })
  return args.estimate === null
    ? sealed
    : `${sealed} · ${MERC_LINES.glassEstimate({ estimate: args.estimate })}`
}

/** Today's one filled button. */
export function startLabel(args: { name: string; firstRun: boolean }): {
  label: string
  sub: string
} {
  return args.firstRun
    ? {
        label: MERC_LINES.startWith({ drill: args.name }),
        sub: THRESHOLD_DRILL.practiceSub,
      }
    : {
        label: MERC_LINES.start({ drill: args.name }),
        sub: MERC_LINES.shortRun,
      }
}

/** "1st day at the bench": days with a finished three, counted, never
 *  a streak. */
export function benchDays(day: number): string {
  return MERC_LINES.benchDays(day)
}

/** The task, in a few words: today's rows and the station rows, by the
 *  drill's id. */
export const TASK: Readonly<Record<string, string>> = wordsByCase(
  STATION_SHEET_ENGLISH.task,
  (drillId) => STATION_SHEET.task(drillId),
)

/** A row's task when its drill will be sung, where tapping is in the words. */
export const SUNG_TASK: Readonly<Record<string, string>> = wordsByCase(
  STATION_SHEET_ENGLISH.sungTask,
  (drillId) => STATION_SHEET.sungTask(drillId),
)

/**
 * Each station's line on its sheet. Wild's and Colour's name the singer's own
 * songs wherever they can import one. A native build without Cloud cannot, so
 * they name the examples: the Field Book reads them, and the Desk takes the
 * newest song in it. Plain conditionals on the constants, which that build
 * folds to its own lines.
 */
export const STATION_LINE: Readonly<Record<FacultyId, string>> = {
  get resolution(): string {
    return STATION_SHEET.line('resolution')
  },
  get function(): string {
    return STATION_SHEET.line('function')
  },
  get shape(): string {
    return STATION_SHEET.line('shape')
  },
  get colour(): string {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT
      ? STATION_SHEET.line('colour')
      : EAR_LAB_CLOUD.colorLine
  },
  get time(): string {
    return STATION_SHEET.line('time')
  },
  get wild(): string {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT
      ? STATION_SHEET.line('wild')
      : EAR_LAB_CLOUD.wildLine
  },
}

/** What a station measures, under its title. */
export const STATION_MEASURES: Readonly<Record<FacultyId, string>> =
  wordsByCase(STATION_SHEET_ENGLISH.measures, (faculty) =>
    STATION_SHEET.measures(faculty),
  )

/**
 * The Field Book with nothing in it. A native build without Cloud has no
 * way to a song of one's own, so it says only that there are none: a plain
 * conditional on the constants, which that build folds to its own line.
 */
export function fieldBookEmpty(): string {
  return IS_NATIVE_BUILD && !KARAOKE_IMPORT
    ? STATION_SHEET.noSongs
    : EAR_LAB_CLOUD.noSongs
}

/** The Ear Report's line wherever it is offered. The day's close reads the
 *  message; the bench (MercBench.tsx) reads this, in English, until its own
 *  words move. */
export const REPORT_LINE: string = MERC_LINES_ENGLISH.reportLine

// ── The drill room ──────────────────────────────────────────────

/** The mode line under the drill's name. */
export function modeWords(
  run: 'practice' | 'rated' | 'sealed',
  short: boolean,
): string {
  if (run === 'sealed') return MERC_LINES.mode('sealed')
  return MERC_LINES.mode(short ? 'short' : run)
}

/** A seal's tracks on its plate, each by its letter in track order: "A
 *  9.4 dB · B 10.2 dB · C 9.9 dB", and a track that found no threshold
 *  said so in its place rather than closing the gap. Nothing when no
 *  track found one. */
export function tracksLine(
  values: ReadonlyArray<number | null>,
  format: (value: number) => string,
  unit: string,
): string {
  if (values.every((value) => value === null)) return ''
  const after = unit === '' ? '' : ` ${unit}`
  return values
    .map((value, i) => {
      const letter = String.fromCharCode(65 + i)
      const reading =
        value === null ? MERC_LINES.trackNoReading : `${format(value)}${after}`
      return `${letter} ${reading}`
    })
    .join(' · ')
}

/** Compare's name for a screen reader: "Compare: the fifth, then your
 *  fourth", in the drill's own words for the answer and the pick. */
export function compareLabel(names: { answer: string; pick: string }): string {
  return MERC_LINES.compare(names)
}

/** Under a miss Compare can sound, after what the two differ by when
 *  the drill can say it: "Two semitones wider. Compare plays..." */
export function compareHint(difference: string | null): string {
  return difference === null
    ? MERC_LINES.compareHint
    : `${difference} ${MERC_LINES.compareHint}`
}

/** The pinned row's right side, before an answer, when Hear it again
 *  is held back. */
export function onceLines(run: 'rated' | 'sealed'): readonly string[] {
  return [MERC_LINES.playsOnce(run), MERC_LINES.replaysAfter]
}

/**
 * How far in a run is: "You are six turns in." `noun` says what the run
 * counts and is never drawn: each has a sentence of its own, as a count and
 * what it counts agree in many languages. One this does not know is counted
 * in rounds.
 */
function farIn(count: number, noun: string): string {
  const { turnsIn, questionsIn, callsIn, chartsIn, roundsIn } =
    MERC_LINES_ENGLISH
  switch (noun) {
    case 'turn':
      return countedLine(
        turnsIn,
        count,
        MERC_LINES.turnsIn,
        MERC_LINES.turnsInMany,
      )
    case 'question':
      return countedLine(
        questionsIn,
        count,
        MERC_LINES.questionsIn,
        MERC_LINES.questionsInMany,
      )
    case 'call':
      return countedLine(
        callsIn,
        count,
        MERC_LINES.callsIn,
        MERC_LINES.callsInMany,
      )
    case 'chart':
      return countedLine(
        chartsIn,
        count,
        MERC_LINES.chartsIn,
        MERC_LINES.chartsInMany,
      )
    default:
      return countedLine(
        roundsIn,
        count,
        MERC_LINES.roundsIn,
        MERC_LINES.roundsInMany,
      )
  }
}

/** Close's question, mid-run. `noun` is what the run counts: "turn",
 *  "question", "round", "call" or "chart". */
export function exitWords(progress: { count: number; noun: string } | null): {
  title: string
  body: string
  leave: string
  stay: string
} {
  return {
    title: MERC_LINES.endRunAsk,
    body:
      progress !== null && progress.count > 0
        ? `${farIn(progress.count, progress.noun)} ${MERC_LINES.nothingKept}`
        : MERC_LINES.nothingKept,
    leave: MERC_LINES.endRun,
    stay: MERC_LINES.keepGoing,
  }
}

/** Why the sound stopped. */
export type SoundStop = 'headphones' | 'route' | 'away' | 'interrupted'

export function soundStoppedWords(args: {
  cause: SoundStop
  /** A question was sounding or waiting on its answer: it plays again
   *  from its start. */
  voided: boolean
  /** The sound now comes from the phone's own speaker. */
  onSpeaker: boolean
  /** The question is two sounds (Hairline's pair). */
  pair: boolean
}): { title: string; cause: string; merc: string; body: string } {
  return {
    title: MERC_LINES.soundStopped,
    cause: `${MERC_LINES.stopCause(args.cause)} · ${MERC_LINES.runPaused}`,
    merc: MERC_LINES.waiting(
      args.voided ? (args.pair ? 'pair' : 'one') : 'kept',
    ),
    body: args.onSpeaker
      ? `${MERC_LINES.answersKept} ${MERC_LINES.onSpeaker}`
      : MERC_LINES.answersKept,
  }
}

/** Calibration's "before you start". */
export function calibrationBefore(args: {
  pair: boolean
  estimate: number | null
  sealed: number | null
}): {
  title: string
  sub: string
  merc: string
  terms: ReadonlyArray<{ head: string; line: string }>
  later: string
  begin: string
} {
  const asked = args.pair ? 'pair' : 'question'
  return {
    title: THRESHOLD_DRILL.calibration,
    sub: MERC_LINES.calibrationSub,
    merc: MERC_LINES.quietSpot(asked),
    terms: [
      { head: MERC_LINES.staircasesHead, line: MERC_LINES.staircasesLine },
      { head: MERC_LINES.onceHead, line: MERC_LINES.onceLine(asked) },
      { head: MERC_LINES.headphonesHead, line: MERC_LINES.headphonesLine },
      {
        head: MERC_LINES.marksHead,
        line:
          args.estimate === null
            ? MERC_LINES.marksLine
            : MERC_LINES.marksLineFrom({ estimate: args.estimate }),
      },
      {
        head: MERC_LINES.stopHead,
        line:
          args.sealed === null
            ? MERC_LINES.stopLine
            : MERC_LINES.stopLineAt({ index: args.sealed }),
      },
    ],
    later: MERC_LINES.notNow,
    begin: MERC_LINES.beginCalibration,
  }
}

// ── Plates ──────────────────────────────────────────────────────

/** What a rated drill's number means, under it on the plate, by the
 *  drill's id. A staircase's plate says its unit and which way is better
 *  instead, as the mock-up draws it, with the staircase under it. */
export const MEANING: Readonly<Record<string, string>> = wordsByCase(
  MERC_LINES_ENGLISH.meaning,
  (drillId) => MERC_LINES.meaning(drillId),
)

/** What the Mercury Index is, on a seal's plate (MercPlate.tsx), which
 *  reads it in English until its own words move. */
export const INDEX_MEANING: string = MERC_LINES_ENGLISH.indexMeaning

/** "Finer than last time (11.2 ¢)": a reading against the one before. */
export function comparedLine(args: {
  value: number
  previous: number | null
  lowerIsBetter: boolean
  format: (value: number) => string
  unitShort: string
}): string {
  if (args.previous === null) return MERC_LINES.firstReadingHere
  const reading =
    `${args.format(args.previous)} ${args.unitShort.trim()}`.trim()
  if (args.format(args.value) === args.format(args.previous)) {
    return MERC_LINES.compared('same', { reading })
  }
  if (args.lowerIsBetter) {
    return MERC_LINES.compared(
      args.value < args.previous ? 'finer' : 'coarser',
      { reading },
    )
  }
  return MERC_LINES.compared(args.value > args.previous ? 'more' : 'fewer', {
    reading,
  })
}

/** Under a reading's number: which way is better. */
export function directionWord(lowerIsBetter: boolean): string {
  return lowerIsBetter ? EAR_STATIONS.lowerIsFiner : MERC_LINES.higherIsBetter
}

/** Which way a number moved, as the lines that say it name their cases. */
function direction(now: number, before: number): 'up' | 'down' | 'same' {
  return now > before ? 'up' : now < before ? 'down' : 'same'
}

/** The rating's move against the one the run found. */
export function ratingMoveLine(rating: number, before: number): string {
  return MERC_LINES.moved(direction(rating, before), {
    by: Math.abs(rating - before),
    before,
  })
}

/** "no replays", "1 replay", "3 replays". */
function replaysWord(replays: number): string {
  return replays === 0 ? MERC_LINES.noReplays : MERC_LINES.replays(replays)
}

/** The rounds got right, by how the drill is answered. `word` is the
 *  drill's own for it and is never drawn: each has a message of its own. */
function rightCount(right: number, word: string): string {
  switch (word) {
    case 'tapped':
      return MERC_LINES.tapped(right)
    case 'sang':
      return MERC_LINES.sang(right)
    case 'tapped back clean':
      return MERC_LINES.tappedBackClean(right)
    case 'tapped clean':
      return MERC_LINES.tappedClean(right)
    default:
      return MERC_LINES.named(right)
  }
}

/** "12 rounds · 9 named · no replays". `word` says how the drill is
 *  answered: "named", "tapped", "sang", "tapped back clean" or "tapped
 *  clean". */
export function roundsLine(
  rounds: number,
  right: number,
  word: string,
  replays = 0,
): string {
  return [
    IDENTIFICATION_DRILL.rounds(rounds),
    rightCount(right, word),
    replaysWord(replays),
  ].join(' · ')
}

/** "14 questions · 4 turns · 1 replay". */
export function staircaseStats(
  trials: number,
  turns: number,
  replays: number,
): string {
  return [
    MERC_LINES.questions(trials),
    MERC_LINES.turns(turns),
    replaysWord(replays),
  ].join(' · ')
}

/** A staircase's slips, beside "Where it slipped": "7 misses, none above
 *  10.4 ¢", "1 miss, at 10.4 ¢"; where higher is better, "none below". */
export function staircaseSlipLine(args: {
  count: number
  edge: number
  lowerIsBetter: boolean
  format: (value: number) => string
  unitShort: string
}): string {
  // A no-break space: the number and its unit wrap together.
  const unit = args.unitShort.trim()
  const level =
    unit === ''
      ? args.format(args.edge)
      : `${args.format(args.edge)}\u00a0${unit}`
  if (args.count === 1) return MERC_LINES.missedOnce({ level })
  return args.lowerIsBetter
    ? MERC_LINES.missesAbove(args.count, { level })
    : MERC_LINES.missesBelow(args.count, { level })
}

/** How often one answer was given for another: "twice". */
export function timesWord(count: number): string {
  return countedLine(
    MERC_LINES_ENGLISH.times,
    count,
    MERC_LINES.times,
    MERC_LINES.timesMany,
  )
}

/** The slip Merc names over a plate: "4 Fa slipped to 5 Sol twice." */
function slipLine(slip: {
  expected: string
  answered: string
  count: number
}): string {
  const { expected, answered, count } = slip
  return countedLine(
    MERC_LINES_ENGLISH.slipped,
    count,
    (times) => MERC_LINES.slipped(times, { expected, answered }),
    (times) => MERC_LINES.slippedMany(times, { expected, answered }),
  )
}

/** Over a threshold plate. */
export function thresholdPlateLine(args: {
  value: number | null
  shown: string
  unit: string
  previous: number | null
  lowerIsBetter: boolean
}): string {
  if (args.value === null) return MERC_LINES.nothingToRead
  const reading = `${args.shown} ${args.unit}`
  if (args.previous === null) return MERC_LINES.read('first', { reading })
  if (args.value === args.previous) {
    return MERC_LINES.read('steady', { reading })
  }
  const better = args.lowerIsBetter
    ? args.value < args.previous
    : args.value > args.previous
  if (!better) return MERC_LINES.read('worse', { reading })
  return MERC_LINES.read(args.lowerIsBetter ? 'finer' : 'more', { reading })
}

/** Over a rated plate. */
export function ratingPlateLine(args: {
  rating: number
  before: number
  rounds: number
  slip: { expected: string; answered: string; count: number } | null
}): string {
  if (args.rounds === 0) return MERC_LINES.nothingKeptYet
  const { rating, before, slip } = args
  const head = MERC_LINES.rated(direction(rating, before), {
    rating,
    by: Math.abs(rating - before),
  })
  return slip === null ? head : `${head} ${slipLine(slip)}`
}

export function sealedPlateLine(index: number): string {
  return MERC_LINES.glassMarked({ index })
}

// ── A pair practice (pair-practice.ts) ──────────────────────────

/** A slip's offer on the plate. */
export function practiseLabel(expected: string, answered: string): string {
  return MERC_LINES.practise({ expected, answered })
}

/** Merc's first line in a pair practice. */
export function practiceLine(pair: readonly [string, string]): string {
  return MERC_LINES.onlyThese({ first: pair[0], second: pair[1] })
}

/** Under a practice's tally: the rating it left alone, by whose it is. */
export function untouchedLine(owner: RatingOwner, rating: number): string {
  const { drill, set } = owner
  if (drill === null) {
    return set
      ? MERC_LINES.untouchedVoiceSet({ rating })
      : MERC_LINES.untouchedVoice({ rating })
  }
  return set
    ? MERC_LINES.untouchedSet({ drill, rating })
    : MERC_LINES.untouched({ drill, rating })
}

/** Over a practice's plate. */
export function practicePlateLine(args: {
  right: number
  rounds: number
  slip: { expected: string; answered: string; count: number } | null
}): string {
  const { right, rounds, slip } = args
  if (rounds === 0) return MERC_LINES.nothingKeptYet
  if (slip !== null) {
    return `${MERC_LINES.tally(rounds, { right })} ${slipLine(slip)}`
  }
  return right === rounds
    ? MERC_LINES.tallyClean(rounds, { right })
    : MERC_LINES.tally(rounds, { right })
}

/** Over the plate a run ended on, whichever it is. */
export function plateLine(plate: RoomPlate): string {
  if (plate.kind === 'practice') {
    return practicePlateLine({
      right: plate.right,
      rounds: plate.rounds,
      slip: plate.slips[0] ?? null,
    })
  }
  if (plate.kind === 'rating') {
    return ratingPlateLine({
      rating: plate.rating,
      before: plate.before,
      rounds: plate.rounds,
      slip: plate.slips[0] ?? null,
    })
  }
  if (plate.markedIndex !== undefined) return sealedPlateLine(plate.markedIndex)
  return thresholdPlateLine({
    value: plate.value,
    shown: plate.value === null ? '' : plate.format(plate.value),
    unit: plate.unit,
    previous: plate.previous,
    lowerIsBetter: plate.lowerIsBetter,
  })
}

/** "Up 8 from 243, sealed 21 Oct", or a first mark. */
export function sealedMoveLine(
  index: number,
  previous: { index: number; on: string } | null,
): string {
  if (previous === null) return MERC_LINES.firstMark
  return MERC_LINES.sealedMoved(direction(index, previous.index), {
    by: Math.abs(index - previous.index),
    before: previous.index,
    date: previous.on,
  })
}

/** Under the glass on a seal's plate (MercPlate.tsx), which reads it in
 *  English until its own words move. */
export const SEALED_SMALL_PRINT: string = MERC_LINES_ENGLISH.sealedSmallPrint

// ── The day's three, done ──────────────────────────────────────

export const TODAY_DONE = {
  get headline(): string {
    return DAY_DONE.headline
  },
  get merc(): string {
    return DAY_DONE.merc
  },
}

/** The day's close's reminder switch, and what the phone shows each
 *  morning from tomorrow (reminder.ts). */
export const REMINDER = {
  get label(): string {
    return DAY_DONE.remind
  },
  get title(): string {
    return DAY_DONE.reminderTitle
  },
  get body(): string {
    return DAY_DONE.reminder
  },
  get refused(): string {
    return DAY_DONE.refused
  },
  get unavailable(): string {
    return DAY_DONE.unavailable
  },
  get failed(): string {
    return DAY_DONE.failed
  },
  get settings(): string {
    return ROOM_KIT.openSettings
  },
}

/** "Seventh orb lit: First rhythm take." */
export function orbLine(position: number, label: string): string {
  return countedLine(
    DAY_DONE_ENGLISH.orbLit,
    position,
    (place) => DAY_DONE.orbLit(place, { orb: label }),
    (place) => DAY_DONE.orbLitMany({ place, orb: label }),
  )
}
