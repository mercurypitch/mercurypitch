// ============================================================
// Every card the plan can make, in English
// ============================================================
//
// The plan's screen over the answers of plan-words.fixture.tsx, which between
// them make every card there is: the kind of stop over its room, its title,
// its reason, and the answers it stands on. Then the headline and the switch
// for the menu, and the plans a browser kept from before, on Home, in the
// plan's layer and after a tour. Which answers make which plan is
// build-plan.test.ts's.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { saidIn } from '@/tests/helpers/said-in'
import { AUDITION, NO_TEXTS } from './plan-choices.fixture'
import { planHandoff } from './plan-handoff'
import { PLAN_RECORD_KEY } from './plan-keys'
import { markPlanShown, savePlanAnswers } from './plan-store'
import { cardsOn, clearAway, everyPlan, HEARD, homeCard, keep, KEPT, layer, part, planScreen, setUp, } from './plan-words.fixture'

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

/** A card in one line: its kind and room, its title, its reason, and the
 *  answers it stands on, where it stands on any. */
function card(root: HTMLElement): string {
  const at = (name: string): string =>
    root.querySelector(`[data-part="${name}"]`)?.textContent ?? ''
  const chips = [...root.querySelectorAll('[data-chip]')]
  const says = [`${at('kind')} · ${at('room')}`, at('title'), at('why')]
  if (chips.length > 0)
    says.push(chips.map((chip) => chip.textContent).join(' + '))
  return says.join(' | ')
}

/** What every plan has where `read` looks, each thing once. */
function onEveryPlan(read: (root: HTMLElement) => string[]): string[] {
  const seen = new Set<string>()
  for (const [choices, heard] of everyPlan()) {
    for (const line of read(planScreen(choices, heard))) seen.add(line)
    clearAway()
  }
  return [...seen]
}

