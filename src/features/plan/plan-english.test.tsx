// ============================================================
// The plan's questions, its way out and its notices, in English
// ============================================================
//
// Every screen of plan-words.fixture.tsx, word for word: what it shows and
// what it says to a screen reader. Then what Merc answers to each tap, the
// words a question's heading lights, and what the plan says away from its own
// screen: in a notice, after a tour and to whoever would skip it. The cards
// the answers make are plan-cards-english.test.tsx's.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { saidIn } from '@/tests/helpers/said-in'
import { PLAN_SKIP_ASK } from './BeatPlan'
import { answeredAgo } from './plan-choices.fixture'
import { planHandoff } from './plan-handoff'
import type { Screen } from './plan-words.fixture'
import { clearAway, eachReply, FIRST_ANSWERS, NOTICES, part, raised, SCREENS, setUp, } from './plan-words.fixture'

vi.mock('@/stores/promo-store', () => ({
  offeredPromo: () => null,
  loadFeaturedPromo: async () => {},
}))
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

beforeEach(setUp)
afterEach(() => {
  clearAway()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

type Question = 1 | 2 | 3 | 4

const HEADINGS: Record<Question, string> = {
  1: 'What do you want to work on most?',
  2: 'What are you working toward?',
  3: "What's the hardest part right now?",
  4: 'The last time you practiced, what did you use?',
}
const PICK: Record<Question, string> = {
  1: 'Pick one',
  2: 'Pick one',
  3: 'Pick up to two.',
  4: 'Pick any.',
}

/** A question's screen from the top down, with Merc's line over it and
 *  `below` between the answers and the ways out. */
const question = (
  n: Question,
  merc: string,
  answers: readonly string[],
  below: readonly string[],
  pick = PICK[n],
): string[] => [
  'name: Your plan',
  'picture: ',
  merc,
  `Question ${n} of 4`,
  HEADINGS[n],
  pick,
  ...answers,
  ...below,
  ...(n === 1 ? [] : ['name: Back']),
  'Not now',
]

const Q1 = [
  'picture: ',
  'Singing',
  'picture: ',
  'Guitar',
  'picture: ',
  'Piano',
  'picture: ',
  'Ear training',
  'A bit of everything',
]
const towards = (together: string): string[] => [
  'A song I love',
  together,
  'A performance or audition',
  'Strong basics',
  'Just for fun',
]
const hardest = (fourth: string, last: string): string[] => [
  'Finding the time',
  "Telling if I'm getting better",
  'Knowing what to practice',
  fourth,
  'Setting up before I can start',
  last,
  'Something else',
]
const SINGERS = hardest("Hearing if I'm in tune", 'Feeling shy about my voice')
const GUITARISTS = hardest('Keeping time with the music', 'Practicing alone')
const used = (along: string): string[] => [
  'A video lesson',
  'A teacher',
  'Another app',
  along,
  "Nothing yet, I'm just starting",
]
const SANG_OR_PLAYED = used('I sang or played along to songs')
const WRITE = ['Something else, in a few words', 'hint: In a few words']

/** What stands under every plan. */
const WAYS_ON = ['Start here', 'Show me around', 'See every room', 'Not now']
const plan = (headline: string, ...rest: string[]): string[] => [
  'name: Your plan',
  'picture: ',
  "Here's where I'd start.",
  headline,
  ...rest,
  ...WAYS_ON,
]
const SWITCH_NOTE = 'You can change it any time in Settings, App Mode.'
const EAR_QUIZ = 'How sharp is your ear? Take the Ear Quiz'
const SETTINGS = [
  'Your plan',
  "Merc's plan from your four answers. Home shows it for a week after you answer.",
  'See my plan',
  'Change my answers',
]

const SAID: Record<Screen, string[]> = {
  'the first question': question(
    1,
    "Four quick questions, then I'll make you a plan.",
    Q1,
    ['Skip'],
  ),
  'the first question, to somebody who knew the app': question(
    1,
    "New in Mercury Pitch: four taps and I'll show you what fits.",
    Q1,
    ['Skip'],
  ),
  'the first question, with an answer': question(
    1,
    "Piano. I'll show you the falling notes.",
    Q1,
    ['Next'],
  ),

  'the second question, to a singer': question(
    2,
    'Next one.',
    towards('Singing with other people'),
    ['Skip'],
  ),
  'the second question, to a guitarist': question(
    2,
    'Next one.',
    towards('Playing with other people'),
    ['Skip'],
  ),
  'the second question, for the ear': question(
    2,
    'Next one.',
    [
      'Singing in tune',
      'Hearing intervals and chords',
      'A music exam or course',
      'Playing by ear',
      'Just curious',
    ],
    ['Skip'],
  ),
  'the second question, with an answer': question(
    2,
    "Then we'll get you ready for that.",
    towards('Playing with other people'),
    ['Next'],
  ),

  'the third question, to a singer': question(
    3,
    'Tell me what gets in the way.',
    SINGERS,
    ['Skip this one'],
  ),
  'the third question, to a guitarist': question(
    3,
    'Tell me what gets in the way.',
    GUITARISTS,
    ['Skip this one'],
  ),
  'the third question, for the ear': question(
    3,
    'Tell me what gets in the way.',
    hardest('Hearing the difference', 'Practicing alone'),
    ['Skip this one'],
  ),
  'the third question, with two answers': question(
    3,
    "Then I'll tell you what's next.",
    GUITARISTS,
    ['Next'],
    "That's two. Tap one again to change it.",
  ),
  'the third question, with a line to type': question(
    3,
    'Tell me in a few words.',
    SINGERS,
    [...WRITE, '140 left', 'Next'],
  ),
  'the third question, with a line typed': question(
    3,
    'Tell me in a few words.',
    SINGERS,
    [...WRITE, '122 left', 'Next'],
  ),
  'the third question, with a line as long as it may be': question(
    3,
    'Tell me in a few words.',
    SINGERS,
    [...WRITE, '0 left', 'Next'],
  ),

  'the fourth question, to a singer': question(
    4,
    'Last one.',
    used('I sang along to songs'),
    ['Skip to my plan'],
  ),
  'the fourth question, to a guitarist': question(
    4,
    'Last one.',
    used('I played along to songs'),
    ['Skip to my plan'],
  ),
  'the fourth question, for the ear': question(4, 'Last one.', SANG_OR_PLAYED, [
    'Skip to my plan',
  ]),
  'the fourth question, to somebody who wants everything': question(
    4,
    'Last one.',
    SANG_OR_PLAYED,
    ['Skip to my plan'],
  ),
  'the fourth question, with an app to name': question(
    4,
    'Which one? It helps us.',
    used('I played along to songs'),
    ['Which app?', 'hint: Which one?', '60 left', 'Show my plan'],
  ),

  'the plan, just made': plan(
    'Guitar, starting today',
    'picture: ',
    'Start here',
    '·',
    'Guitar',
    'Play one song along',
    'Start with one song you like.',
    'Guitar',
    'picture: ',
    'Play',
    '·',
    'Guitar Night',
    'A song with its backing band',
    'Guitar Night puts a band behind you and scores the song.',
    'I played along to songs',
    'Show only guitar in the menu',
    SWITCH_NOTE,
  ),
  'the plan, looked at again': plan(
    'Singing, for the audition',
    'picture: ',
    'Start here',
    '·',
    'Sing',
    'One take, then see it in Progress',
    "You said telling if you're getting better is the hard part. Every take lands in Progress, so you can watch the line move.",
    "Telling if I'm getting better",
    'picture: ',
    'Learn',
    '·',
    'Hear Yourself',
    'Keep a take for your teacher',
    'You have a teacher. Keep takes to play them at your next lesson.',
    'A teacher',
    'picture: ',
    'Play',
    '·',
    'Karaoke Night',
    'Rehearse it, scored',
    'You have a performance coming. Rehearse it with the band and see how you score.',
    'A performance or audition',
    'Show only singing in the menu',
    SWITCH_NOTE,
    EAR_QUIZ,
    'Change my answers',
  ),
  'the plan of somebody who skipped every question': plan(
    'Your plan, starting today',
    'picture: ',
    'Start here',
    '·',
    'Sing',
    'Sing one note, see the line',
    'Start where you can hear yourself.',
    EAR_QUIZ,
  ),

  'Settings, with a plan': SETTINGS,
  'Settings, with a plan that is off Home': [...SETTINGS, 'Show on Home'],
  'Settings, with no plan yet': [
    'Your plan',
    'Four questions, and Merc picks where you start.',
    'Answer the four questions',
  ],
}

/** An answer, and what Merc says to it. */
const REPLIES: Record<Question, string[]> = {
  1: [
    "Singing: Singing it is. I'll start you where you can hear yourself.",
    "Guitar: Guitar. I'll show you the play-along.",
    "Piano: Piano. I'll show you the falling notes.",
    'Ear training: Ears first. That helps everything else.',
    "A bit of everything: A bit of everything. We'll start with your voice.",
  ],
  2: [
    "A song I love: Then we'll work toward that song.",
    "Singing with other people: Then we'll get you ready for that.",
    "A performance or audition: Then we'll rehearse it and keep your takes.",
    'Strong basics: Basics first, then songs.',
    'Just for fun: Fun it is. Songs first.',
    "Playing with other people: Then we'll get you ready for that.",
    'Singing in tune: Hearing a note right is half of singing it.',
    'Hearing intervals and chords: Intervals first, then chords.',
    'A music exam or course: Then a little every day, so it sticks.',
    'Playing by ear: That starts with hearing where a note goes.',
    "Just curious: Good. Let's find out what you can hear.",
  ],
  3: [
    'Finding the time: Then short sessions, one a day.',
    "Telling if I'm getting better: Then you'll see every take in Progress.",
    "Knowing what to practice: Then I'll tell you what's next.",
    "Hearing if I'm in tune: Then you'll see your pitch while you sing.",
    "Setting up before I can start: Then it's one tap. Just the mic.",
    'Feeling shy about my voice: Only you can hear you.',
    'Something else: Tell me in a few words.',
    "Telling if I'm getting better: Then we'll keep score, song by song.",
    "Keeping time with the music: Then you'll play along with the song itself.",
    "Setting up before I can start: Then it's one song, one tap.",
    "Practicing alone: Then you'll have a band behind you.",
    "Telling if I'm getting better: Then you get one number to watch.",
    "Hearing the difference: Then we'll train exactly that.",
    "Setting up before I can start: Then it's one drill, one tap.",
    "Practicing alone: Then we'll go one drill at a time.",
  ],
  4: [
    "A video lesson: Our lessons are short films, and I'm in them.",
    'A teacher: Good. Keep takes to play your teacher.',
    'Another app: Which one? It helps us.',
    "I sang along to songs: Then you'll like Karaoke Night.",
    "Nothing yet, I'm just starting: Then we start with what a note is.",
    "I played along to songs: Then you'll like Guitar Night.",
    "Nothing yet, I'm just starting: Then we start with the twelve notes.",
    "I played along to songs: Then you'll like Piano Night.",
    'I sang or played along to songs: Good. Songs train ears too.',
    "I sang or played along to songs: Then you'll like Karaoke Night.",
  ],
}

/** A heading in its three parts: the middle one is lit. */
const LIT: [Screen, string[]][] = [
  ['the first question', ['What do you want to work on ', 'most', '?']],
  [
    'the second question, to a singer',
    ['What are you ', 'working toward', '?'],
  ],
  [
    'the third question, to a singer',
    ["What's the ", 'hardest part', ' right now?'],
  ],
  [
    'the fourth question, to a singer',
    ['The last time you practiced, ', 'what did you use', '?'],
  ],
]

const RAISED: Record<keyof typeof NOTICES, string[][]> = {
  'the card was taken off Home': [
    ['Your plan is off Home. Settings and the Guide still have it.', 'Undo'],
  ],
  'a stop needed the whole menu': [
    [
      'Your menu shows every room again. You can change it in Settings, App Mode.',
    ],
  ],
}

describe('the plan, in English', () => {
  it.each(Object.keys(SCREENS) as Screen[])('says it in %s', (name) => {
    expect(saidIn(SCREENS[name]())).toEqual(SAID[name])
  })

  it.each([1, 2, 3, 4] as const)('answers each tap on question %i', (n) => {
    const seen = new Set<string>()
    for (const first of FIRST_ANSWERS) {
      eachReply(first, n, (answer, line) =>
        seen.add(`${answer.textContent}: ${line.textContent}`),
      )
      clearAway()
    }
    expect([...seen]).toEqual(REPLIES[n])
  })

  it.each(LIT)('lights the words it asks about in %s', (name, parts) => {
    const heading = part(SCREENS[name](), 'h1')
    expect([...heading.childNodes].map((node) => node.textContent)).toEqual(
      parts,
    )
    expect(part(heading, 'span').textContent).toBe(parts[1])
  })

  it.each(Object.keys(NOTICES) as (keyof typeof NOTICES)[])(
    'says that %s',
    (name) => {
      NOTICES[name]()
      expect(raised()).toEqual(RAISED[name])
    },
  )

  it('names the next stop after a tour', () => {
    answeredAgo(1)
    const next = planHandoff('sing', { scope: 'all', mode: 'advanced' })
    expect([next?.title, next?.body]).toEqual([
      'Next on your plan',
      'Hear Yourself: Keep a take for your teacher',
    ])
  })

  it('asks before it is skipped', () => {
    expect([PLAN_SKIP_ASK.title, PLAN_SKIP_ASK.body]).toEqual([
      'Skip your plan?',
      'Four quick questions, and Merc lays out where to start, what to learn and what to play.',
    ])
  })
})
