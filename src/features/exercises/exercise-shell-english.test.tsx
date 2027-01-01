// ============================================================
// The frame every exercise stands in, in English
// ============================================================
//
// Every screen of exercise-shell.fixture.tsx, word for word: what it shows
// and what it says to a screen reader, with the stand-in's own words as they
// are written.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./exercise-voice-take', () => ({ keepExerciseVoiceTake: vi.fn() }))
vi.mock('@/components/PitchOverTimeCanvas', () => ({
  PitchOverTimeCanvas: () => null,
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))

import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './exercise-shell.fixture'
import { clearAway, SCREENS, unheardOn } from './exercise-shell.fixture'

beforeEach(clearAway)
afterEach(clearAway)

/** The head of the frame, before the level and the score. */
const HEAD = [
  '← Back',
  'name: What is this exercise?',
  'tip: The drill',
  'The drill',
  'tip: Adaptive difficulty level (1-10). It adjusts to your recent scores.',
]

const SAID: Record<Screen, string[]> = {
  'a drill that waits': [
    ...HEAD,
    'Lv 5',
    '—',
    'picture: ',
    'The brief',
    'Start',
  ],
  'a drill that waits, after three runs': [
    'name: Your recent scores',
    'Last score',
    '72%',
    '64%',
    '58%',
    'Best 72%',
  ],
  'a drill with a start of its own': ['The brief'],
  'a timed drill': [
    'name: Auto-score timer',
    'tip: No timer. You press Stop.',
    'Manual',
    '5s',
    '10s',
    '15s',
    '30s',
    'tip: Pick any length between the presets',
    'Custom',
  ],
  'a timed drill, at a length of its own': [
    'name: Auto-score timer',
    'tip: No timer. You press Stop.',
    'Manual',
    '5s',
    '10s',
    '15s',
    '30s',
    'tip: Pick any length between the presets',
    '45s',
    'name: Custom run length in seconds',
    '45s',
  ],
  'a timed drill, past a minute': [
    'name: Auto-score timer',
    'tip: No timer. You press Stop.',
    'Manual',
    '5s',
    '10s',
    '15s',
    '30s',
    'tip: Pick any length between the presets',
    '90s',
    'name: Custom run length in seconds',
    '1:30',
  ],
  'a drill that records': [
    'Scores save without audio. After the run, choose whether to keep its temporary local replay.',
  ],
  'a drill that records and never grades': [
    'Runs save without audio. After the run, choose whether to keep its temporary local replay.',
  ],
  'a drill the microphone was refused to': [
    'Microphone access denied. Please allow mic access and try again.',
  ],
  'a drill with an example': ['Hear it first'],
  'a drill as its example sounds': ['Listen…'],
  'a run': [
    ...HEAD,
    'Lv 5',
    '72%',
    'picture: ',
    'The brief',
    'name: Hide pitch tracker',
    'tip: Hide pitch tracker',
    'On the stage',
    'name: Stop & Score',
    'tip: Stop & Score',
  ],
  'a run without its tracker': ['Show Tracker', 'On the stage'],
  'a run on the timer': ['8s', 'name: Stop', 'tip: Stop'],
  'a run the singer ends': ['name: Stop & Score', 'tip: Stop & Score'],
  'a note sung at 95': ['Perfect', 'x2'],
  'a note sung at 80': ['Great', 'x2'],
  'a note sung at 60': ['Close'],
  'a note sung at 20': ['Missed'],
  'a run that is over': [
    ...HEAD,
    'Lv 5',
    '—',
    'picture: ',
    'The brief',
    'B',
    '72%',
    'What was sung',
    'Try Again',
  ],
  'a best run': ['S', '96%New best!', 'What was sung'],
  'a run better than the last': ['B', '72%+8 vs last', 'What was sung'],
  'a run worse than the last': ['B', '72%-18 vs last', 'What was sung'],
  'a run stopped early': [
    'You stopped before the end, so this run was not scored.',
    'What was sung',
  ],
  'a run stopped early, in a drill that can say why': [
    'You stopped before the end, so this run was not scored.',
    'What was sung',
  ],
  'a run too short for a score': [
    'Sing for at least 5 seconds for a score. This run counts as practice.',
    'What was sung',
  ],
  'a run furthest off above its note': [
    'Your run',
    'Furthest off: 41¢ sharp of A3 at 1.3s',
  ],
  'a run furthest off below its note': [
    'Your run',
    'Furthest off: 33¢ flat of A3 at 1.3s',
  ],
  'a run with no note to hold': ['Your run', 'No target to compare to'],
  'the second of three runs': ['Start run 2 of 3'],
  'a browser that cannot record': [
    'This browser can score the run but cannot record a replay.',
  ],
  'a browser that cannot record a run without a score': [
    'This browser cannot record a replay.',
  ],
  'a recording that failed': [
    'No replay was captured. Your score is unchanged.',
  ],
  'a recording that failed in a run without a score': [
    'No replay was captured.',
  ],
  'a take to keep or not': [
    'Keep this take?',
    'Not saved unless you keep it.',
    'Keep',
    'name: Discard take',
    'tip: Discard take',
  ],
  'a take that is being kept': [
    'Keeping your take',
    'Saving on this device…',
    'Keeping',
  ],
  'a take that was kept': [
    'Take kept',
    'Find it in Hear Yourself, on this device.',
    'name: Dismiss',
    'tip: Dismiss',
  ],
  'a take there is no room for': [
    'Not enough storage',
    'Free some browser storage, then retry.',
    'Retry',
    'name: Discard take',
    'tip: Discard take',
  ],
  'a take that could not be kept': [
    'Could not keep it',
    'The temporary copy stays until you retry or leave.',
    'Retry',
    'name: Discard take',
    'tip: Discard take',
  ],
  'a guided dose': [
    ...HEAD,
    'Guided',
    'name: Guided practice dose',
    'Focus practice',
    '0 of 2 holds complete',
    '1 set · 2 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
    'picture: ',
    'The brief',
    'Start',
  ],
  'a guided dose under way': [
    'name: Guided practice dose',
    'Focus practice',
    'Hold 1 of 2',
    '1 set · 2 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
  ],
  'a guided hold that counts': [
    ...HEAD,
    'Guided',
    'name: Guided practice dose',
    'Focus practice',
    '1 of 2 holds complete',
    '1 set · 2 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
    'picture: ',
    'The brief',
    'Hold complete',
    'What was sung',
    'Next hold · 2 of 2',
  ],
  'a guided hold nothing was heard in': [
    ...HEAD,
    'Guided',
    'name: Guided practice dose',
    'Focus practice',
    'Hold 1 of 2 needs another try',
    '1 set · 2 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
    'picture: ',
    'The brief',
    'Hold needs another try',
    'We did not hear enough sustained voice to count this hold. Check the microphone, then try the same hold again.',
    'Retry hold · 1 of 2',
  ],
  'a guided hold stopped': [
    ...HEAD,
    'Guided',
    'name: Guided practice dose',
    'Focus practice',
    'Hold 1 of 2 paused',
    '1 set · 2 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
    'picture: ',
    'The brief',
    'Hold paused',
    'What was sung',
    'name: How did stopping feel?',
    'How did stopping feel?',
    'It felt fine; I just paused',
    'It felt uncomfortable',
  ],
  'a guided hold stopped for a pause': [
    ...HEAD,
    'Guided',
    'name: Guided practice dose',
    'Focus practice',
    'Hold 1 of 2 paused',
    '1 set · 2 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
    'picture: ',
    'The brief',
    'Hold paused',
    'What was sung',
    'Retry hold · 1 of 2',
  ],
  'a guided hold stopped for comfort': [
    ...HEAD,
    'Guided',
    'name: Guided practice dose',
    'Focus practice',
    'Dose ended',
    '1 set · 2 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
    'picture: ',
    'The brief',
    'Stopped for comfort',
    'End this dose for today. No further hold is suggested.',
    'Return to Focus reading',
  ],
  'a guided dose that is done': [
    ...HEAD,
    'Guided',
    'name: Guided practice dose',
    'Focus practice',
    'Guided dose complete',
    '1 set · 2 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
    'picture: ',
    'The brief',
    'Hold complete',
    'What was sung',
    'Return to Focus reading',
  ],
  'a guided dose of three sets, under another rule': [
    'name: Guided practice dose',
    'Focus practice',
    '0 of 3 holds complete',
    '3 sets · 1 hold · 1:30 each',
    'Stop this guided set if anything feels uncomfortable.',
  ],
  'a guided dose without a count': [
    'name: Guided practice dose',
    'Focus practice',
    'Reviewed bounded dose',
    '5s each',
    'Stop immediately if anything feels uncomfortable.',
  ],
}

describe('the frame every exercise stands in, in English', () => {
  it.each(Object.entries(SAID))('says what %s says', async (name, said) => {
    expect(saidIn(await SCREENS[name as Screen]())).toEqual(said)
  })

  it('asks after the volume by the name of the device in hand', () => {
    const hint = (device: string): string =>
      `Could not hear Merc? Start again and press volume up while he sings. Your ${device} keeps a separate volume for when the mic is on.`
    expect(unheardOn.phone()).toBe(hint('phone'))
    expect(unheardOn.iPad()).toBe(hint('iPad'))
    expect(unheardOn.tablet()).toBe(hint('tablet'))
  })
})
