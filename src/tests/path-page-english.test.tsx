// ============================================================
// The Path page, the cards of its weeks, and the way in, in English
// ============================================================
//
// Every screen of path-page.fixture.tsx, word for word: what it shows and
// what it says to a screen reader, and the notice the page raises.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { DRILL_NAMES } from './helpers/drill-names'
import { saidIn } from './helpers/said-in'
import type { Screen } from './path-page.fixture'
import { clearAway, NOTICES, raised, SCREENS } from './path-page.fixture'

vi.mock('@/lib/defaults', async (original) => ({
  ...(await original<object>()),
  IS_DEV: false,
}))

afterEach(clearAway)

const SWITCH = ['View', 'name: Choose Path view', 'Ascent', 'Path']

// ── The cards of the weeks ─────────────────────────────────────────────

interface Week {
  theme: string
  title: string
  /** What to work on, the coach's line, and the week's aims. */
  about: string[]
  /** The drills of the week, each with its tip. */
  drills: string[]
  /** The lessons of other people, under "Go deeper". */
  deeper: string[]
}

const drill = (id: ExerciseType): string[] => [
  `tip: Practice ${DRILL_NAMES[id]} now`,
  DRILL_NAMES[id],
]
const ear = (name: string): string[] => [
  `tip: Measure this in the Ear Lab: ${name}`,
  `Ear Lab · ${name}`,
]
const zen = (name: string): string[] => [
  `tip: Open ${name} in Zen practice`,
  `Zen · ${name}`,
]

