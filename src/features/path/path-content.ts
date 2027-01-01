// ============================================================
// The Ascent — guided-path content (data, not code)
// ============================================================
//
// One path = an ordered list of themed weeks (the celestial orbs). Each
// week binds the in-app exercises its daily sessions should favour, plus
// its goals, by id, and curated external resources. The 7-theme
// cycle follows standard vocal pedagogy (SOVT warm-ups first, tone &
// vibrato last, a recovery week to close) — see the guided-path plan.
//
// What a week says to a singer is in path-weeks.messages.ts, by its theme,
// and is read where it is drawn: these weeks are made once, as the app
// starts, and words in them would stay in one language.
//
// Resource links are curated by hand (official uploads only) in the
// content pass; an empty list simply hides the section in the UI.

import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { EXERCISE_ARPEGGIO_JUMPER, EXERCISE_CALL_RESPONSE, EXERCISE_DRONE_INTONATION, EXERCISE_DYNAMIC_SWELL, EXERCISE_INTERVAL_TRAINER, EXERCISE_LONG_NOTE, EXERCISE_MIRROR_MELODY, EXERCISE_PITCH_HOLD, EXERCISE_SCALE_RUNNER, EXERCISE_SIGHT_SINGING, EXERCISE_SIREN, EXERCISE_SLIDE, EXERCISE_STACCATO, EXERCISE_VIBRATO, } from '@/lib/domain/exercise-contracts'
import type { PathGoal } from './path-weeks.messages'

export type WeekTheme =
  | 'foundations'
  | 'breath'
  | 'range'
  | 'ear'
  | 'agility'
  | 'tone'
  | 'recovery'

export interface ResourceLink {
  title: string
  url: string
  author: string
  kind: 'video' | 'article'
  minutes?: number
}

export interface PathWeek {
  /** 1-based node position on the path. */
  order: number
  theme: WeekTheme
  /** The week's title and subtitle in English, for the page that edits the
   *  Ascent and for the songs Jam makes out of a week. */
  title: string
  subtitle: string
  /** Concrete outcomes for the week. */
  goals: PathGoal[]
  /** In-app drills this week's daily sessions favour. */
  exercises: ExerciseType[]
  /**
   * Ear Lab drill ids this week also points at (`src/lib/ear/drills.ts`).
   *
   * Kept separate from `exercises` on purpose: the Ear Lab owns its own
   * catalogue and its drills are deliberately not members of the vocal
   * `ExerciseType` union, so the two progression systems stay untangled.
   * The week card renders these as their own chips.
   */
  earDrills?: string[]
  /** Authored pitch-loop patterns launched in the Zen practice stage. */
  zenExercises?: string[]
  /** Warm-up pattern the guided warmup should use this week. */
  warmupPattern?: string
  /** Curated external links (official uploads only). */
  resources: ResourceLink[]
}

export const ASCENT_ID = 'ascent-foundations'
export const ASCENT_NAME = 'The Ascent'
export const DAYS_PER_WEEK = 7

