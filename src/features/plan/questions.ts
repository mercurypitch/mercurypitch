// ============================================================
// Plan questions — the four questions and their options per instrument
// ============================================================
//
// What Merc asks after First Light: the instrument (Q1), what the person
// is working toward (Q2), what gets in the way (Q3) and what they have
// tried before (Q4). An option is a label, the person's own words, and a
// line, Merc's reply to the tap. The words stand in
// plan-answers.messages.ts, and are the approved mockup's, word for word;
// which of them an option has is decided here.
//
// Four things are easy to break:
//
// - The ids are what gets saved and counted as events, so an id is never
//   renamed. The labels and lines are the approved copy, and
//   questions.test.ts pins the ones that change with the instrument, so a
//   wording change is made on purpose, in both files.
// - An option reads its words each time they are asked for (`option`). The
//   lists are made once, here or in a screen's memo, so a label put into one
//   as a string would stay in the language it was made in.
// - "A bit of everything" and a skipped Q1 use the Singing column
//   (planColumn), but Q4 reads Q1 itself: "everything" sang or played
//   along, singing only sang.
// - This file is pure. The rules, the record and the events all read these
//   types, so it imports nothing from src/stores.
//
// questions.test.ts holds every label and line of every column to the copy
// rules: no em dash, and "practice", never "practise".

import { PLAN_ANSWERS } from './plan-answers.messages'

/** A column of the plan's rule tables: one per instrument. */
export type Instrument = 'singing' | 'guitar' | 'piano' | 'ear'

/** Q1: an instrument, or "A bit of everything". */
export type Q1Answer = Instrument | 'everything'

/** Q2: what the person is working toward. Ear training has five of its own. */
export type Q2Id =
  | 'song'
  | 'together'
  | 'audition'
  | 'basics'
  | 'fun'
  | 'tune'
  | 'intervals'
  | 'exam'
  | 'by_ear'
  | 'curious'

/** Q3: what gets in the way. Every column offers seven of these. */
export type Q3Id =
  | 'time'
  | 'progress'
  | 'what'
  | 'tune'
  | 'difference'
  | 'tempo'
  | 'setup'
  | 'shy'
  | 'alone'
  | 'other'

/** Q4: what the person has tried before. */
export type Q4Id = 'video' | 'teacher' | 'app' | 'along' | 'starting'

export type QuestionId = 'q1' | 'q2' | 'q3' | 'q4'

/** One tappable answer: the person's words, and Merc's reply to the tap. */
export interface PlanOption<Id extends string> {
  id: Id
  readonly label: string
  readonly line: string
}

/**
 * What the person has picked. `q3` and `q4` keep the order of the taps: the
 * plan starts from the first hardest part, and in Q4 the last tap decides
 * whether "Nothing yet" stays. The typed lines behind "Something else" and
 * "Another app" are not here on purpose; they live under PLAN_TEXT_KEY,
 * apart from the ids.
 */
export interface PlanChoices {
  q1: Q1Answer | null
  q2: Q2Id | null
  q3: Q3Id[]
  q4: Q4Id[]
}

/**
 * Nothing picked yet. Every caller shares it, so it is frozen, arrays
 * included: a write throws, and Solid's createStore copies a frozen seed
 * instead of writing into it. The type stays PlanChoices so it goes wherever
 * a choice does; spread it into a new object to change it.
 */
export const EMPTY_CHOICES: PlanChoices = Object.freeze({
  q1: null,
  q2: null,
  q3: Object.freeze<Q3Id[]>([]) as Q3Id[],
  q4: Object.freeze<Q4Id[]>([]) as Q4Id[],
})

/** How many things a person can say get in the way. */
export const Q3_MAX = 2

/** An answer, which reads its two texts when they are drawn. */
function option<Id extends string>(
  id: Id,
  label: () => string,
  line: () => string,
): PlanOption<Id> {
  return {
    id,
    get label() {
      return label()
    },
    get line() {
      return line()
    },
  }
}

/**
 * The answers to a question for each first answer, each answer made once: it
 * reads its words when it is drawn, so it stays as it was made. The list is a
 * new one every time, so one caller cannot change another's.
 */
function byFirstAnswer<Id extends string>(
  make: (q1: Q1Answer | null) => readonly PlanOption<Id>[],
): (q1: Q1Answer | null) => PlanOption<Id>[] {
  const made = new Map<Q1Answer | null, readonly PlanOption<Id>[]>()
  return (q1) => {
    const answers = made.get(q1) ?? make(q1)
    made.set(q1, answers)
    return [...answers]
  }
}

