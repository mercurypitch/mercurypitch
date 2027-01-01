// ============================================================
// The Exercises page and its menu, in English
// ============================================================
//
// Every screen of exercise-menu.fixture.tsx, word for word: what it shows and
// what it says to a screen reader.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (original) => ({
  ...(await original<object>()),
  WEB_ROOMS: true,
}))
vi.mock('@/contexts/EngineContext', async (original) => ({
  ...(await original<object>()),
  useEngines: () => ({ audioEngine: {}, practiceEngine: {} }),
}))
vi.mock('./rooms/RoomsStrip', () => ({ default: () => null }))
vi.mock('./rooms/WebRoomHost', async () => {
  const { createResource } = await import('solid-js')
  return {
    default: () => {
      const [never] = createResource(
        async () => await new Promise<string>(() => undefined),
      )
      return <>{never()}</>
    },
  }
})

import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './exercise-menu.fixture'
import { clearAway, EVERY_ID, recent, SCREENS } from './exercise-menu.fixture'
import { exerciseTitle } from './ExerciseMenu'

beforeEach(clearAway)
afterEach(clearAway)

/** A card of the library: its title with its level, its line, its tags. */
const CARDS = [
  [
    'Guided WarmupEasy',
    'A coached warmup: breathing, hums, lip trills, sirens, and a light scale. Start every session here.',
    'Warm-up',
    'Routine',
  ],
  [
    'Long NoteEasy',
    'Hold one comfortable note, steady, for a length you choose.',
    'Stability',
    'Steady Note',
  ],
  [
    'VibratoHard',
    'Develop controlled, even vibrato. Live feedback on rate and depth.',
    'Vibrato',
    'Control',
  ],
  [
    'Slide In/OutMedium',
    'Practice clean transitions between notes. No scooping, no overshoot.',
    'Transitions',
    'Precision',
  ],
  [
    'Pitch PursuitMedium',
    'Match falling notes before they reach the bottom. Game-like pitch training.',
    'Game',
    'Speed',
  ],
  [
    'Mirror the MelodyMedium',
    'Listen to a phrase and sing it back. Train your ear and voice together.',
    'Ear Training',
  ],
  [
    'Pitch HoldEasy',
    'Keep your pitch inside a shrinking target zone, for a length you choose.',
    'Precision',
  ],
  [
    'Interval TrainerMedium',
    'Sing specific intervals above a reference note. Train your ear to internalize musical distances.',
    'Intervals',
    'Ear Training',
  ],
  [
    'Scale RunnerMedium',
    'Move smoothly up and down scales. Practice major, minor, pentatonic, and chromatic patterns.',
    'Scales',
    'Agility',
  ],
  [
    'Arpeggio JumperHard',
    'Leap between chord tones with precision. Build confidence hitting notes across wide intervals. Scored on how close each note is to its target.',
    'Arpeggios',
    'Precision',
  ],
  [
    'Drone IntonationMedium',
    'Sing intervals against a sustained drone. Fine-tune your sense of harmonic alignment.',
    'Intonation',
    'Harmony',
  ],
  [
    'Siren / Range ExplorerEasy',
    'Glide smoothly across your range. Develop seamless register transitions and vocal flexibility.',
    'Range',
    'Flexibility',
  ],
  [
    'Call & ResponseMedium',
    'Hear a melodic phrase, then sing it back. Train pitch memory and rhythmic accuracy together.',
    'Memory',
    'Phrasing',
  ],
  [
    'Dynamic SwellHard',
    'Hold a note and swell it soft to loud and back. Scored on staying in tune and how wide the swell is.',
    'Dynamics',
    'Intonation',
  ],
  [
    'Chord StackerHard',
    'Hear a chord played note by note, then sing each pitch back. Build harmonic awareness.',
    'Chords',
    'Harmony',
  ],
  [
    'Staccato PrecisionMedium',
    'Hit short, crisp notes dead-on. Sharpen your attack accuracy and pitch precision.',
    'Attack',
    'Precision',
  ],
  [
    'Routine RunnerMedium',
    'Complete a full warm-up sequence: scales, arpeggios, and cool-down in one guided flow.',
    'Warm-up',
    'Endurance',
  ],
  [
    'Sight-SingingHard',
    'Read a short line from the staff and sing it at sight. Hear do first; the line itself is never played.',
    'Reading',
    'Accuracy',
  ],
  [
    'Read the NoteEasy',
    'A note on the staff: name it by its letter. Treble or bass clef, no microphone, and ledger lines as you level up.',
    'Reading',
    'Theory',
  ],
  [
    'Name the CadenceMedium',
    'Hear a phrase end and name how: perfect, imperfect, plagal or interrupted. No microphone: you listen, and tap.',
    'Ear',
    'Harmony',
  ],
  [
    'Sing It in TimeHard',
    'Merc gives do and a count-in; you read a short tune and sing it on the beat. Pitch scored note by note, timing shown.',
    'Reading',
    'Rhythm',
  ],
]

