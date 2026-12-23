// ============================================================
// Season 1 map — the lessons, their topics and what each builds on
// ============================================================
//
// Pure data and graph helpers, no DOM. The explorer's graph, its phone list
// and every card read these lists. EDGES is CURRICULUM § 3.3's prerequisite
// table, which already leaves out every edge implied through another
// prerequisite: "Builds on" names only the direct links, and the path
// helpers walk the rest.
//
// Practise links are same-origin and carry the lesson that sent the viewer
// (`?lesson=01`, before any hash route), so the app can tell where a session
// came from. The printed address (`addr`) stays the public one.
//
// A lesson has a `page` once its document is written, and every build
// carries every lesson page. Whether it is live is publish.ts's to say: a
// lesson the admin console holds back, or a draft (drafts.ts) where its
// environment holds drafts back, is coming later, exactly as a lesson with
// no page yet. So nothing here reads the build: the site worker reads this
// file as the pages do (src/lesson-gate.ts), and each page takes the season
// as its state shows it (page-state.ts `pageLessons`). Where a lesson
// stands for a viewer (done, in progress, up next) is lesson-state.ts's to
// say. A film is published once its sources are set in films.ts, which
// every entry's `film` reads, and only a published film ever offers "Watch
// the episode".
//
// Some fields are the team's and never drawn on a lesson page: the drill a
// practise link still needs (`pr.needs`), why a lesson has no drill
// (`pr.none`), a film that is made but not published
// (`film: 'production'`) and a film's running time (`len`). They stay here
// for the team and the admin console. Two more of the team's fields are
// not here at all, since every lesson page downloads this file: a lesson's
// signature image and why a hook or tease variant exists. Both are in
// team-notes.ts, by lesson number, which only the admin console imports. A
// note on a practise link (`pr.link.note`) is printed on the card, so it
// speaks to the learner: "then tap Scale Runner", never what the drill
// still lacks.
//
// A lesson's `hook` is its default hook, which its page's title and its
// documents quote. Its alternative hooks, its tease (the line the lesson
// before it draws above that hook) and the tease's alternatives are
// lesson-copy.ts's: LESSONS gives each entry its lesson's copy from there,
// and the page state picks among them (publish.ts `seasonFor`).

import type { FilmState } from './films'
import { filmState } from './films'
import type { CuriosityCopy } from './lesson-copy'
import { LESSON_COPY, SEASON_END } from './lesson-copy'

export const TOPICS: Readonly<Record<string, string>> = {
  T01: 'Sound and pitch: vibration, frequency, hertz; high is not loud',
  T02: 'Octave and octave equivalence; seven letter names; octave numbers',
  T03: 'Twelve notes: semitones, tones, sharps and flats, keyboard',
  T04: 'Cents and "in tune"',
  T05: 'Pulse, beat and tempo',
  T06: 'Metre and bars; downbeat; backbeat',
  T09: 'Major scale; tonic as home',
  T10: 'Scale degrees and movable do',
  T11: 'Melody: contour, steps and leaps, transposition',
  T12: 'Intervals by size and by sound',
  T14: 'Major and minor third; major and minor triads by ear',
  T15: 'Minor scales (natural, in Season 1)',
  T19: 'Triads: major, minor, diminished, augmented',
  T20: 'Diatonic chords, Roman numerals, function',
  T21: 'Common progressions',
  T22: 'Phrases and cadences (light)',
  T28: 'Timbre, harmonics, overtones; spectrum',
  S01: 'How the voice makes pitch; vocal health basics',
  S02: 'Posture, alignment, tension release',
  S03: 'Breath: low, quiet inhale; managed exhale',
  S04: 'Onset and offset',
  S05: 'Pitch matching; octave counts',
  S06: 'Steady tone',
  S07: 'Glides, sirens, lip trills, "ng"',
  S08: 'Range and comfortable zone; voice types as labels',
  S09: 'Singing steps: five-note scales, then the octave',
  S10: 'Singing leaps: thirds, fifth, fourth, octave; arpeggios',
  S12: 'Registers: chest, head, falsetto; the break',
  S13: 'Resonance and brightness',
  S14: 'Vowels',
  S16: 'Legato and phrasing; breath planning',
  S17: 'Dynamics without pushing: messa di voce',
}