/** Q1's four cards, in the order they are shown. `art` is the card's painting. */
export const INSTRUMENTS: readonly (PlanOption<Instrument> & {
  art: string
})[] = [
  {
    id: 'singing',
    get label() {
      return PLAN_ANSWERS.singing
    },
    get line() {
      return PLAN_ANSWERS.singingReply
    },
    art: '/onboarding/plan/q1-singing.webp',
  },
  {
    id: 'guitar',
    get label() {
      return PLAN_ANSWERS.guitar
    },
    get line() {
      return PLAN_ANSWERS.guitarReply
    },
    art: '/onboarding/plan/q1-guitar.webp',
  },
  {
    id: 'piano',
    get label() {
      return PLAN_ANSWERS.piano
    },
    get line() {
      return PLAN_ANSWERS.pianoReply
    },
    art: '/onboarding/plan/q1-piano.webp',
  },
  {
    id: 'ear',
    get label() {
      return PLAN_ANSWERS.ear
    },
    get line() {
      return PLAN_ANSWERS.earReply
    },
    art: '/onboarding/plan/q1-ear.webp',
  },
]

/** Q1's fifth answer. It has no column of its own: the plan starts with the voice. */
export const EVERYTHING: PlanOption<'everything'> = {
  id: 'everything',
  get label() {
    return PLAN_ANSWERS.everything
  },
  get line() {
    return PLAN_ANSWERS.everythingReply
  },
}

/**
 * What Merc says as each screen opens. `q1Returning` stands in for `q1` for
 * someone who has been here before, to whom the plan is the new thing.
 */
export const MERC_INTRO = {
  get q1() {
    return PLAN_ANSWERS.askFirst
  },
  get q1Returning() {
    return PLAN_ANSWERS.askFirstAgain
  },
  get q2() {
    return PLAN_ANSWERS.askSecond
  },
  get q3() {
    return PLAN_ANSWERS.askThird
  },
  get q4() {
    return PLAN_ANSWERS.askFourth
  },
  get plan() {
    return PLAN_ANSWERS.planMade
  },
}

/** Guitar and piano are played. The voice and the ear are not. */
function plays(q1: Q1Answer | null): boolean {
  return q1 === 'guitar' || q1 === 'piano'
}

/**
 * The column of the plan's rule tables a first answer reads from.
 * "A bit of everything" and a skipped Q1 both read the Singing column.
 */
export function planColumn(q1: Q1Answer | null): Instrument {
  return q1 === 'guitar' || q1 === 'piano' || q1 === 'ear' ? q1 : 'singing'
}

/** The words for a first answer, as the plan names it. A forbidden id reads as ''. */
export function q1Label(q1: Q1Answer): string {
  if (q1 === 'everything') return EVERYTHING.label
  return INSTRUMENTS.find((i) => i.id === q1)?.label ?? ''
}

/** Q2 for a first answer. Ear training has goals of its own; the rest share one list. */
export const q2Options = byFirstAnswer<Q2Id>((q1) => {
  if (q1 === 'ear') {
    return [
      option(
        'tune',
        () => PLAN_ANSWERS.inTune,
        () => PLAN_ANSWERS.inTuneReply,
      ),
      option(
        'intervals',
        () => PLAN_ANSWERS.intervals,
        () => PLAN_ANSWERS.intervalsReply,
      ),
      option(
        'exam',
        () => PLAN_ANSWERS.exam,
        () => PLAN_ANSWERS.examReply,
      ),
      option(
        'by_ear',
        () => PLAN_ANSWERS.byEar,
        () => PLAN_ANSWERS.byEarReply,
      ),
      option(
        'curious',
        () => PLAN_ANSWERS.curious,
        () => PLAN_ANSWERS.curiousReply,
      ),
    ]
  }
  return [
    option(
      'song',
      () => PLAN_ANSWERS.song,
      () => PLAN_ANSWERS.songReply,
    ),
    option(
      'together',
      () => (plays(q1) ? PLAN_ANSWERS.playTogether : PLAN_ANSWERS.singTogether),
      () => PLAN_ANSWERS.togetherReply,
    ),
    option(
      'audition',
      () => PLAN_ANSWERS.audition,
      () => PLAN_ANSWERS.auditionReply,
    ),
    option(
      'basics',
      () => PLAN_ANSWERS.basics,
      () => PLAN_ANSWERS.basicsReply,
    ),
    option(
      'fun',
      () => PLAN_ANSWERS.fun,
      () => PLAN_ANSWERS.funReply,
    ),
  ]
})

/** How Merc talks about a column: the guitar and the piano are both played. */
function mannerOf(column: Instrument): 'singing' | 'playing' | 'ear' {
  return column === 'singing' || column === 'ear' ? column : 'playing'
}

