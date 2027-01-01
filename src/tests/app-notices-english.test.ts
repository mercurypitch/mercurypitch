// ============================================================
// What the engines and the stores say in English, word for word
// ============================================================
//
// The notices raised under a room rather than by it: a sound the browser
// would not start, a sound that stopped under an open microphone, a
// microphone that went away, and the melodies, the new best and the imported
// song the storage would not take. The voice-rest timer's are held in
// voice-rest-english.test.tsx, the run that could not be saved in
// session-save-failure.test.ts, a microphone that would not open in
// mic-notices-english.test.ts, and the iPhone's sound that nothing brings back
// in the app's own keep-output.test.ts.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Happened } from './app-notices.fixture'
import { HAPPENED } from './app-notices.fixture'

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.restoreAllMocks()
})

const BLOCKED = 'Audio playback blocked. Tap or click anywhere to enable sound'

const SAID: Record<Happened, string[]> = {
  'a count-in click the browser blocks': [BLOCKED],
  'a metronome click the browser blocks': [BLOCKED],
  'a drum the browser blocks': [BLOCKED],
  'a sound that stops under an open microphone': [
    'Audio interrupted. Tap or click anywhere to resume',
  ],
  'a microphone that goes away': [
    'Microphone disconnected. It may have been unplugged or taken by another app.',
  ],
  'melodies over a full storage': [
    'There is no room left: recent melody changes could not be saved. Free up space to keep your edits.',
  ],
  'melodies over a storage that fails': [
    'Could not save melody changes on this device.',
  ],
  'a new best over a full storage': [
    'Your new best could not be saved on this device. There may be no room left.',
  ],
  'an imported song over a full storage': [
    'There is no room left to save this song. You can play it now, but it will be gone the next time you open Mercury Pitch.',
  ],
}

describe('what is said under a room', () => {
  it.each(Object.keys(SAID) as Happened[])('says it of %s', async (what) => {
    expect(await HAPPENED[what]()).toEqual(SAID[what])
  })
})