export type TopicId = string // the benchmark's: each season names its own (Season.topics)

/** Theory above, voice below; the trailer and the finale sit between them. */
export type Lane = 'theory' | 'voice' | 'both'

/** Where a lesson sends the viewer to practise, as its CURRICULUM card gives it. */
export interface Practise {
  /** A drill that exists today. */
  readonly link?: {
    /** Same-origin, carrying `?lesson=NN`. */
    readonly href: string
    /** The address as the card prints it. */
    readonly addr: string
    readonly label: string
    /** Printed after the label, in the learner's words: what to tap, or what the drill does. */
    readonly note?: string
  }
  /** The deep link the lesson's own drill still needs. Admin only, never drawn on a lesson page. */
  readonly needs?: string
  /** Why the lesson has no drill at all. Admin only, never drawn on a lesson page. */
  readonly none?: string
}

export interface Lesson extends CuriosityCopy {
  /** 0 is the trailer; LESSONS[n].n === n. */
  readonly n: number
  readonly lane: Lane
  readonly kind?: 'Trailer'
  readonly title: string
  /** The name on the map and in the links between cards. */
  readonly short: string
  readonly topics: readonly TopicId[]
  /** Its page's reading time in minutes, as its hero says; only a lesson with a page has one. */
  readonly minutes?: number
  /**
   * Its film's running time as made ("5:36"), or as planned for the
   * trailer. Admin only: a card shows a film's length only once that film
   * plays on its page, which reports it (explorer.ts `setLength`).
   */
  readonly len?: string
  /** Its own page on this site, once it is written: `/learn/01`. Live only where published (publish.ts). */
  readonly page?: string
  /**
   * Its film, from films.ts: 'published' once its sources are set there,
   * so it plays on its page and its card offers "Watch the episode";
   * 'production' while it is made but not uploaded, which is the team's and
   * never drawn on a lesson page. Absent while there is no film.
   */
  readonly film?: FilmState
  /** The question the lesson opens with: its default hook, variant id 'default' (lesson-copy.ts). */
  readonly hook: string
  readonly pr: Practise
  /** The figure beside its card; 'poster' shows the poster its page hands the explorer, 'rhythm' four quarter notes over four pads, 'pads' six pads in a row. */
  readonly fig?: 'poster' | 'metronome' | 'chladni' | 'rhythm' | 'pads'
  /** The poster's alt text, for a card whose figure is the poster. */
  readonly posterAlt?: string
}

