// ============================================================
// The Ear Quiz's questions: what each asks, its right answer and its sound
// ============================================================
//
// Every question is one of the Ear Lab's: Hairline's two tones, the Grid's
// six clicks (grid-pattern.ts), Span's tune (changed-tune.ts). The score is
// what plays and what lights, in ms from its start, so one clock can run
// both. Sounds that must be on time to the millisecond, the clicks, are
// given apart: the audio clock plays those (quiz-audio.ts).
//
// Pure.

import type { ChangedTune } from './changed-tune'
import { changedTune } from './changed-tune'
import type { GridPattern } from './grid-pattern'
import { generateGridPattern, GRID_ANSWER_POSITIONS, GRID_CLICKS, GRID_IOI_S, } from './grid-pattern'
import { roveRootMidi } from './item-bank'
import { phraseMidis } from './phrase'
import type { RoundId } from './quiz-rounds'
import { CLICKS } from './quiz-rounds'

export type QuizQuestion =
  | {
      readonly round: 'tones'
      readonly cents: number
      /** The two pitches as MIDI numbers, fractions and all. */
      readonly midis: readonly [number, number]
    }
  | { readonly round: 'clicks'; readonly pattern: GridPattern }
  | {
      readonly round: 'tune'
      readonly tune: ChangedTune
      readonly root: number
    }

/** A moment in a question's sound: what lights, and a note if one starts. */
export interface Cue {
  /** Ms from the start of the sound. */
  readonly at: number
  /** The tone, click or note lit from here, from 1. 0: none. */
  readonly lit: number
  /** Which playing it belongs to. Only a tune has a second, and the rest
   *  before it counts as its start. */
  readonly pass: 1 | 2
  readonly note?: { readonly midi: number; readonly ms: number }
}

export interface SoundScore {
  readonly cues: readonly Cue[]
  /** The clicks, in seconds from the start of the sound. */
  readonly clicks: readonly number[]
  /** When the sound is over and the answer is due, in ms. */
  readonly over: number
}

/** The lowest first tone is A3; it roves two octaves up from there. */
const LOWEST_TONE = 57
const TONE_MS = 500
const TONE_GAP_MS = 220

/** Silence before the first click, so it is not lost to a waking speaker. */
const CLICK_LEAD_S = 0.2
/** From the sixth beat to the pads: the widest slip asked, and its click's
 *  ring. Counted from the beat and not from the click, or a wait that is short
 *  or long says the sixth was early or late. */
const CLICK_TAIL_MS = CLICKS.max + 200

const NOTE_MS = 340
const NOTE_GAP_MS = 110
/** Between the tune's two playings. */
const TUNE_REST_MS = 800

/** The note a tune may not move: the one the last two tunes both moved. An
 *  even pick moves the same one three times running in about one round of ten,
 *  and a player takes that for a fault. Two tones and six clicks have fewer
 *  answers, and their readings count on each being as likely as the others
 *  (quick-read.ts), so chance has its way there. */
function movedTwice(asked: readonly QuizQuestion[]): number | null {
  const [before, last] = asked.slice(-2)
  if (before?.round !== 'tune' || last?.round !== 'tune') return null
  return before.tune.changed === last.tune.changed ? last.tune.changed : null
}

export function makeQuestion(
  round: RoundId,
  size: number,
  random: () => number = Math.random,
  /** The round's questions before this one, in the order they were asked. */
  asked: readonly QuizQuestion[] = [],
): QuizQuestion {
  if (round === 'clicks') {
    return { round, pattern: generateGridPattern(size, random) }
  }
  if (round === 'tune') {
    return {
      round,
      tune: changedTune(size, random, movedTwice(asked)),
      root: roveRootMidi(random),
    }
  }
  const lower = LOWEST_TONE + random() * 24
  const higher = lower + size / 100
  return {
    round,
    cents: size,
    midis: random() < 0.5 ? [higher, lower] : [lower, higher],
  }
}

/** What the pads offer, as the instrument numbers it. */
export function choicesOf(question: QuizQuestion): readonly number[] {
  switch (question.round) {
    case 'tones':
      return [1, 2]
    case 'clicks':
      return GRID_ANSWER_POSITIONS.map((index) => index + 1)
    case 'tune':
      return question.tune.first.map((_, i) => i + 1)
  }
}

/** The index of the right one among `choicesOf`. */
export function rightChoice(question: QuizQuestion): number {
  switch (question.round) {
    case 'tones':
      return question.midis[0] > question.midis[1] ? 0 : 1
    case 'clicks':
      return GRID_ANSWER_POSITIONS.findIndex(
        (index) => index === question.pattern.displacedIndex,
      )
    case 'tune':
      return question.tune.changed
  }
}

/** Notes one after another from `from` ms, each lit as it sounds. */
function notesFrom(
  from: number,
  midis: readonly number[],
  ms: number,
  gap: number,
  pass: 1 | 2,
): Cue[] {
  return midis.map((midi, i) => ({
    at: from + i * (ms + gap),
    lit: i + 1,
    pass,
    note: { midi, ms },
  }))
}

function toneScore(midis: readonly [number, number]): SoundScore {
  const [first, second] = notesFrom(0, midis, TONE_MS, TONE_GAP_MS, 1)
  const over = second.at + TONE_MS
  return {
    cues: [
      first,
      { at: TONE_MS, lit: 0, pass: 1 },
      second,
      { at: over, lit: 0, pass: 1 },
    ],
    clicks: [],
    over,
  }
}

function clickScore(pattern: GridPattern): SoundScore {
  const onTheBeat = Array.from({ length: GRID_CLICKS }, (_, i) => ({
    at: Math.round((CLICK_LEAD_S + i * GRID_IOI_S) * 1000),
    lit: i + 1,
    pass: 1 as const,
  }))
  const over = onTheBeat[GRID_CLICKS - 1].at + CLICK_TAIL_MS
  return {
    cues: [...onTheBeat, { at: over, lit: 0, pass: 1 }],
    clicks: pattern.clickTimes.map((at) => CLICK_LEAD_S + at),
    over,
  }
}

function tuneScore(tune: ChangedTune, root: number): SoundScore {
  const lasts = tune.first.length * (NOTE_MS + NOTE_GAP_MS) - NOTE_GAP_MS
  const again = lasts + TUNE_REST_MS
  const over = again + lasts
  const play = (from: number, degrees: readonly number[], pass: 1 | 2): Cue[] =>
    notesFrom(from, phraseMidis(root, degrees), NOTE_MS, NOTE_GAP_MS, pass)
  return {
    cues: [
      ...play(0, tune.first, 1),
      { at: lasts, lit: 0, pass: 2 },
      ...play(again, tune.second, 2),
      { at: over, lit: 0, pass: 2 },
    ],
    clicks: [],
    over,
  }
}

export function scoreOfSound(question: QuizQuestion): SoundScore {
  switch (question.round) {
    case 'tones':
      return toneScore(question.midis)
    case 'clicks':
      return clickScore(question.pattern)
    case 'tune':
      return tuneScore(question.tune, question.root)
  }
}