export const ASCENT_WEEKS: PathWeek[] = [
  {
    order: 1,
    theme: 'foundations',
    title: 'Find Your Instrument',
    subtitle: 'Foundations',
    goals: ['warm-up-daily', 'steady-note', 'feel-easy'],
    exercises: [EXERCISE_LONG_NOTE, EXERCISE_PITCH_HOLD, EXERCISE_SIREN],
    zenExercises: ['ng-five-tone', 'major-scale-ascending'],
    warmupPattern: 'lip-trill',
    resources: [
      {
        title: 'Easy Vocal Warm-Up',
        url: 'https://www.youtube.com/watch?v=UytojhIHRNA',
        author: 'Saher Galt',
        kind: 'video',
        minutes: 15,
      },
      {
        title: 'Daily Vocal Warm-Up Exercises',
        url: 'https://www.youtube.com/watch?v=YkXHQJc9L6s',
        author: 'Ken Tamplin Vocal Academy',
        kind: 'video',
        minutes: 8,
      },
    ],
  },
  {
    order: 2,
    theme: 'breath',
    title: 'Breath & Power',
    subtitle: 'Dynamics',
    goals: ['swell-one-breath', 'steady-pitch', 'longer-exhales'],
    exercises: [EXERCISE_DYNAMIC_SWELL, EXERCISE_LONG_NOTE, EXERCISE_SIREN],
    zenExercises: ['mah-meh-mee-moh-moo'],
    warmupPattern: 'sirens',
    resources: [
      {
        title: "Appoggio Breathing: Breath Support's Gold Standard",
        url: 'https://www.youtube.com/watch?v=oDrhkt8KIA4',
        author: 'New York Vocal Coaching',
        kind: 'video',
        minutes: 13,
      },
      {
        title: 'Better Breath Support (Aretha Franklin cues)',
        url: 'https://www.youtube.com/watch?v=xen8frkK6ok',
        author: 'Chris Liepe',
        kind: 'video',
        minutes: 14,
      },
    ],
  },
  {
    order: 3,
    theme: 'range',
    title: 'Reach New Notes',
    subtitle: 'Range',
    goals: ['glide-past-top', 'octave-leaps', 'one-new-note'],
    exercises: [EXERCISE_SIREN, EXERCISE_ARPEGGIO_JUMPER, EXERCISE_SLIDE],
    zenExercises: ['noo-siren', 'octave-repeat-nay'],
    warmupPattern: 'sirens',
    resources: [
      {
        title: 'Stop Straining on High Notes: 4 Exercises',
        url: 'https://www.youtube.com/watch?v=ak8P55m3rfw',
        author: 'Ramsey Voice Studio',
        kind: 'video',
        minutes: 24,
      },
      {
        title: 'Improve Your Vocal Range: Sing High Notes',
        url: 'https://www.youtube.com/watch?v=OKwWqNY687Y',
        author: 'Ken Tamplin Vocal Academy',
        kind: 'video',
        minutes: 7,
      },
    ],
  },
  {
    order: 4,
    theme: 'ear',
    title: 'Tuning & Ear',
    subtitle: 'Ear Training',
    goals: ['sing-back', 'against-drone', 'echo-phrases', 'two-calibrations'],
    exercises: [
      EXERCISE_INTERVAL_TRAINER,
      EXERCISE_CALL_RESPONSE,
      EXERCISE_DRONE_INTONATION,
      EXERCISE_MIRROR_MELODY,
    ],
    // The measured half of the week: Hairline is intonation in cents,
    // Home is the functional hearing the singing drills lean on, and
    // Leap is the interval vocabulary behind both.
    earDrills: ['hairline', 'home', 'leap'],
    zenExercises: ['major-scale-ascending'],
    warmupPattern: 'ascending-scale',
    resources: [
      {
        title: 'Identify Musical Intervals by Ear',
        url: 'https://www.youtube.com/watch?v=EBUJ0EJLrLU',
        author: 'Saher Galt',
        kind: 'video',
        minutes: 17,
      },
      {
        title: 'How to Fix Singing Out of Tune',
        url: 'https://www.youtube.com/watch?v=l3K-GrrtRyY',
        author: "Dr Dan's Voice Essentials",
        kind: 'video',
        minutes: 7,
      },
    ],
  },
  {
    order: 5,
    theme: 'agility',
    title: 'Flexibility & Runs',
    subtitle: 'Agility',
    goals: ['five-note-scale', 'short-staccato', 'two-patterns'],
    exercises: [
      EXERCISE_SCALE_RUNNER,
      EXERCISE_STACCATO,
      EXERCISE_ARPEGGIO_JUMPER,
    ],
    zenExercises: ['three-note-run'],
    warmupPattern: 'five-tone-descending',
    resources: [
      {
        title: 'Pentatonic Vocal Runs: Extra Practice',
        url: 'https://www.youtube.com/watch?v=c49vW-SQ9fg',
        author: 'Saher Galt',
        kind: 'video',
        minutes: 8,
      },
      {
        title: 'Vocal Agility Exercise Duet',
        url: 'https://www.youtube.com/watch?v=NO3Iw6bvYsQ',
        author: 'Cheryl Porter',
        kind: 'video',
        minutes: 2,
      },
    ],
  },
  {
    order: 6,
    theme: 'tone',
    title: 'Tone & Vibrato',
    subtitle: 'Expression',
    goals: ['even-vibrato', 'bright-to-warm', 'finish-notes'],
    exercises: [EXERCISE_VIBRATO, EXERCISE_DYNAMIC_SWELL, EXERCISE_LONG_NOTE],
    zenExercises: ['mam-arpeggio', 'descending-nya'],
    warmupPattern: 'lip-trill',
    resources: [
      {
        title: 'The Only Way to Find Natural Vibrato',
        url: 'https://www.youtube.com/watch?v=_n0tKwZGfcQ',
        author: 'Chris Liepe',
        kind: 'video',
        minutes: 10,
      },
      {
        title: 'Develop Your Vibrato (From Scratch)',
        url: 'https://www.youtube.com/watch?v=qC8zvN-iz7g',
        author: 'Studio West',
        kind: 'video',
        minutes: 10,
      },
    ],
  },
  {
    order: 7,
    theme: 'recovery',
    title: 'Recovery',
    subtitle: 'The Gentle Week',
    goals: ['light-sessions', 'favorite-phrase', 'arrive-rested'],
    exercises: [
      EXERCISE_LONG_NOTE,
      EXERCISE_MIRROR_MELODY,
      EXERCISE_SIGHT_SINGING,
    ],
    warmupPattern: 'lip-trill',
    resources: [
      {
        title: '5-Minute Vocal Cool-Down',
        url: 'https://www.youtube.com/watch?v=8LKO13c28hU',
        author: "Dr Dan's Voice Essentials",
        kind: 'video',
        minutes: 5,
      },
      {
        title: "Victoria's Gentle Vocal Workout",
        url: 'https://www.youtube.com/watch?v=9ovNiUEJtbQ',
        author: 'Healthy Vocal Technique',
        kind: 'video',
        minutes: 14,
      },
    ],
  },
]

export function getWeek(order: number): PathWeek | undefined {
  return ASCENT_WEEKS.find((w) => w.order === order)
}