/** The season's entries as written here, before each takes its lesson's copy. */
const ENTRIES: readonly Lesson[] = [
  {
    n: 0,
    lane: 'both',
    kind: 'Trailer',
    title: 'Find your pitch',
    short: 'Trailer',
    topics: [],
    len: '2 to 3 min',
    hook: 'What if you could see every note you sing?',
    pr: { none: 'The trailer is the map; it has no drill of its own.' },
  },
  {
    n: 1,
    lane: 'theory',
    title: 'What is a note?',
    short: 'What is a note?',
    topics: ['T01', 'T02'],
    minutes: 8,
    len: '5:36',
    page: '/learn/01',
    film: filmState(1),
    hook: 'If 440 Hz shakes the air twice as fast as 220 Hz, why do musicians call them the same note?',
    pr: {
      link: {
        href: '/mirror?lesson=01',
        addr: 'mercurypitch.com/mirror',
        label: 'Voice Mirror',
        note: 'counts a match in any octave',
      },
    },
    fig: 'poster',
    posterAlt:
      'The title card: Find Your Pitch, Lesson 01, What is a note?, above a five-line staff',
  },
  {
    n: 2,
    lane: 'theory',
    title: 'Twelve notes',
    short: 'Twelve notes',
    topics: ['T03', 'T04'],
    minutes: 13,
    len: '7:19',
    page: '/learn/02',
    film: filmState(2),
    hook: 'Musicians only use seven letters, so where do the other five notes come from?',
    pr: {
      needs:
        'Ear Lab Leap with only minor and major 2nds (an ear-drill launch accepting a bank subset)',
      link: {
        href: '/ear-lab?lesson=02',
        addr: 'mercurypitch.com/ear-lab',
        label: 'Ear Lab',
        note: 'then tap Shape, then Leap',
      },
    },
    fig: 'poster',
    posterAlt:
      'The title card: Find Your Pitch, Lesson 02, Twelve notes, above a glowing five-line staff with a blue note, an orange note, a chrome bead and chrome notes, one of them sharp',
  },
  {
    n: 3,
    lane: 'voice',
    title: 'Match a note',
    short: 'Match a note',
    topics: ['S01', 'S05'],
    // Released on the owner's word on 7 November 2026, with its film.
    minutes: 16,
    len: '9:32',
    page: '/learn/03',
    film: filmState(3),
    hook: "Asked, most students said they couldn't copy a tune. What happened when researchers tested it?",
    pr: {
      needs: 'Pitch Hold (a slug)',
      link: {
        href: '/mirror?lesson=03',
        addr: 'mercurypitch.com/mirror',
        label: 'Voice Mirror',
      },
    },
    fig: 'poster',
    posterAlt:
      'The title card: Find Your Pitch, Lesson 03, Match a note, above a glowing five-line staff with a blue note, an orange note and chrome notes, one of them sharp',
  },
  {
    n: 4,
    lane: 'theory',
    title: 'The major scale and home',
    short: 'Major scale',
    topics: ['T09', 'T10'],
    // Released on the owner's word on 7 November 2026, with its film.
    minutes: 14,
    len: '9:11',
    page: '/learn/04',
    film: filmState(4),
    hook: 'Why does do-re-mi sound finished when it lands on do, and restless when it stops on ti?',
    pr: {
      needs: 'Scale Runner at a beginner tempo (a data-only slug)',
      link: {
        href: '/pitch-training?lesson=04',
        addr: 'mercurypitch.com/pitch-training',
        label: 'Exercises',
        note: 'then tap Scale Runner',
      },
    },
    fig: 'poster',
    posterAlt:
      'The title card: Find Your Pitch, Lesson 04, The major scale and home, above a glowing five-line staff with a blue note, an orange note, a chrome bead and chrome notes, one of them sharp',
  },
  {
    n: 5,
    lane: 'voice',
    title: 'Breath and a steady note',
    short: 'Steady note',
    topics: ['S02', 'S03', 'S04', 'S06'],
    // A draft until its sign-off (drafts.ts): built in every mode, and live
    // where the page state publishes it (publish.ts).
    minutes: 18,
    page: '/learn/05',
    hook: "Singers are told to “support” a long note. If that doesn't mean pushing, what keeps it steady?",
    pr: {
      needs: 'Long Note with a fixed 10 or 15 s length (durationSec)',
      link: {
        href: '/mirror?lesson=05',
        addr: 'mercurypitch.com/mirror',
        label: 'Voice Mirror',
        note: 'its Hold: a comfortable note, held steady',
      },
    },
  },
  {
    n: 6,
    lane: 'theory',
    title: 'Intervals: the distance between notes',
    short: 'Intervals',
    topics: ['T11', 'T12'],
    // A draft until the owner's review and the vocal coach's look at Sing it (drafts.ts).
    minutes: 17,
    page: '/learn/06',
    hook: 'Why can you start ‘Twinkle, Twinkle’ on any note and it is still the same tune?',
    pr: {
      needs:
        'Interval Trainer with the anchored intervals (the intervals launch field)',
      link: {
        href: '/ear-lab?lesson=06',
        addr: 'mercurypitch.com/ear-lab',
        label: 'Ear Lab',
        note: 'then tap Shape, then Leap to name them',
      },
    },
  },
  {
    n: 7,
    lane: 'voice',
    title: 'Slides, sirens and your range',
    short: 'Your range',
    topics: ['S07', 'S08'],
    // A draft until the owner's review and the vocal coach's sign-off (drafts.ts).
    minutes: 16,
    page: '/learn/07',
    hook: 'Why is your comfortable middle worth more than your highest note?',
    pr: {
      link: {
        href: '/vocal-range-test?lesson=07',
        addr: 'mercurypitch.com/vocal-range-test',
        label: 'Vocal Range Test',
      },
    },
  },
  {
    n: 8,
    lane: 'theory',
    title: 'Beat, tempo and the backbeat',
    short: 'Beat and tempo',
    topics: ['T05', 'T06'],
    // A draft until its sign-off (drafts.ts), as Lesson 5 is, with its film.
    // Its card keeps the metronome, which every lesson's map draws; a poster
    // shows only where the page hands it over.
    minutes: 16,
    len: '9:58',
    page: '/learn/08',
    film: filmState(8),
    hook: 'Why does the same song feel different when you clap on 2 and 4 instead of 1 and 3?',
    pr: {
      needs: 'Ear Lab Time (an ear-drill link)',
      // the Learn panel's address, which opens First Pocket on a phone too
      link: {
        href: '/drum-night?drawer=learn&lesson=08',
        addr: 'mercurypitch.com/drum-night?drawer=learn',
        label: 'Drum Night',
        note: 'then press Play First Pocket',
      },
    },
    fig: 'metronome',
  },
  {
    n: 9,
    lane: 'voice',
    title: 'Landing a leap',
    short: 'Landing a leap',
    topics: ['S09', 'S10'],
    // A draft until its sign-off (drafts.ts), as Lesson 5 is, with its film.
    minutes: 16,
    len: '7:44',
    page: '/learn/09',
    film: filmState(9),
    hook: 'How do you land a note you have to leap to?',
    pr: {
      needs: 'Interval Trainer (sing) and Arpeggio Jumper',
      link: {
        href: '/pitch-training?lesson=09',
        addr: 'mercurypitch.com/pitch-training',
        label: 'Exercises',
        note: 'then tap Arpeggio Jumper',
      },
    },
  },
  {
    n: 10,
    lane: 'theory',
    title: 'Major and minor',
    short: 'Major and minor',
    topics: ['T14', 'T15', 'T19'],
    // A draft until its sign-off (drafts.ts), as Lesson 5 is.
    minutes: 17,
    page: '/learn/10',
    hook: 'Which single note turns a major chord into a minor one?',
    pr: {
      needs: 'Drone Intonation and Ear Lab Stack',
      link: {
        href: '/ear-lab?lesson=10',
        addr: 'mercurypitch.com/ear-lab',
        label: 'Ear Lab',
        note: 'then tap Color, then Stack',
      },
    },
  },
  {
    n: 11,
    lane: 'voice',
    title: 'Registers and the break',
    short: 'Registers',
    topics: ['S12'],
    // A draft until its sign-off (drafts.ts), as Lesson 5 is.
    minutes: 16,
    page: '/learn/11',
    hook: 'Why does your voice sometimes flip as you slide up?',
    pr: {
      needs: 'siren and slide drills',
      link: {
        href: '/pitch-training?lesson=11',
        addr: 'mercurypitch.com/pitch-training',
        label: 'Exercises',
        note: 'then tap Siren / Range Explorer',
      },
    },
  },
  {
    n: 12,
    lane: 'theory',
    title: 'Chords and the four-chord song',
    short: 'Chords',
    topics: ['T19', 'T20', 'T21'],
    // A draft until its sign-off (drafts.ts), as Lesson 5 is.
    minutes: 15,
    page: '/learn/12',
    hook: 'How can two songs share the same four chords and still sound different?',
    pr: {
      needs:
        'Chord Stacker with major and minor triads (today it has only maj7, min7, dom7, dim7 and maj6)',
      link: {
        href: '/ear-lab?lesson=12',
        addr: 'mercurypitch.com/ear-lab',
        label: 'Ear Lab',
        note: 'then tap Color, then Cadence',
      },
    },
  },
  {
    n: 13,
    lane: 'voice',
    title: 'Resonance and vowels',
    short: 'Vowels',
    topics: ['T28', 'S13', 'S14'],
    // A draft until its sign-off (drafts.ts): built in every mode, and live
    // where the page state publishes it (publish.ts).
    minutes: 16,
    page: '/learn/13',
    hook: 'If ‘ee’ and ‘ah’ sung on the same note draw the same pitch line, what makes them sound different?',
    pr: {
      needs: 'Long Note on vowels',
      link: {
        href: '/mirror?lesson=13',
        addr: 'mercurypitch.com/mirror',
        label: 'Voice Mirror',
      },
    },
    fig: 'chladni',
  },
  {
    n: 14,
    lane: 'both',
    title: 'Phrasing: sing a whole song',
    short: 'Phrasing',
    topics: ['S16', 'S17', 'T22'],
    // A draft until its sign-off (drafts.ts), as Lesson 5 is.
    minutes: 18,
    page: '/learn/14',
    hook: 'If every note of a song is in tune, what is left to shape?',
    pr: {
      link: {
        href: '/karaoke-night?lesson=14',
        addr: 'mercurypitch.com/karaoke-night',
        label: 'Karaoke Night',
      },
    },
  },
]

