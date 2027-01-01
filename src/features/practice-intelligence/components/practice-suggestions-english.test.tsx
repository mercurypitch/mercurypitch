// ============================================================
// What the app reads in a singer's practice, in English
// ============================================================
//
// Every screen of practice-suggestions.fixture.tsx, word for word: what it
// shows and what it says to a screen reader.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterAll, afterEach, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock('../practice-activity', async (original) => ({
  ...(await original<object>()),
  usePracticeActivity: vi.fn(),
}))

import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './practice-suggestions.fixture'
import { clearAway, clockRunsAgain, EVERY_ID, levelMoved, ofToday, SCREENS, weakestIs, } from './practice-suggestions.fixture'

beforeEach(clearAway)
afterEach(clearAway)
afterAll(clockRunsAgain)

const HEAD = [
  'Practice Suggestions',
  'tip: Your exercise scores and pitch accuracy are analyzed to find weak areas and suggest focused practice drills. Exercise difficulty adjusts automatically based on your performance trends.',
  '?',
  'Based on your recent practice sessions',
]

const SAID: Record<Screen, string[]> = {
  'every suggestion': [
    ...HEAD,
    'Name The Cadence Focus',
    'Practice this exercise at a reduced difficulty to build accuracy.',
    "You're averaging 41% on this exercise.",
    'Practice',
    'Pitch Range Spot Check',
    'Focus on A3, E3, C4 (your weakest notes).',
    "You're 41¢ off on A3. Range: C4-A3",
    'Practice',
    'Large Intervals Focus',
    'Practice >8 semitones (m7, M7, octave) (your weakest interval category).',
    'Only 42% accuracy on large intervals (2 sessions).',
    'Practice',
    'Hold A3',
    'Practice sustaining A3 with steady pitch to build control.',
    'You average 41¢ off on A3 across 3 attempts.',
    'Practice',
    'Weak Notes',
    'tip: 41¢ avg deviation over 3 plays',
    'A3 (41¢)',
    'tip: 32.4¢ avg deviation over 3 plays',
    'E3 (32.4¢)',
    'tip: 24¢ avg deviation over 3 plays',
    'C4 (24¢)',
  ],
  'one weak note': [
    ...HEAD,
    'Pitch Range Spot Check',
    'Focus on A3 (your weakest notes).',
    "You're 41¢ off on A3.",
    'Practice',
    'Hold A3',
    'Practice sustaining A3 with steady pitch to build control.',
    'You average 41¢ off on A3 across 3 attempts.',
    'Practice',
    'Weak Notes',
    'tip: 41¢ avg deviation over 3 plays',
    'A3 (41¢)',
  ],
  'small intervals': [
    ...HEAD,
    'Small Intervals Focus',
    'Practice ≤4 semitones (m3, M3, P4) (your weakest interval category).',
    'Only 38% accuracy on small intervals (1 sessions).',
    'Practice',
  ],
  'intervals of a middle size': [
    ...HEAD,
    'Medium Intervals Focus',
    'Practice 5-8 semitones (P5, m6, M6) (your weakest interval category).',
    'Only 38% accuracy on medium intervals (1 sessions).',
    'Practice',
  ],
  'large intervals': [
    ...HEAD,
    'Large Intervals Focus',
    'Practice >8 semitones (m7, M7, octave) (your weakest interval category).',
    'Only 38% accuracy on large intervals (1 sessions).',
    'Practice',
  ],
  'a week of practice': [
    'name: Practice activity heatmap',
    'Mon',
    'Wed',
    'Fri',
    '2026-05-03: 0 sessions',
    '2026-05-04: 0 sessions',
    '2026-05-05: 0 sessions',
    '2026-05-06: 0 sessions',
    '2026-05-07: 0 sessions',
    '2026-05-08: 1 session',
    '2026-05-09: 0 sessions',
  ],
  'the line of the last scores': ['name: Score trend sparkline'],
}

/** The drill offered when each exercise is the weakest. */
const FOCUS: Record<ExerciseType, string> = {
  vibrato: 'Vibrato Focus',
  slide: 'Slide Focus',
  'long-note': 'Long Note Focus',
  'pitch-pursuit': 'Pitch Pursuit Focus',
  'mirror-melody': 'Mirror Melody Focus',
  'pitch-hold': 'Pitch Hold Focus',
  'interval-trainer': 'Interval Trainer Focus',
  'scale-runner': 'Scale Runner Focus',
  'arpeggio-jumper': 'Arpeggio Jumper Focus',
  'drone-intonation': 'Drone Intonation Focus',
  siren: 'Siren Focus',
  'call-response': 'Call Response Focus',
  'dynamic-swell': 'Dynamic Swell Focus',
  'chord-stacker': 'Chord Stacker Focus',
  'staccato-precision': 'Staccato Precision Focus',
  'routine-runner': 'Routine Runner Focus',
  'sight-singing': 'Sight Singing Focus',
  'note-reading': 'Note Reading Focus',
  'name-the-cadence': 'Name The Cadence Focus',
  'sing-in-time': 'Sing In Time Focus',
  warmup: 'Warmup Focus',
  'long-note-lantern': 'Long Note Lantern Focus',
  'echo-stars': 'Echo Stars Focus',
  'ng-slides-bridge': 'Ng Slides Bridge Focus',
  'lip-roll-bay': 'Lip Roll Bay Focus',
  'home-note-lighthouse': 'Home Note Lighthouse Focus',
  'first-note-stage': 'First Note Stage Focus',
  'leap-cliffs': 'Leap Cliffs Focus',
  'harmony-lake': 'Harmony Lake Focus',
  'warm-up-path': 'Warm Up Path Focus',
}

describe("what the app reads in a singer's practice, in English", () => {
  it.each(Object.entries(SAID))('says what %s says', (name, said) => {
    expect(saidIn(SCREENS[name as Screen]())).toEqual(said)
  })

  it('names the drill for each exercise that can be the weakest', () => {
    const named = EVERY_ID.map((type) => {
      const title = weakestIs(type).querySelector('strong')?.textContent
      clearAway()
      return [type, title]
    })
    expect(Object.fromEntries(named)).toEqual(FOCUS)
  })

  it('says what a day on the calendar held', () => {
    expect(ofToday(0)).toBe('No practice')
    expect(ofToday(1, 80, ['practice'])).toBe('1 run (session), best 80%')
    expect(ofToday(4, 92, ['weekly', 'challenge', 'exercise'])).toBe(
      '4 runs (challenge, exercise, weekly challenge), best 92%',
    )
  })

  it("says that a drill's level went up, or that it eased", () => {
    expect(levelMoved(95)).toEqual(['Level up! This drill is now Lv 6'])
    clearAway()
    expect(levelMoved(20)).toEqual(['Level eased to Lv 4. Keep at it'])
  })
})