const WEEKS: Record<number, Week> = {
  1: {
    theme: 'Foundations',
    title: 'Find Your Instrument',
    about: [
      'Gentle warm-ups that wake the voice without strain: lip rolls, sirens and steady tones. This week is about meeting your instrument, not pushing it.',
      "If it feels effortless, you're doing it right. We're not chasing big notes yet. We're teaching your voice that singing can feel easy.",
      'Warm up daily with lip rolls and sirens',
      'Hold one steady, comfortable note for 6 seconds',
      'Learn what "easy" singing feels like',
    ],
    drills: [
      ...drill('long-note'),
      ...drill('pitch-hold'),
      ...drill('siren'),
      ...zen('NG Five-Tone'),
      ...zen('Major Scale Ascending'),
    ],
    deeper: [
      'Easy Vocal Warm-Up',
      'Saher Galt · 15 min',
      'Daily Vocal Warm-Up Exercises',
      'Ken Tamplin Vocal Academy · 8 min',
    ],
  },
  2: {
    theme: 'Breath',
    title: 'Breath & Power',
    about: [
      'The engine under every note. Build breath support, then shape it: swelling a note from soft to strong and back without losing pitch.',
      'Power comes from steady air, never from squeezing the throat. Think of leaning on the breath, not pushing it out.',
      'Swell a note soft-loud-soft in one breath',
      'Keep pitch steady while volume changes',
      'Longer, steadier exhales day by day',
    ],
    drills: [
      ...drill('dynamic-swell'),
      ...drill('long-note'),
      ...drill('siren'),
      ...zen('Mah Meh Mee Moh Moo'),
    ],
    deeper: [
      "Appoggio Breathing: Breath Support's Gold Standard",
      'New York Vocal Coaching · 13 min',
      'Better Breath Support (Aretha Franklin cues)',
      'Chris Liepe · 14 min',
    ],
  },
  3: {
    theme: 'Range',
    title: 'Reach New Notes',
    about: [
      'Extend your range the safe way: gliding sirens and small leaps that visit high and low notes lightly before you ever hold them.',
      'Visit new notes like a guest: lightly, briefly. Range grows by touching the edges often, not by forcing them.',
      'Glide smoothly past your comfortable top note',
      'Land octave leaps without reaching or strain',
      'Touch one new note at each end of your range',
    ],
    drills: [
      ...drill('siren'),
      ...drill('arpeggio-jumper'),
      ...drill('slide'),
      ...zen('Noo Siren'),
      ...zen('Octave Repeat Nay'),
    ],
    deeper: [
      'Stop Straining on High Notes: 4 Exercises',
      'Ramsey Voice Studio · 24 min',
      'Improve Your Vocal Range: Sing High Notes',
      'Ken Tamplin Vocal Academy · 7 min',
    ],
  },
  4: {
    theme: 'Ear',
    title: 'Tuning & Ear',
    about: [
      'Train the ear that steers the voice. Hear an interval, then sing it back true: scale degrees, fifths and echoes, tuned against a drone. The Ear Lab measures the same hearing in cents, so this is the week you can watch the number move.',
      'Your voice can only sing as true as your ear can hear. Listen all the way to the note, then let your voice match what you heard.',
      'Sing back intervals on the first try',
      'Hold your line against a drone',
      'Echo short phrases accurately',
      'Take an Ear Lab Calibration at both ends of the week',
    ],
    drills: [
      ...drill('interval-trainer'),
      ...drill('call-response'),
      ...drill('drone-intonation'),
      ...drill('mirror-melody'),
      ...ear('Hairline'),
      ...ear('Home'),
      ...ear('Leap'),
      ...zen('Major Scale Ascending'),
    ],
    deeper: [
      'Identify Musical Intervals by Ear',
      'Saher Galt · 17 min',
      'How to Fix Singing Out of Tune',
      "Dr Dan's Voice Essentials · 7 min",
    ],
  },
  5: {
    theme: 'Agility',
    title: 'Flexibility & Runs',
    about: [
      'Speed built on accuracy. Crisp staccato, clean scale runs and quick arpeggios: small patterns first, tempo only when every note lands.',
      'Slow and clean beats fast and blurry every time. Earn each step up in tempo, and the speed will feel like it arrived on its own.',
      'Run a five-note scale cleanly at speed',
      'Keep staccato notes short and centered',
      'String two patterns together without smearing',
    ],
    drills: [
      ...drill('scale-runner'),
      ...drill('staccato-precision'),
      ...drill('arpeggio-jumper'),
      ...zen('Three-Note Run'),
    ],
    deeper: [
      'Pentatonic Vocal Runs: Extra Practice',
      'Saher Galt · 8 min',
      'Vocal Agility Exercise Duet',
      'Cheryl Porter · 2 min',
    ],
  },
  6: {
    theme: 'Tone',
    title: 'Tone & Vibrato',
    about: [
      'Color, earned last for a reason: vibrato and dynamics only bloom on top of steady breath. Shape notes you can already hold.',
      'Vibrato is the sign of a relaxed, well-supported note, never something to force. Set the note up, then let it shimmer.',
      'Let an even vibrato appear on a held note',
      'Shade one phrase from bright to warm',
      'Finish notes with intention, not collapse',
    ],
    drills: [
      ...drill('vibrato'),
      ...drill('dynamic-swell'),
      ...drill('long-note'),
      ...zen('Mam Arpeggio'),
      ...zen('Descending Nya'),
    ],
    deeper: [
      'The Only Way to Find Natural Vibrato',
      'Chris Liepe · 10 min',
      'Develop Your Vibrato (From Scratch)',
      'Studio West · 10 min',
    ],
  },
  7: {
    theme: 'Recovery',
    title: 'Recovery',
    about: [
      'Rest is training too. Light, easy warm-ups, soft echoes, and time to listen back at how far your voice has climbed.',
      'Rest is where the gains settle in. Sing for joy this week, look back at how far you have come, and arrive at the summit fresh.',
      'Keep every session light and easy',
      'Sing one favorite phrase from earlier weeks',
      "Arrive at week's end rested, not spent",
    ],
    drills: [
      ...drill('long-note'),
      ...drill('mirror-melody'),
      ...drill('sight-singing'),
    ],
    deeper: [
      '5-Minute Vocal Cool-Down',
      "Dr Dan's Voice Essentials · 5 min",
      "Victoria's Gentle Vocal Workout",
      'Healthy Vocal Technique · 14 min',
    ],
  },
}

/** The card of week `order`, with `under` its drills. */
const card = (order: number, under: string[]): string[] => {
  const week = WEEKS[order]!
  return [
    `Week ${order} · ${week.theme}`,
    week.title,
    ...week.about,
    ...week.drills,
    ...under,
    'Go deeper',
    ...week.deeper,
  ]
}

/** The card of the week in hand, on its day `day`. */
const inHand = (
  order: number,
  day: number,
  press = 'Practice today · ~8 min',
  shown = day,
): string[] => {
  const week = WEEKS[order]!
  return [
    `Week ${order} · ${week.theme} · Day ${shown} of 7`,
    week.title,
    ...week.about,
    `${day - 1} / 7 days`,
    ...week.drills,
    press,
    'Go deeper',
    ...week.deeper,
  ]
}

const DONE =
  'Complete. These drills stay open whenever you want to revisit them.'

// ── The trail ──────────────────────────────────────────────────────────