/** Every lesson, its alternative hooks and its tease from lesson-copy.ts. */
export const LESSONS: readonly Lesson[] = ENTRIES.map((L) => ({
  ...L,
  ...LESSON_COPY[L.n],
}))

/** A prerequisite: lesson `from` comes before lesson `to`. */
export type Edge = readonly [from: number, to: number]

export const EDGES: readonly Edge[] = [
  [1, 2],
  [1, 3],
  [2, 4],
  [2, 5],
  [3, 5],
  [4, 6],
  [3, 7],
  [1, 8],
  [3, 9],
  [6, 9],
  [6, 10],
  [7, 11],
  [10, 12],
  [11, 13],
  [5, 14],
  [8, 14],
  [9, 14],
  [12, 14],
]

/** Lessons by number, each with its direct prerequisites. */
export type Prereqs = Readonly<Partial<Record<number, readonly number[]>>>

/** Each lesson's direct prerequisites from `edges`, in their order; absent for a lesson that needs none. */
export function prereqOf(edges: readonly Edge[]): Prereqs {
  return edges.reduce<Partial<Record<number, number[]>>>((out, [a, b]) => {
    ;(out[b] ??= []).push(a)
    return out
  }, {})
}

/** Each lesson's direct prerequisites, in EDGES order; absent for a lesson that needs none. */
export const PREREQ: Prereqs = prereqOf(EDGES)

