// ============================================================
// What the mixer says of a song in English, word for word
// ============================================================
//
// The notices the Karaoke room raises over its stage, and the reasons its
// card gives for a song that cannot play: a song too big or too long for
// the device in hand (a phone, an iPad, an Android tablet), stems that did
// not come, a sound that stopped, a key that cannot be changed, a
// microphone that let go, and lyrics timed from the singing. What Find my
// key says is held in key-shift-english.test.tsx.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, describe, expect, it, vi } from 'vitest'

// The silent <audio> that unlocks playback on iOS is a browser concern, and
// jsdom cannot play it.
vi.mock('@/lib/audio-unlock', () => ({
  installAudioUnlock: () => () => undefined,
  unlockAudio: () => undefined,
  unlockForPlayback: (ensure: () => AudioContext | null) => ensure(),
}))
vi.mock('@/lib/mic-manager', async () => import('./failing-audio.fixture'))
vi.mock('@/lib/mic-sentinel', () => ({
  registerMicIndicator: () => () => undefined,
}))
vi.mock('./stem-key-control', async (importOriginal) => {
  const { failingKeys } = await import('./failing-audio.fixture')
  return failingKeys(await importOriginal())
})

import type { Happened } from './song-notices.fixture'
import { DEVICES, HAPPENED } from './song-notices.fixture'
import { needsStreamingMessage } from './stem-memory'
import { streamedTooLongMessage } from './streamed-vocal-samples'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('a song the device cannot hold', () => {
  const update = (system: string): string =>
    `${system} 26 or later streams it: update ${system} in Settings, General, Software Update. Or choose another song.`
  const SAID: Record<keyof typeof DEVICES, [noun: string, help: string]> = {
    'an iPhone': ['phone', update('iOS')],
    'an iPad': ['iPad', update('iPadOS')],
    'an Android tablet': [
      'tablet',
      'An updated Android System WebView streams it: update it in Google Play. Or choose another song.',
    ],
    'a system it does not know': ['phone', 'Choose another song.'],
  }

  it.each(Object.keys(SAID) as (keyof typeof DEVICES)[])(
    'says so on %s, and what would help',
    (device) => {
      const [noun, help] = SAID[device]
      const restore = DEVICES[device]()
      try {
        expect(needsStreamingMessage('no-decoder')).toBe(
          `This song is too big for this ${noun} to play in one piece. ${help}`,
        )
        expect(streamedTooLongMessage()).toBe(
          `This song is too long for this ${noun} to find its notes. The music and the lyrics still play.`,
        )
      } finally {
        restore()
      }
    },
  )
})

describe('a song in the mixer', () => {
  const LOST =
    'Stems could not be loaded. Audio data may have been lost after a page reload.'
  const SAID: Record<Happened, string[]> = {
    'its stems did not come': [LOST, LOST],
    'its loader stopped and said why': [
      'store is gone',
      'Stem loading failed: store is gone',
    ],
    'its loader stopped and said nothing': [
      'Failed to load stems',
      'Stem loading failed: Failed to load stems',
    ],
    'its sound stopped by itself': [
      'The music stopped playing. Press play to carry on.',
    ],
    'its key cannot be changed': [
      'Changing the key is not available right now, so the song plays in its original key.',
    ],
    'the microphone could not be had': ['Microphone unavailable'],
    'the microphone was taken away': ['Microphone was disconnected.'],
    'its lyrics got their times from the singing': [
      'Lines timed to the singing',
    ],
  }

  it.each(Object.keys(SAID) as Happened[])('says when %s', async (what) => {
    expect(await HAPPENED[what]()).toEqual(SAID[what])
  })
})
