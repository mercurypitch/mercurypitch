// ============================================================
// Plan copy: which words each of the plan's cards has
// ============================================================
//
// The approved mockup's tables and cards, except the guitar and piano
// "progress" cells (spec 5.1, corrected 20 Oct): the Start-here cell for each
// column and hardest part, the Play cards, and the words that more than one
// screen says. The words themselves stand in the plan's messages
// (plan-cards.messages.ts and plan-elsewhere.messages.ts), and build-plan.ts
// holds the rules that pick among them. A change of wording is made in the
// messages, on purpose, together with build-plan.test.ts, which pins every
// line.
//
// The tables are made once, as this file loads, so they keep no text: each
// cell is a function that reads its message when the card is drawn (`Words`).
// A string here would stay in the language the page was opened in.
//
// A Start-here cell names its stop as a plain string, and build-plan.ts reads
// the table as PlanDest names, so a name that is not a stop fails to compile
// there. This file imports messages and types only, so it cannot import a
// store.

import { LAUNCH_GIFT } from '@/lib/launch-gift.messages'
import { HOME_PLAN_CARD } from './home-plan-card.messages'
import { PLAN_ANSWERS } from './plan-answers.messages'
import { PLAN_CARDS } from './plan-cards.messages'
import { PLAN_ELSEWHERE } from './plan-elsewhere.messages'
import type { Instrument, Q3Id } from './questions'

/** A text as a card keeps it: read when it is drawn, in the page's language. */
export type Words = () => string

/** Sentences joined into one line, skipping the ones there are none of. */
export function joined(...sentences: (string | undefined)[]): string {
  return sentences.filter((s) => s !== undefined && s !== '').join(' ')
}

/** The hard parts that can decide Start here. "Something else" never does. */
export type HardPart = Exclude<Q3Id, 'other'>

/**
 * A Start-here card before the person's words: where, the first job, why.
 * `Dest` names the stop; build-plan.ts reads the table with it set to PlanDest.
 */
export type StartCell<Dest extends string = string> = readonly [
  dest: Dest,
  title: Words,
  why: Words,
]

/** One column of the table: a cell for each hardest part it offers, and one for none. */
export type StartRow<Dest extends string = string> = Partial<
  Record<HardPart, StartCell<Dest>>
> & { none: StartCell<Dest> }

/** The Ascent's cell is the same in every column that reaches it. */
const CLIMB = [
  'ascent',
  () => PLAN_CARDS.climb,
  () => PLAN_CARDS.climbWhy,
] as const

/**
 * Start here: the first hard part decides, by column. Every cell is a shipped
 * web surface. Guitar and piano "progress" are not the mockup's cells: they
 * lead to the Night, which scores a song, because Progress counts voice runs
 * only (run-kinds.ts).
 */
export const START = {
  singing: {
    time: [
      'homeSession',
      () => PLAN_CARDS.session,
      () => PLAN_CARDS.sessionWhy,
    ],
    progress: ['sing', () => PLAN_CARDS.oneTake, () => PLAN_CARDS.oneTakeWhy],
    what: CLIMB,
    tune: ['sing', () => PLAN_CARDS.pitchLine, () => PLAN_CARDS.pitchLineWhy],
    setup: [
      'sing',
      () => PLAN_CARDS.tapAndSing,
      () => PLAN_CARDS.tapAndSingWhy,
    ],
    shy: ['sing', () => PLAN_CARDS.onlyYou, () => PLAN_ANSWERS.shyReply],
    none: ['sing', () => PLAN_CARDS.oneNote, () => PLAN_CARDS.oneNoteWhy],
  },
  guitar: {
    time: ['guitar', () => PLAN_CARDS.playAlong, () => PLAN_CARDS.oneSongWhy],
    progress: [
      'guitarNight',
      () => PLAN_CARDS.songThrough,
      () => PLAN_CARDS.scoresSongs('guitar'),
    ],
    what: CLIMB,
    tempo: [
      'guitarNight',
      () => PLAN_CARDS.songThrough,
      () => PLAN_CARDS.playsWithYou('guitar'),
    ],
    setup: ['guitar', () => PLAN_CARDS.loadSong, () => PLAN_CARDS.loadSongWhy],
    alone: [
      'guitarNight',
      () => PLAN_CARDS.backingBand,
      () => PLAN_CARDS.bandBehind('guitar'),
    ],
    none: ['guitar', () => PLAN_CARDS.playAlong, () => PLAN_CARDS.likeWhy],
  },
  piano: {
    time: ['piano', () => PLAN_CARDS.fallingNotes, () => PLAN_CARDS.oneSongWhy],
    progress: [
      'pianoNight',
      () => PLAN_CARDS.songThrough,
      () => PLAN_CARDS.scoresSongs('piano'),
    ],
    what: CLIMB,
    tempo: [
      'pianoNight',
      () => PLAN_CARDS.songThrough,
      () => PLAN_CARDS.playsWithYou('piano'),
    ],
    setup: ['piano', () => PLAN_CARDS.loadSong, () => PLAN_CARDS.loadSongWhy],
    alone: [
      'pianoNight',
      () => PLAN_CARDS.backingBand,
      () => PLAN_CARDS.bandBehind('piano'),
    ],
    none: ['piano', () => PLAN_CARDS.fallingNotes, () => PLAN_CARDS.likeWhy],
  },
  ear: {
    time: [
      'earLab',
      () => PLAN_CARDS.regulation,
      () => PLAN_CARDS.regulationWhy,
    ],
    progress: ['earLab', () => PLAN_CARDS.index, () => PLAN_CARDS.indexWhy],
    what: ['earLab', () => PLAN_CARDS.earPath, () => PLAN_CARDS.earPathWhy],
    difference: [
      'earLab',
      () => PLAN_CARDS.oneDrill,
      () => PLAN_CARDS.oneDrillWhy,
    ],
    setup: [
      'earLab',
      () => PLAN_CARDS.drillOneTap,
      () => PLAN_CARDS.drillOneTapWhy,
    ],
    alone: [
      'earLab',
      () => PLAN_CARDS.shortDrill,
      () => PLAN_CARDS.shortDrillWhy,
    ],
    none: ['earLab', () => PLAN_CARDS.oneDrill, () => PLAN_CARDS.firstDrillWhy],
  },
} as const satisfies Readonly<Record<Instrument, StartRow>>