/** The lessons that name `n` as a direct prerequisite in `prereq`, in lesson order. */
export function unlocks(n: number, prereq: Prereqs = PREREQ): number[] {
  return Object.keys(prereq)
    .map(Number)
    .filter((k) => prereq[k]?.includes(n) === true)
}

/** Every lesson `n` builds on, directly or through another lesson: its path in. */
export function ancestors(n: number, prereq: Prereqs = PREREQ): Set<number> {
  const out = new Set<number>()
  const todo = [...(prereq[n] ?? [])]
  while (todo.length > 0) {
    const k = todo.pop()!
    if (out.has(k)) continue
    out.add(k)
    todo.push(...(prereq[k] ?? []))
  }
  return out
}

/**
 * An edge's part in a selected lesson's path: 'in' for its own
 * prerequisites, 'out' for the lessons it opens, 'path' for an edge further
 * back on its way in.
 */
export type EdgeRole = 'in' | 'out' | 'path'

export interface LessonPath {
  /** Every lesson the selected one builds on; their nodes take the 'anc' class. */
  readonly ancestors: ReadonlySet<number>
  /** One entry per edge, in order: its role, or null for an edge off the path. */
  readonly roles: readonly (EdgeRole | null)[]
}

/**
 * What the explorer lights when lesson `n` is selected, among `edges`. Its
 * own links lead; an edge with both ends among its ancestors (or itself) is
 * on its path in; everything else stays faint, even a branch that leaves the
 * path. A later season's map passes its own edges, and every season's
 * prerequisites, so its path runs on into the seasons before it.
 */