const CARDS = [
  // To a singer.
  'Start here · Sing | Sing one note, see the line | Start where you can hear yourself. | Singing',
  "Start here · Home | Start today's session | You said finding the time is the hard part. Today's session is one short guided workout, and Home keeps your streak. | Finding the time",
  "Start here · Sing | One take, then see it in Progress | You said telling if you're getting better is the hard part. Every take lands in Progress, so you can watch the line move. | Telling if I'm getting better",
  "Start here · The Ascent | Start this week's climb | You said knowing what to practice is the hard part. The Ascent sets out each week, so you only have to start. | Knowing what to practice",
  "Start here · Sing | Sing and watch the pitch line | You said hearing if you're in tune is the hard part. The line shows your pitch against the note while you sing. | Hearing if I'm in tune",
  'Start here · Sing | Tap, sing, done | You said setting up is the hard part. Sing needs your mic and one tap. | Setting up before I can start',
  'Start here · Sing | Sing where only you can hear | You said you feel shy about your voice. Only you can hear you. | Feeling shy about my voice',
  "Start here · Karaoke Night | Sing your first verse | You're working toward a song you love. One verse, then your score. | A song I love",
  'Play · Jam | Sing with a friend | You want to sing with other people. Jam is for singing with a friend. | Singing with other people',
  'Play · Karaoke Night | Rehearse it, scored | You have a performance coming. Rehearse it with the band and see how you score. | A performance or audition',
  'Learn · Lesson 1 | What is a note? | You want strong basics. Lesson 1 starts at the first note. | Strong basics',
  'Play · Karaoke Night | Sing along, scored | Sing your favorite songs at Karaoke Night and see how you score. | Just for fun',
  'Learn · Lesson 1 | What is a note? | You learn from video lessons. Ours are short films with Merc, and the first one starts at the first note. | A video lesson',
  'Learn · Hear Yourself | Keep a take for your teacher | You have a teacher. Keep takes to play them at your next lesson. | A teacher',
  'Play · Karaoke Night | Sing along, scored | Sing your favorite songs at Karaoke Night and see how you score. | I sang along to songs',
  "Learn · Lesson 1 | What is a note? | You're just starting, so start at the first note. | Nothing yet, I'm just starting",
  // To a guitarist.
  'Start here · Guitar | Play one song along | Start with one song you like. | Guitar',
  'Start here · Guitar | Play one song along | You said finding the time is the hard part. One song is a whole session. | Finding the time',
  "Start here · Guitar Night | Play a song through, see the score | You said telling if you're getting better is the hard part. Guitar Night scores every song you play through. | Telling if I'm getting better",
  'Start here · Guitar Night | Play a song through, see the score | You said keeping time is the hard part. Guitar Night plays the band with you and scores the song. | Keeping time with the music',
  "Start here · Guitar | Load a song and play | You said setting up is the hard part. Load a song and play. That's the setup. | Setting up before I can start",
  'Start here · Guitar Night | A song with its backing band | You said practicing alone is the hard part. Guitar Night puts a band behind you. | Practicing alone',
  "Play · Guitar Night | A song with its backing band | You're working toward a song you love. Guitar Night gives each song its band. | A song I love",
  'Play · Guitar Night | Rehearse with the band | You have a performance coming. Rehearse with the band and see your score. | A performance or audition',
  "Learn · The Ascent | This week's climb | You want strong basics. The Ascent builds them a week at a time. | Strong basics",
  'Play · Guitar Night | A song with its backing band | Guitar Night puts a band behind you and scores the song. | Just for fun',
  'Learn · Lesson 2 | Twelve notes | The notes every instrument shares, in one short film with Merc. | A video lesson',
  'Play · Guitar Night | A song with its backing band | Guitar Night puts a band behind you and scores the song. | I played along to songs',
  "Learn · Lesson 2 | Twelve notes | The notes every instrument shares, in one short film with Merc. | Nothing yet, I'm just starting",
  // To a pianist.
  'Start here · Piano | One song, falling notes | Start with one song you like. | Piano',
  'Start here · Piano | One song, falling notes | You said finding the time is the hard part. One song is a whole session. | Finding the time',
  "Start here · Piano Night | Play a song through, see the score | You said telling if you're getting better is the hard part. Piano Night scores every song you play through. | Telling if I'm getting better",
  'Start here · Piano Night | Play a song through, see the score | You said keeping time is the hard part. Piano Night plays the band with you and scores the song. | Keeping time with the music',
  "Start here · Piano | Load a song and play | You said setting up is the hard part. Load a song and play. That's the setup. | Setting up before I can start",
  'Start here · Piano Night | A song with its backing band | You said practicing alone is the hard part. Piano Night puts a band behind you. | Practicing alone',
  "Play · Piano Night | A song with its backing band | You're working toward a song you love. Piano Night gives each song its band. | A song I love",
  'Play · Piano Night | Rehearse with the band | You have a performance coming. Rehearse with the band and see your score. | A performance or audition',
  'Play · Piano Night | A song with its backing band | Piano Night puts a band behind you and scores the song. | Just for fun',
  'Play · Piano Night | A song with its backing band | Piano Night puts a band behind you and scores the song. | I played along to songs',
  // For the ear.
  'Start here · Ear Lab | One drill | Start with one drill and see what you hear. | Ear training',
  "Start here · Ear Lab | Today's regulation | You said finding the time is the hard part. One short round a day: today's regulation. | Finding the time",
  "Start here · Ear Lab | Your Mercury Index | You said telling if you're getting better is the hard part. Ear Lab gives your ear one number, the Mercury Index, so you can watch it move. | Telling if I'm getting better",
  'Start here · Ear Lab | Follow the Ear Path | You said knowing what to practice is the hard part. The Ear Path puts the drills in order, so you only have to start. | Knowing what to practice',
  "Learn · The Ascent | This week's climb | You said knowing what to practice is hard. The Ascent sets out each week. | Knowing what to practice",
  'Start here · Ear Lab | One drill | You said hearing the difference is the hard part. One drill trains exactly that. | Hearing the difference',
  'Start here · Ear Lab | One drill, one tap | You said setting up is the hard part. A drill starts with one tap. | Setting up before I can start',
  'Start here · Ear Lab | One short drill | You said practicing alone is the hard part. Start with one short drill. | Practicing alone',
  // To somebody who wants everything, or who did not say.
  'Start here · Sing | Sing one note, see the line | Start where you can hear yourself. | A bit of everything',
  'Play · Karaoke Night | Sing along, scored | Sing your favorite songs at Karaoke Night and see how you score. | I sang or played along to songs',
  'Start here · Sing | Sing one note, see the line | Start where you can hear yourself.',
  // Behind another card, which the other hard part or the song made first.
  'Play · Guitar Night | A song with its backing band | You said practicing alone is the hard part. Guitar Night puts a band behind you. | Practicing alone',
  'Play · Piano Night | A song with its backing band | You said practicing alone is the hard part. Piano Night puts a band behind you. | Practicing alone',
  "Play · Karaoke Night | Your song, scored | You're working toward a song you love. Karaoke Night scores every note you sing. | A song I love",
  "Start here · Karaoke Night | Sing your first verse | You're working toward a song you love. One verse, then your score. | A song I love + I sang along to songs",
  'Then · Sing | Tap, sing, done | You said setting up is the hard part. Sing needs your mic and one tap. | Setting up before I can start',
  // Led by what the microphone heard.
  'Start here · Exercises | Long Note | That is what I heard. | Your voiceprint',
  "Start here · Exercises | Long Note | That is what I heard. You said telling if you're getting better is the hard part. Every take lands in Progress, so you can watch the line move. | Your voiceprint + Telling if I'm getting better",
  "Then · Home | Start today's session | You said finding the time is the hard part. Today's session is one short guided workout, and Home keeps your streak. That is what I heard. | Finding the time",
  'Start here · Exercises | Interval Trainer | That is what I heard. | Your voiceprint',
  "Start here · Exercises | Interval Trainer | That is what I heard. You said telling if you're getting better is the hard part. Every take lands in Progress, so you can watch the line move. | Your voiceprint + Telling if I'm getting better",
  'Start here · Exercises | Exercises | That is what I heard. | Your voiceprint',
  "Start here · Exercises | Exercises | That is what I heard. You said telling if you're getting better is the hard part. Every take lands in Progress, so you can watch the line move. | Your voiceprint + Telling if I'm getting better",
  'Start here · The Ascent | Range week | That is what I heard. | Your voiceprint',
  "Start here · The Ascent | Range week | That is what I heard. You said telling if you're getting better is the hard part. Every take lands in Progress, so you can watch the line move. | Your voiceprint + Telling if I'm getting better",
  'Start here · Karaoke Night | Sing along, scored | That is what I heard. | Your voiceprint',
  "Start here · Karaoke Night | Sing along, scored | That is what I heard. You said telling if you're getting better is the hard part. | Your voiceprint + Telling if I'm getting better",
  'Start here · Karaoke Night | Sing your first verse | That is what I heard. One verse, then your score. | Your voiceprint + A song I love',
]

