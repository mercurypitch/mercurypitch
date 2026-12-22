// ============================================================
// What the mixer says of a song in the pseudo-language
// ============================================================
//
// Everything the mixer has words for, made to happen to a song (the table in
// song-notices.fixture.ts), with the app in English and then in the
// pseudo-language: each line comes through the language layer
// (karaoke-stage.messages.ts). What still reads the same inside one is a
// system's name and what a loader said went wrong, both English in every
// language. The walk is held to the messages the stage's own leaves to it.

import { afterEach, describe, expect, it, vi } from 'vitest'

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
vi.mock('@/components/karaoke-stage.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_STAGE } = await importOriginal<{ KARAOKE_STAGE: object }>()
  return { KARAOKE_STAGE: noteAsked('i18n:karaoke-stage', KARAOKE_STAGE) }
})

import { withLocale } from '@/lib/i18n/testing'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Happened } from './song-notices.fixture'
import { DEVICES, HAPPENED, SONG_NOTICES } from './song-notices.fixture'
import { needsStreamingMessage } from './stem-memory'
import { streamedTooLongMessage } from './streamed-vocal-samples'

afterEach(() => {
  vi.unstubAllGlobals()
})

type Device = keyof typeof DEVICES

/** What a device says of a song it cannot hold, and of one it cannot read. */
function tooMuchFor(device: Device): string[] {
  const restore = DEVICES[device]()
  const said = [needsStreamingMessage('no-decoder'), streamedTooLongMessage()]
  restore()
  return said
}

/** The system's names, and the loader's own word for what stopped it. */
const NAMES = /iPadOS|iOS|store is gone/gu

/** The English letters of a line, less the names in it. */
const english = (line: string): string =>
  line.replace(NAMES, '').replace(/[^a-z]/giu, '')

describe('what the mixer says of a song, in the pseudo-language', () => {
  it.each(Object.keys(DEVICES) as Device[])(
    'turns what %s says of a song it cannot hold',
    (device) => {
      for (const line of tooMuchFor(device)) expect(english(line)).not.toBe('')
      const turned = withLocale('en-XA', () => tooMuchFor(device))
      expect(turned.map(english)).toEqual(['', ''])
    },
  )

  it.each(Object.keys(HAPPENED) as Happened[])(
    'turns what is said when %s',
    async (what) => {
      const said = await HAPPENED[what]()
      expect(said.map(english).join('')).not.toBe('')
      const turned = await withLocale('en-XA', HAPPENED[what])
      expect(turned).toHaveLength(said.length)
      expect(turned.map(english).join('')).toBe('')
    },
  )

  it('says every message the stage leaves to it', async () => {
    forgetAsked()
    for (const device of Object.keys(DEVICES) as Device[]) tooMuchFor(device)
    for (const happen of Object.values(HAPPENED)) await happen()
    expect(
      neverAsked('i18n:karaoke-stage').filter((key) =>
        SONG_NOTICES.includes(key),
      ),
    ).toEqual([])
  })
})