const HERO = [
  'MercuryPitch · Guided Path',
  'The Ascent',
  'Seven weeks through the craft of singing — one luminous week at a time. Practice ~5 minutes a day and watch each orb fill.',
]
const FOOT =
  'Any practice that meets your daily goal lights a segment — freeform singing counts too. Missing a day never empties a ring.'

/** An orb of the trail, with `days` of its seven lit. */
const orb = (order: number, status: string, days: number): string[] => [
  `name: Week ${order}: ${WEEKS[order]!.title} — ${status}`,
  `name: Week ${days} of 7 days`,
  `${days}/7`,
  `Week ${order}`,
  WEEKS[order]!.theme,
  status,
]
const orbDone = (order: number): string[] => [
  `name: Week ${order}: ${WEEKS[order]!.title} — Complete`,
  'name: Week complete',
  `Week ${order}`,
  WEEKS[order]!.theme,
  'Complete',
]
const locked = (...orders: number[]): string[] =>
  orders.flatMap((order) => orb(order, 'Locked', 0))

// ── The list ───────────────────────────────────────────────────────────

const LIST = [
  ...SWITCH,
  'MercuryPitch · Guided Path',
  'Your Path',
  'Seven focused weeks. Each daily goal illuminates the next control from left to right.',
]
const LIST_FOOT =
  'Completed days stay open. The next day unlocks when your daily practice goal is met; missing a day never erases progress.'

const SUBTITLES: Record<number, string> = {
  1: 'Foundations',
  2: 'Dynamics',
  3: 'Range',
  4: 'Ear Training',
  5: 'Agility',
  6: 'Expression',
  7: 'The Gentle Week',
}

/** A week of the list: `state` as its row says it, and its seven days, which
 *  show their number until they are done. */
const row = (
  order: number,
  state: string,
  days: readonly string[],
): string[] => {
  const details = (how: string): string =>
    how === 'locked' ? '' : '. Open week details'
  return [
    `Week0${order}`,
    WEEKS[order]!.theme,
    WEEKS[order]!.title,
    SUBTITLES[order]!,
    state,
    `name: Week ${order}: seven practice days`,
    ...days.flatMap((how, index) => [
      `name: Week ${order}, day ${index + 1}, ${how}${details(how)}`,
      ...(how === 'completed' ? [] : [`${index + 1}`]),
      `Day ${index + 1}`,
    ]),
  ]
}

/** Seven days: the first `done` completed, the next as `next` says it. */
const days = (done: number, next = 'locked'): string[] =>
  Array.from({ length: 7 }, (_, index) => {
    if (index < done) return 'completed'
    return index === done ? next : 'locked'
  })

const rowsLocked = (...orders: number[]): string[] =>
  orders.flatMap((order) => row(order, 'Locked', days(0)))
const rowsDone = (...orders: number[]): string[] =>
  orders.flatMap((order) => row(order, 'Complete', days(7)))
const rowsReady = (...orders: number[]): string[] =>
  orders.flatMap((order) => row(order, 'Ready to begin', days(0, 'ready')))

// ── The screens ────────────────────────────────────────────────────────

const HOME = 'name: Open The Ascent guided path'