/** What the plan is for: the words in brackets are the lit ones. */
const towards = (lead: string, ...goals: string[]): string[] =>
  ['starting today', ...goals].map((goal) => `${lead}[${goal}]`)
const SONGS = [
  'for the song you love',
  'with other people',
  'for the audition',
  'from the basics up',
  'for the fun of it',
]
const HEADLINES = [
  ...towards('Singing, ', ...SONGS),
  ...towards('Guitar, ', ...SONGS),
  ...towards('Piano, ', ...SONGS),
  ...towards(
    'Ear training, ',
    'for singing in tune',
    'for intervals and chords',
    'for the exam',
    'for playing by ear',
    'out of curiosity',
  ),
  ...towards('A bit of everything, ', ...SONGS),
  ...towards('Your plan, ', ...SONGS),
]

const SWITCH_NOTE = 'You can change it any time in Settings, App Mode.'

const HIDE = ['name: Hide your plan', 'tip: Hide your plan']

/** A plan from before: Home's card, the plan's cards, the stop after a tour. */
const FROM_BEFORE: Record<
  keyof typeof KEPT,
  { home: string[]; plan: string[]; next: string }
> = {
  'a drill to hold a note': {
    home: [
      'Your plan',
      ...HIDE,
      'Start here',
      '·',
      'Exercises',
      'Long Note',
      'Learn',
      '·',
      'Hear Yourself',
      'Keep a take for your teacher',
      'Play',
      '·',
      'Karaoke Night',
      'Rehearse it, scored',
      'Change my answers',
    ],
    plan: [
      "Start here · Exercises | Long Note | You said telling if you're getting better is the hard part. Every take lands in Progress, so you can watch the line move. | Your voiceprint + Telling if I'm getting better",
      'Learn · Hear Yourself | Keep a take for your teacher | You have a teacher. Keep takes to play them at your next lesson. | A teacher',
      'Play · Karaoke Night | Rehearse it, scored | You have a performance coming. Rehearse it with the band and see how you score. | A performance or audition',
    ],
    next: 'Exercises: Long Note',
  },
  'a drill for the ear': {
    home: [
      'Your plan',
      ...HIDE,
      'Start here',
      '·',
      'Karaoke Night',
      'Sing your first verse',
      'Then',
      '·',
      'Exercises',
      'Interval Trainer',
      'Change my answers',
    ],
    plan: [
      "Start here · Karaoke Night | Sing your first verse | You're working toward a song you love. One verse, then your score. | A song I love + I sang or played along to songs",
      "Then · Exercises | Interval Trainer | You said hearing if you're in tune is the hard part. | Your voiceprint + Hearing if I'm in tune",
    ],
    next: 'Karaoke Night: Sing your first verse',
  },
  'a week of the Ascent': {
    home: [
      'Your plan',
      ...HIDE,
      'Start here',
      '·',
      'The Ascent',
      'Range week',
      'Learn',
      '·',
      'Lesson 1',
      'What is a note?',
      'Play',
      '·',
      'Karaoke Night',
      'Sing along, scored',
      'Change my answers',
    ],
    plan: [
      'Start here · The Ascent | Range week | You said knowing what to practice is the hard part. | Your voiceprint + Knowing what to practice',
      "Learn · Lesson 1 | What is a note? | You're just starting, so start at the first note. | Nothing yet, I'm just starting",
      'Play · Karaoke Night | Sing along, scored | Sing your favorite songs at Karaoke Night and see how you score. | Just for fun',
    ],
    next: 'The Ascent: Range week',
  },
  'no voice heard': {
    home: [
      'Your plan',
      ...HIDE,
      'Start here',
      '·',
      'Guitar Night',
      'Play a song through, see the score',
      'Learn',
      '·',
      'Lesson 2',
      'Twelve notes',
      'Change my answers',
    ],
    plan: [
      'Start here · Guitar Night | Play a song through, see the score | You said keeping time is the hard part. Guitar Night plays the band with you and scores the song. | Keeping time with the music',
      'Learn · Lesson 2 | Twelve notes | The notes every instrument shares, in one short film with Merc. | A video lesson',
    ],
    next: 'Guitar Night: Play a song through, see the score',
  },
}