/** The hard part only this column has: pitch, telling sounds apart, the beat. */
function ownHardPart(column: Instrument): PlanOption<Q3Id> {
  if (column === 'singing') {
    return option(
      'tune',
      () => PLAN_ANSWERS.onPitch,
      () => PLAN_ANSWERS.onPitchReply,
    )
  }
  if (column === 'ear') {
    return option(
      'difference',
      () => PLAN_ANSWERS.difference,
      () => PLAN_ANSWERS.differenceReply,
    )
  }
  return option(
    'tempo',
    () => PLAN_ANSWERS.tempo,
    () => PLAN_ANSWERS.tempoReply,
  )
}

/** A singer may feel shy. Everyone else may practice alone. */
function companyPart(column: Instrument): PlanOption<Q3Id> {
  if (column === 'singing') {
    return option(
      'shy',
      () => PLAN_ANSWERS.shy,
      () => PLAN_ANSWERS.shyReply,
    )
  }
  return option(
    'alone',
    () => PLAN_ANSWERS.alone,
    () => PLAN_ANSWERS.aloneReply(column === 'ear' ? 'ear' : 'playing'),
  )
}

/** Q3 for a first answer: seven things that can get in the way. */
export const q3Options = byFirstAnswer<Q3Id>((q1) => {
  const column = planColumn(q1)
  return [
    option(
      'time',
      () => PLAN_ANSWERS.time,
      () => PLAN_ANSWERS.timeReply,
    ),
    option(
      'progress',
      () => PLAN_ANSWERS.better,
      () => PLAN_ANSWERS.betterReply(mannerOf(column)),
    ),
    option(
      'what',
      () => PLAN_ANSWERS.what,
      () => PLAN_ANSWERS.whatReply,
    ),
    ownHardPart(column),
    option(
      'setup',
      () => PLAN_ANSWERS.setup,
      () => PLAN_ANSWERS.setupReply(mannerOf(column)),
    ),
    companyPart(column),
    option(
      'other',
      () => PLAN_ANSWERS.other,
      () => PLAN_ANSWERS.otherReply,
    ),
  ]
})

/** What the sing-along answer says the person did: sang, played, or either. */
function alongAs(q1: Q1Answer | null): 'sang' | 'played' | 'either' {
  if (plays(q1)) return 'played'
  return q1 === 'ear' || q1 === 'everything' ? 'either' : 'sang'
}

/**
 * The Night Merc says they will like: theirs, or Karaoke Night. Ear training
 * has none, and hears something else.
 */
function nightFor(q1: Q1Answer | null): 'karaoke' | 'guitar' | 'piano' | 'ear' {
  return q1 === 'guitar' || q1 === 'piano' || q1 === 'ear' ? q1 : 'karaoke'
}

/** Q4 for a first answer: what the person has tried before. */
export const q4Options = byFirstAnswer<Q4Id>((q1) => [
  option(
    'video',
    () => PLAN_ANSWERS.video,
    () => PLAN_ANSWERS.videoReply,
  ),
  option(
    'teacher',
    () => PLAN_ANSWERS.teacher,
    () => PLAN_ANSWERS.teacherReply,
  ),
  option(
    'app',
    () => PLAN_ANSWERS.app,
    () => PLAN_ANSWERS.appReply,
  ),
  option(
    'along',
    () => PLAN_ANSWERS.along(alongAs(q1)),
    () => PLAN_ANSWERS.alongReply(nightFor(q1)),
  ),
  option(
    'starting',
    () => PLAN_ANSWERS.starting,
    () => PLAN_ANSWERS.startingReply(plays(q1) ? 'playing' : 'singing'),
  ),
])

/**
 * "Nothing yet" says there is nothing else to say, so it stands alone: the
 * last tap decides whether it or the rest stays.
 */
function settleQ4(picks: Q4Id[]): Q4Id[] {
  return picks[picks.length - 1] === 'starting'
    ? ['starting']
    : picks.filter((id) => id !== 'starting')
}

/** A pick counts once, at the tap that first made it. */
function unique<T>(picks: T[]): T[] {
  return [...new Set(picks)]
}

/**
 * Settles the picks after a change. A new first answer changes what Q2 and
 * Q3 offer, so a pick that is no longer offered is dropped, and Q3 keeps the
 * first two that remain, in tap order. A pick repeated in Q3 or Q4 counts
 * once, so it cannot take both Q3 slots. "Nothing yet" stands alone in Q4.
 * Returns new arrays and leaves its argument as it was.
 */
export function pruneChoices(c: PlanChoices): PlanChoices {
  const offered = q3Options(c.q1).map((o) => o.id)
  const goalStays = c.q2 !== null && q2Options(c.q1).some((o) => o.id === c.q2)
  return {
    q1: c.q1,
    q2: goalStays ? c.q2 : null,
    q3: unique(c.q3)
      .filter((id) => offered.includes(id))
      .slice(0, Q3_MAX),
    q4: settleQ4(unique(c.q4)),
  }
}
