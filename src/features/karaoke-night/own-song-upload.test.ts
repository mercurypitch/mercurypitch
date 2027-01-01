// ============================================================
// Own song upload: what somebody reads when the connection went
// ============================================================

import { afterEach, expect, it, vi } from 'vitest'
import { SPLITTER_NOT_LOADED_MESSAGE, SPLITTER_NOT_STARTED_MESSAGE, SPLITTER_UNAVAILABLE_MESSAGE, } from '@/lib/splitter-messages'

const WORKFLOW = '@/lib/uvr-song-preparation'
vi.mock('@/lib/audio-duration', () => ({ audioDurationSecs: async () => 190 }))
vi.mock('./funnel', () => ({ trackKaraoke: vi.fn() }))

const song = new File(['song'], 'My first song.mp3', { type: 'audio/mpeg' })

/** The module holds the song in work, so every case gets a page of its own. */
async function bring(): Promise<string> {
  const { bringSong, uploadBusy, uploadError } =
    await import('./own-song-upload')
  await bringSong(song, () => {})
  expect(uploadBusy()).toBe(false)
  return uploadError()
}

afterEach(() => {
  vi.doUnmock(WORKFLOW)
  vi.resetModules()
})

it.each([
  [SPLITTER_NOT_LOADED_MESSAGE, 'downloadStopped'],
  [SPLITTER_UNAVAILABLE_MESSAGE, 'downloadUnavailable'],
  [SPLITTER_NOT_STARTED_MESSAGE, 'notSplitHere'],
])('says "%s" in the words of the page (%s)', async (message, key) => {
  vi.doMock(WORKFLOW, () => ({
    prepareUvrSong: async () => ({ status: 'error', message }),
  }))
  vi.doMock('./own-song.messages', () => ({ OWN_SONG: { [key]: 'Übersetzt' } }))
  expect(await bring()).toBe('Übersetzt')
  vi.doUnmock('./own-song.messages')
})

it('asks for a reload where a part of the page did not come', async () => {
  vi.doMock(WORKFLOW, () => {
    throw new TypeError('Failed to fetch dynamically imported module')
  })
  expect(await bring()).toBe(
    "Part of this page didn't load. Check your connection, then reload the page.",
  )
})