const EVERY_KEPT = Object.keys(KEPT) as (keyof typeof KEPT)[]

describe('the plan over every answer, in English', () => {
  it('makes these cards', () => {
    expect(onEveryPlan((root) => cardsOn(root).map(card))).toEqual(CARDS)
  })

  it('says under these headlines what it is for', () => {
    const headline = (root: HTMLElement): string[] => {
      const heading = part(root, 'h1')
      const lit = part(heading, 'span').textContent ?? ''
      return [(heading.textContent ?? '').replace(lit, `[${lit}]`)]
    }
    expect(onEveryPlan(headline).sort()).toEqual([...HEADLINES].sort())
  })

  it('offers a menu of one instrument', () => {
    const offer = (root: HTMLElement): string[] => {
      const label = root.querySelector('label')
      return label === null ? [] : [saidIn(label).join(' | ')]
    }
    expect(onEveryPlan(offer)).toEqual([
      `Show only singing in the menu | ${SWITCH_NOTE}`,
      `Show only guitar in the menu | ${SWITCH_NOTE}`,
      `Show only piano in the menu | ${SWITCH_NOTE}`,
    ])
  })
})

describe('a plan kept on this device from before, in English', () => {
  it.each(EVERY_KEPT)('reads as it did on Home, with %s', (kept) => {
    keep(kept)
    expect(saidIn(homeCard())).toEqual(FROM_BEFORE[kept].home)
  })

  it.each(EVERY_KEPT)('reads as it did when opened, with %s', (kept) => {
    keep(kept)
    expect(cardsOn(layer('review')).map(card)).toEqual(FROM_BEFORE[kept].plan)
  })

  it.each(EVERY_KEPT)('is named as it was after a tour, with %s', (kept) => {
    keep(kept)
    const next = planHandoff('sing', { scope: 'all', mode: 'advanced' })
    expect(next?.body).toBe(FROM_BEFORE[kept].next)
  })

  it('is kept as it was: ids, and what the microphone heard', () => {
    markPlanShown('first-light')
    savePlanAnswers(
      AUDITION,
      NO_TEXTS,
      HEARD[0],
      new Date('2026-10-20T10:00:00.000Z'),
    )
    expect(localStorage.getItem(PLAN_RECORD_KEY)).toBe(
      KEPT['a drill to hold a note'],
    )
  })
})