export function lessonPath(
  n: number,
  edges: readonly Edge[] = EDGES,
  prereq: Prereqs = PREREQ,
): LessonPath {
  const before = ancestors(n, prereq)
  const onPath = new Set([...before, n])
  const roles = edges.map(([a, b]): EdgeRole | null => {
    if (b === n) return 'in'
    if (a === n) return 'out'
    return onPath.has(a) && onPath.has(b) ? 'path' : null
  })
  return { ancestors: before, roles }
}

/**
 * How long a lesson among `lessons` takes, as the hub says it (learn/index.html):
 * "10 to 17" from the shortest reading time to the longest, or "10" when they
 * share one. Null when none of them has a reading time. The hub reads it over
 * the lessons live where it is served (tools/learn-hub.ts, src/lesson-gate.ts),
 * so it never names a time no lesson a learner can open takes.
 */
export function minutesSpan(
  lessons: readonly { readonly minutes?: number }[],
): string | null {
  const times = lessons.flatMap((L) =>
    L.minutes === undefined ? [] : [L.minutes],
  )
  if (times.length === 0) return null
  const [least, most] = [Math.min(...times), Math.max(...times)]
  return least === most ? String(least) : `${least} to ${most}`
}

/** A season's arc: its name, its span in words, and its first and last lesson. */
export type Arc = readonly [
  name: string,
  span: string,
  first: number,
  last: number,
]

/** Season 1's two arcs. */
export const ARCS: readonly Arc[] = [
  ['Hear it', 'Lessons 1 to 7', 1, 7],
  ['Shape it', 'Lessons 8 to 14', 8, 14],
]

/**
 * The card a season's last lesson draws in place of the next lesson's
 * (next-card.ts): its question answered, a whole song and the season's map.
 */
export interface SeasonClose {
  readonly eyebrow: string
  /** The answer, and the invitation to sing a whole song. */
  readonly line: string
  /** The answer alone, after a visit whose singing ended in rest (comfort.ts `VisitEnding`). */
  readonly rest: string
  /** Same-origin, marked with the page's lesson as every practise link is. */
  readonly song: { readonly label: string; readonly path: string }
  readonly map: { readonly label: string; readonly href: string }
}

/**
 * A season, as every surface that draws one reads it. Season 1 is this
 * file's (SEASON_1). Each later season has a module of its own in the same
 * form (season-2.ts), which no Season 1 page loads, so a Season 1 page's
 * first paint carries none of it (scripts/assert-first-paint-budgets.mjs
 * holds that); what lists every season reads seasons.ts. Lessons are
 * numbered on across seasons, so a lesson's number names it in every
 * season, and a later season's edges may start in an earlier one.
 */
export interface Season {
  /** Its number, as the masthead says it: "Season 2 · Lesson 15". */
  readonly n: number
  /** Its name, where it has one: "Read it, harmonise it". */
  readonly name?: string
  /** Its lessons in order, each with its lesson's copy. */
  readonly lessons: readonly Lesson[]
  /** Every prerequisite of its lessons, those from an earlier season included. */
  readonly edges: readonly Edge[]
  /** Its lessons' direct prerequisites, from `edges`. */
  readonly prereq: Prereqs
  /** Its topics by id. */
  readonly topics: Readonly<Record<string, string>>
  readonly arcs: readonly Arc[]
  /** Its last lesson, whose page closes the season instead of naming a next lesson. */
  readonly last: number
  readonly close: SeasonClose
  /** The card figures its lessons name that the kit does not draw, loaded with the season's data. */
  readonly figures?: SeasonFigures
}

/** A card figure's markup, its caption included, by the kind a lesson names. */
export type SeasonFigures = Readonly<
  Partial<Record<NonNullable<Lesson['fig']>, () => string>>
>

/** Season 1: the trailer and Lessons 1 to 14. */
export const SEASON_1: Season = {
  n: 1,
  lessons: LESSONS,
  edges: EDGES,
  prereq: PREREQ,
  topics: TOPICS,
  arcs: ARCS,
  last: 14,
  close: SEASON_END,
}