const SAID: Record<Screen, string[]> = {
  'the trail before the climb': [
    ...SWITCH,
    ...HERO,
    ...locked(7, 6, 5, 4, 3, 2),
    ...orb(1, 'Ready to begin', 0),
    ...card(1, ['Begin The Ascent']),
    FOOT,
  ],
  'the trail on the first day': [
    ...SWITCH,
    ...HERO,
    'Week 1 of 7 · 1 practice day so far',
    ...locked(7, 6, 5, 4, 3, 2),
    ...orb(1, 'Day 1 of 7', 1),
    ...inHand(1, 2),
    FOOT,
  ],
  'the trail in the third week': [
    ...SWITCH,
    ...HERO,
    'Week 3 of 7 · 16 practice days so far',
    ...locked(7, 6, 5, 4),
    ...orb(3, 'Day 2 of 7', 2),
    ...inHand(3, 3),
    ...orbDone(2),
    ...orbDone(1),
    FOOT,
  ],
  'the trail at the end': [
    ...SWITCH,
    ...HERO,
    'The Ascent, complete.',
    'Seven weeks, every orb radiant. Your voice has climbed — keep it aloft with the daily session, or replay any week below.',
    ...orbDone(7),
    ...card(7, [DONE]),
    ...[6, 5, 4, 3, 2, 1].flatMap(orbDone),
    FOOT,
  ],

  'the list before the climb': [
    ...LIST,
    ...row(1, 'Ready to begin', days(0, 'ready')),
    ...card(1, ['Begin The Ascent']),
    ...rowsLocked(2, 3, 4, 5, 6, 7),
    LIST_FOOT,
  ],
  'the list on the first day': [
    ...LIST,
    'Week 1 of 7 · 1 practice day',
    ...row(1, '1 of 7 days', days(1, 'current')),
    ...inHand(1, 2),
    ...rowsLocked(2, 3, 4, 5, 6, 7),
    LIST_FOOT,
  ],
  'the list in the third week': [
    ...LIST,
    'Week 3 of 7 · 16 practice days',
    ...rowsDone(1, 2),
    ...row(3, '2 of 7 days', days(2, 'current')),
    ...inHand(3, 3),
    ...rowsLocked(4, 5, 6, 7),
    LIST_FOOT,
  ],
  'the list at the end': [
    ...LIST,
    'Week 7 of 7 · 49 practice days',
    '7/7',
    'The Ascent, complete',
    'Every week remains open for replay and review.',
    ...rowsDone(1, 2, 3, 4, 5, 6, 7),
    ...card(7, [DONE]),
    LIST_FOOT,
  ],
  'the list with every week open': [
    ...LIST,
    ...row(1, 'Ready to begin', days(0, 'ready')),
    ...card(1, ['Begin The Ascent']),
    ...rowsReady(2, 3, 4, 5, 6, 7),
    LIST_FOOT,
  ],

  'the card of the first week': inHand(1, 2),
  'the card of the second week': inHand(2, 1),
  'the card of the third week': inHand(3, 1),
  'the card of the fourth week': inHand(4, 1),
  'the card of the fifth week': inHand(5, 1),
  'the card of the sixth week': inHand(6, 1),
  'the card of the seventh week': inHand(7, 1),
  'the card of a day that was tapped': inHand(3, 3, undefined, 1),
  'the card of a week that is done': card(1, [DONE]),
  'the card of a week that is not open yet': [
    'Week 5 · Agility',
    'Flexibility & Runs',
    'Unlocks after Week 4. One day opens at a time, each as your practice goal is met.',
  ],
  'the card of a week looked at ahead of time': card(5, [
    'Preview this week through any drill above. Your daily progress continues on Week 2.',
  ]),
  'the card with a session for today': inHand(1, 2, 'Practice today · ~4 min'),
  'the card with today’s session done': inHand(1, 2, 'Practice again · ~4 min'),
  'the card with a lesson from the server': [
    'Week 1 · Foundations · Day 2 of 7',
    'Find Your Instrument',
    ...WEEKS[1]!.about,
    '1 / 7 days',
    ...drill('long-note'),
    ...drill('pitch-hold'),
    ...drill('siren'),
    ...zen('Sunday Sirens'),
    'Practice today · ~8 min',
    'Go deeper',
    ...WEEKS[1]!.deeper,
  ],
  'the card with a lesson that was not read': [
    'Week 1 · Foundations · Day 2 of 7',
    'Find Your Instrument',
    ...WEEKS[1]!.about,
    '1 / 7 days',
    ...drill('long-note'),
    ...drill('pitch-hold'),
    ...drill('siren'),
    'tip: Open guided pattern in Zen practice',
    'Zen · major-scale-ascending',
    'Practice today · ~8 min',
    'Go deeper',
    ...WEEKS[1]!.deeper,
  ],

  'the card on Home before the climb': [
    HOME,
    'name: Week 0 of 7 days',
    'The Ascent',
    'Begin your guided path',
    '7 weeks, one orb at a time — your daily practice lights the way.',
  ],
  'the card on Home in the second week': [
    HOME,
    'name: Week 3 of 7 days',
    'The Ascent',
    'Week 2 · Breath & Power',
    '3 / 7 days this week',
  ],
  'the card on Home at the end': [
    HOME,
    'name: Week complete',
    'The Ascent',
    'The Ascent, complete',
    'Every orb radiant. Replay any week.',
  ],
}

const RAISED: Record<keyof typeof NOTICES, string> = {
  'today’s session is run once more':
    "Today's routine is done — running it again.",
}

describe('the Path page, in English', () => {
  it.each(Object.keys(SCREENS) as Screen[])('says it in %s', async (name) => {
    expect(saidIn(await SCREENS[name]())).toEqual(SAID[name])
  })

  it.each(Object.keys(NOTICES) as (keyof typeof NOTICES)[])(
    'says that %s',
    async (name) => {
      const press = await NOTICES[name]()
      press()
      expect(raised()).toEqual([RAISED[name]])
    },
  )
})
