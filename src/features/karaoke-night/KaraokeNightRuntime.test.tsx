// ============================================================
// Karaoke Night's list: each song of it on stage, the page's own too
// ============================================================

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const shown = vi.hoisted(() => vi.fn())
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: shown,
}))

const TRAM = {
  sessionId: 'tram',
  status: 'completed',
  createdAt: 1,
  originalFile: { name: 'Night Tram.mp3' },
  outputs: { vocal: '/tram/vocal.m4a', instrumental: '/tram/band.m4a' },
}
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  initSessionStore: async () => {},
  initGroupStore: async () => {},
  getUvrSession: (id: string) => (id === 'tram' ? TRAM : undefined),
}))

import { advance, enqueueSong, prev, restartPlaylist, stopPlaylist, } from '@/stores/karaoke-playlist-store'
import type { DemoSongManifest } from './demo-song'
import { KaraokeNightRuntime } from './KaraokeNightRuntime'

const FERRY = {
  slug: 'late-ferry-home',
  title: 'Late Ferry Home',
  artist: 'Odd Harbor',
  stems: { vocal: '/ferry/vocal.m4a', instrumental: '/ferry/band.m4a' },
} as DemoSongManifest

beforeEach(() => {
  shown.mockClear()
  stopPlaylist()
})
afterEach(() => {
  cleanup()
  stopPlaylist()
})

/** An example song is on stage, and "Night Tram" has been added behind it. */
async function mount(examples: DemoSongManifest[]) {
  const onSong = vi.fn()
  render(() => (
    <KaraokeNightRuntime onSong={onSong} examples={() => examples} />
  ))
  enqueueSong('tram', 'Mia', {
    sessionId: 'karaoke-night-demo:late-ferry-home',
    songTitle: 'Late Ferry Home · Odd Harbor',
  })
  return onSong
}

describe("tonight's list, made around an example song", () => {
  it.each([
    ['started over', restartPlaylist],
    [
      'gone back to',
      () => {
        advance()
        prev()
      },
    ],
  ])('puts the example on stage again when it is %s', async (_how, go) => {
    const onSong = await mount([FERRY])
    go()
    await vi.waitFor(() =>
      expect(onSong).toHaveBeenLastCalledWith(
        expect.objectContaining({
          sessionId: 'karaoke-night-demo:late-ferry-home',
          stems: FERRY.stems,
        }),
      ),
    )
    expect(shown).not.toHaveBeenCalled()
  })

  it('goes on to the next song when the page has no such example', async () => {
    const onSong = await mount([])
    restartPlaylist()
    await vi.waitFor(() =>
      expect(onSong).toHaveBeenLastCalledWith(
        expect.objectContaining({ sessionId: 'tram', stems: TRAM.outputs }),
      ),
    )
    expect(shown).toHaveBeenCalledOnce()
  })
})