const SAID: Record<Screen, string[]> = {
  'the page before a first run': [
    'Singing Exercises',
    'Choose a drill to start practicing',
    'New',
    'Guided pitch loops',
    'name: Filter by difficulty',
    'All',
    'Easy',
    'Medium',
    'Hard',
    'Get started',
    'Warm up with Long Note, or pick any drill below.',
    ...CARDS.flatMap((card) => [...card, 'Start']),
  ],
  'the last five runs': [
    'Recent Sessions',
    'long-note',
    '92%',
    'just now',
    'vibrato',
    '71%',
    '5m ago',
    'drone-intonation',
    'Stopped',
    '3h ago',
    'pitch-hold',
    'Too short',
    '2d ago',
    'siren',
    '8%',
    '41d ago',
  ],
  'a card after a run at 95': [' Elite', 'Best: 95%', '1x'],
  'a card after a run at 80': [' Great', 'Best: 80%', '1x'],
  'a card after a run at 65': [' Good', 'Best: 65%', '1x'],
  'a card after a run at 50': [' Novice', 'Best: 50%', '1x'],
  'a card after a run at 30': ['Best: 30%', '1x'],
  'a room that is opening': ['Opening the room'],
}

/** What the list of the last runs calls each exercise: its id, which the
 *  style sheet draws with capitals. */
const CALLED: Record<ExerciseType, string> = {
  vibrato: 'vibrato',
  slide: 'slide',
  'long-note': 'long-note',
  'pitch-pursuit': 'pitch-pursuit',
  'mirror-melody': 'mirror-melody',
  'pitch-hold': 'pitch-hold',
  'interval-trainer': 'interval-trainer',
  'scale-runner': 'scale-runner',
  'arpeggio-jumper': 'arpeggio-jumper',
  'drone-intonation': 'drone-intonation',
  siren: 'siren',
  'call-response': 'call-response',
  'dynamic-swell': 'dynamic-swell',
  'chord-stacker': 'chord-stacker',
  'staccato-precision': 'staccato-precision',
  'routine-runner': 'routine-runner',
  'sight-singing': 'sight-singing',
  'note-reading': 'note-reading',
  'name-the-cadence': 'name-the-cadence',
  'sing-in-time': 'sing-in-time',
  warmup: 'warmup',
  'long-note-lantern': 'long-note-lantern',
  'echo-stars': 'echo-stars',
  'ng-slides-bridge': 'ng-slides-bridge',
  'lip-roll-bay': 'lip-roll-bay',
  'home-note-lighthouse': 'home-note-lighthouse',
  'first-note-stage': 'first-note-stage',
  'leap-cliffs': 'leap-cliffs',
  'harmony-lake': 'harmony-lake',
  'warm-up-path': 'warm-up-path',
}

describe('the Exercises page, in English', () => {
  it.each(Object.entries(SAID))('says what %s says', async (name, said) => {
    expect(saidIn(await SCREENS[name as Screen]())).toEqual(said)
  })

  it('calls each exercise by its id in the list of the last runs', () => {
    const called = EVERY_ID.map((type) => {
      const list = recent([{ type, score: 80, ago: 0 }])
      const name = list.querySelector('.exercise-recent-type')?.textContent
      clearAway()
      return [type, name]
    })
    expect(Object.fromEntries(called)).toEqual(CALLED)
  })

  it('names an exercise as its card does, and one without a card not at all', () => {
    const cards =
      SCREENS['the page before a first run']().querySelectorAll(
        '.exercise-card h3',
      )
    const onCards = [...cards].map((card) => card.firstChild?.textContent)
    const named = EVERY_ID.map(exerciseTitle).filter(
      (name) => name !== undefined,
    )
    expect(named.sort()).toEqual(onCards.sort())
    expect(exerciseTitle('long-note')).toBe('Long Note')
    expect(exerciseTitle('harmony-lake')).toBeUndefined()
  })
})
