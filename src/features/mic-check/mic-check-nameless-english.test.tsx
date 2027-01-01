// ============================================================
// The mic check, held to its English, over inputs without a name
// ============================================================
//
// A browser names no input before it may use the microphone, and some never
// get a name. These are the states of check-states.fixture.tsx whose
// sentences name an input, with that name gone. Written on the code as it was
// before its words became messages.

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/voice-session', () => ({ createVoiceSession: vi.fn() }))
vi.mock('@/lib/mic-lock', async (original) => ({
  ...(await original<object>()),
  micLockStatus: vi.fn(),
  onMicLockChange: vi.fn(),
}))

import type { Said } from './check-said.fixture'
import { read } from './check-said.fixture'
import type { InputName, State } from './check-states.fixture'
import { NAMELESS, plugIn, STATES, unplug } from './check-states.fixture'

/** Which state, which inputs have no name, and what it says then. */
const SAYS_WITHOUT_A_NAME: [State, InputName[], Said][] = [
  [
    'a voice is heard',
    ['scarlett'],
    {
      verdict: [
        'We hear you on this input',
        'Now hold a note, and watch it land on its key.',
      ],
      changed: [
        'Heard you on an unnamed input',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'a note in tune',
    ['scarlett'],
    {
      verdict: [
        'Hearing you sing on this input',
        'Each note you hold lands on its key.',
      ],
      changed: [
        'Heard you on an unnamed input',
        'Listening on an unnamed input',
      ],
      also: ['A4', 'in tune440.0 Hz', 'Input 1'],
    },
  ],
  [
    'six seconds of a quiet room',
    ['scarlett'],
    {
      verdict: [
        'Nothing is reaching us from this input',
        'Six seconds without a sound. Check that this is the input you are singing into, that it is not muted, and that its gain is up.',
        'Reopen the microphone',
      ],
      changed: [
        'Nothing has reached us from an unnamed input',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'nothing comes, and then something does',
    ['scarlett'],
    {
      verdict: [
        'We hear you on this input',
        'Now hold a note, and watch it land on its key.',
      ],
      changed: [
        'Sound is coming from an unnamed input again',
        'Heard you on an unnamed input',
        'An unnamed input went completely silent',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'nothing at all comes',
    ['scarlett'],
    {
      verdict: [
        'This input is sending pure silence',
        'Not a quiet room: nothing at all. It is muted in your system or on the device, or another app has taken exclusive control of it.',
        'Reopen the microphone',
      ],
      changed: [
        'An unnamed input went completely silent',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'the system pauses it',
    ['scarlett'],
    {
      verdict: [
        'Your system paused this input',
        'It is still connected, but nothing comes through: a call, another app or a system mute has it. It comes back by itself when that lets go.',
      ],
      changed: [
        'Your system paused an unnamed input',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'the system gives it back',
    ['scarlett'],
    {
      verdict: ['Listening on this input', 'Say something, or sing a note.'],
      changed: [
        'An unnamed input is coming through again',
        'Your system paused an unnamed input',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'it stops by itself',
    ['scarlett'],
    {
      verdict: [
        'This input went away',
        'It was unplugged or switched off, or the system took it back. Pick another input below, or plug it back in and restart.',
        'Reopen the microphone',
      ],
      changed: [
        'An unnamed input stopped: unplugged, off or taken back',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'another input becomes the default',
    ['scarlett'],
    {
      verdict: [
        'Your system switched its default to Realtek',
        'MercuryPitch is still hearing this input. Listen to Realtek instead, or make this input the default again in your sound settings.',
        'Listen to the new default',
      ],
      changed: [
        'System default moved from an unnamed input to Realtek',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'another input becomes the default',
    ['realtek'],
    {
      verdict: [
        'Your system switched its default to another input',
        'MercuryPitch is still hearing Scarlett 4i4 USB. Listen to another input instead, or make Scarlett 4i4 USB the default again in your sound settings.',
        'Listen to the new default',
      ],
      changed: [
        'System default moved from Scarlett 4i4 USB to an unnamed input',
        'Listening on Scarlett 4i4 USB',
      ],
      also: ['Input 2'],
    },
  ],
  [
    'another input becomes the default',
    ['scarlett', 'realtek'],
    {
      verdict: [
        'Your system switched its default to another input',
        'MercuryPitch is still hearing this input. Listen to another input instead, or make this input the default again in your sound settings.',
        'Listen to the new default',
      ],
      changed: [
        'System default moved from an unnamed input to an unnamed input',
        'Listening on an unnamed input',
      ],
      also: ['Input 1', 'Input 2'],
    },
  ],
  [
    'two inputs come, where only the one for calls was listed',
    ['scarlett'],
    {
      verdict: [
        'Check your microphone',
        'Start a check and say something, or sing. You will see what reaches MercuryPitch, which input it came through, and anything that changes while you watch.',
      ],
      changed: [
        'An unnamed input is now the system default',
        'Realtek connected',
        'An unnamed input connected',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'an input comes, and the calls go to it',
    ['jabra'],
    {
      verdict: [
        'Check your microphone',
        'Start a check and say something, or sing. You will see what reaches MercuryPitch, which input it came through, and anything that changes while you watch.',
      ],
      changed: [
        'An unnamed input is now the default for calls',
        'An unnamed input connected',
      ],
      also: ['Input 3', 'Default for calls'],
    },
  ],
  [
    'the one being heard is pulled out',
    ['scarlett'],
    {
      verdict: ['Listening on this input', 'Say something, or sing a note.'],
      changed: [
        'System default moved from an unnamed input to Realtek',
        'An unnamed input disconnected',
        'Listening on an unnamed input',
      ],
    },
  ],
  [
    'over to another input',
    ['realtek'],
    {
      verdict: ['Listening on this input', 'Say something, or sing a note.'],
      changed: [
        'Switched to an unnamed input',
        'Listening on Scarlett 4i4 USB',
      ],
      also: [
        'Input 2',
        "MercuryPitch is using the input you picked until you reload. To keep it, make it the default input in your system's sound settings.",
        'Use the system default',
      ],
    },
  ],
  [
    'over to another input, and no sound from it',
    ['realtek'],
    {
      verdict: ['Listening on this input', 'Say something, or sing a note.'],
      changed: [
        'An unnamed input opened, but sent no sound at all',
        'Switched to an unnamed input',
        'Listening on Scarlett 4i4 USB',
      ],
      also: [
        'Input 2',
        "MercuryPitch is using the input you picked until you reload. To keep it, make it the default input in your system's sound settings.",
        'Use the system default',
      ],
    },
  ],
  [
    'over to another input, which does not open',
    ['scarlett'],
    {
      verdict: ['Listening on this input', 'Say something, or sing a note.'],
      changed: [
        'Realtek would not open, so MercuryPitch went back to the system default, an unnamed input',
        'Listening on an unnamed input',
      ],
      also: ['Input 1'],
    },
  ],
  [
    'over to another input, which does not open',
    ['realtek'],
    {
      verdict: [
        'Listening on Scarlett 4i4 USB',
        'Say something, or sing a note.',
      ],
      changed: [
        'An unnamed input would not open, so MercuryPitch went back to the system default, Scarlett 4i4 USB',
        'Listening on Scarlett 4i4 USB',
      ],
      also: ['Input 2'],
    },
  ],
  [
    'over to another input, which does not open',
    ['scarlett', 'realtek'],
    {
      verdict: ['Listening on this input', 'Say something, or sing a note.'],
      changed: [
        'An unnamed input would not open, so MercuryPitch went back to the system default, an unnamed input',
        'Listening on an unnamed input',
      ],
      also: ['Input 1', 'Input 2'],
    },
  ],
  [
    'back to the default',
    ['scarlett'],
    {
      verdict: ['Listening on this input', 'Say something, or sing a note.'],
      changed: [
        'Back on the system default, an unnamed input',
        'Listening on Realtek',
      ],
      also: ['Input 1'],
    },
  ],
]

describe('the mic check over inputs without a name', () => {
  afterEach(unplug)

  it.each(SAYS_WITHOUT_A_NAME)(
    'says this: %s, with no name for %s',
    async (state, without, said) => {
      plugIn(without)
      expect(read(await STATES[state]())).toEqual({
        changed: [],
        also: [],
        ...said,
      })
    },
  )
})

it('holds each of the states without a name', () => {
  expect(
    SAYS_WITHOUT_A_NAME.map(([state, without]) => [state, without]),
  ).toEqual(NAMELESS)
})