/**
 * What each kind of stop is called over its room: on the plan's cards and in
 * Home's card, which both read it from here. Keyed by the literal union, not
 * by PlanStop['kind'], so this file keeps importing types from questions.ts
 * only and no cycle with build-plan.ts appears.
 */
export const KICKER: Readonly<
  Record<'start' | 'after' | 'learn' | 'play', string>
> = {
  get start() {
    return PLAN_CARDS.start
  },
  get after() {
    return PLAN_CARDS.after
  },
  get learn() {
    return PLAN_CARDS.learn
  },
  get play() {
    return PLAN_CARDS.play
  },
}

// ── Where the plan lives ───────────────────────────────────────────────

/**
 * The words that say where the plan is once Home's card is hidden, and the
 * ways back to it. They go to the owner's copy pass together, so every screen
 * that says them reads them here, together.
 */
export const PLAN_PLACES = {
  /** The way back to the four questions, on the answers given: on the plan screen, Home's card and Settings. */
  get changeAnswers() {
    return PLAN_ELSEWHERE.changeAnswers
  },
  /** The toast the card's X raises: where the plan still is. */
  get offHome() {
    return PLAN_ELSEWHERE.offHome
  },
  /** The toast's action, which puts the card back. */
  get undo() {
    return PLAN_ELSEWHERE.undo
  },
  /** Settings' section, in the General tab: the title of Home's card. */
  get title() {
    return HOME_PLAN_CARD.title
  },
  /** Its line, with an answered plan. */
  get answeredLine() {
    return PLAN_ELSEWHERE.fromAnswers
  },
  /** Opens the plan, as the Guide's row does. */
  get seePlan() {
    return PLAN_ELSEWHERE.seePlan
  },
  /** Clears the hide, while Home's card is hidden and would otherwise show. */
  get showOnHome() {
    return PLAN_ELSEWHERE.showOnHome
  },
  /** Its line, with no answered plan. */
  get askLine() {
    return PLAN_ELSEWHERE.noPlanYet
  },
  /** Opens the four taps, as the skipper's card's Start does. */
  get answer() {
    return PLAN_ELSEWHERE.answerThem
  },
}

// ── Play ───────────────────────────────────────────────────────────────

/** What in the answers asked for a Night or Jam. */
export type PlayTrigger =
  | 'song'
  | 'audition'
  | 'together'
  | 'alone'
  | 'fun'
  | 'along'

/** A Play card's title and its reason. */
export type PlayCopy = readonly [title: Words, why: Words]

/** Jam's card, the one Play card that is not a Night. */
export const JAM_COPY: PlayCopy = [
  () => PLAN_CARDS.withFriend,
  () => PLAN_CARDS.withFriendWhy,
]

/** Karaoke Night's card: a rehearsal, a song, or just singing along. */
export function karaokeCopy(trigger: PlayTrigger): PlayCopy {
  if (trigger === 'audition') {
    return [() => PLAN_CARDS.rehearse, () => PLAN_CARDS.rehearseWhy]
  }
  if (trigger === 'song') {
    return [
      () => PLAN_CARDS.yourSong,
      () => joined(PLAN_CARDS.towardSong, PLAN_CARDS.yourSongWhy),
    ]
  }
  // The gift of free songs gives the same reason, in the same words.
  return [() => PLAN_CARDS.singAlong, () => LAUNCH_GIFT.body]
}

/** Guitar Night's or Piano Night's card. */
export function nightCopy(
  trigger: PlayTrigger,
  night: 'guitar' | 'piano',
): PlayCopy {
  if (trigger === 'audition') {
    return [() => PLAN_CARDS.rehearseBand, () => PLAN_CARDS.rehearseBandWhy]
  }
  const title: Words = () => PLAN_CARDS.backingBand
  if (trigger === 'song') {
    return [
      title,
      () => joined(PLAN_CARDS.towardSong, PLAN_CARDS.givesBand(night)),
    ]
  }
  if (trigger === 'alone') {
    return [
      title,
      () => joined(PLAN_CARDS.said('alone'), PLAN_CARDS.bandBehind(night)),
    ]
  }
  return [title, () => PLAN_CARDS.bandAndScore(night)]
}
