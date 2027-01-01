// ============================================================
// UvrPanel: the mixer under tonight's list
// ============================================================
//
// The panel gives each song a mixer of its own, and a playlist its own way of
// counting them. A list made around the song on stage turns the playlist on
// in the middle of it: a new mixer there would load the song again and the
// music would stop.

import { cleanup, render, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/app-store'

const runner = vi.hoisted(() => ({
  songReady: null as null | ((session: unknown) => void),
}))
vi.mock('@/features/stem-mixer/karaoke-playlist-runner', () => ({
  ensureSessionHydrated: (session: unknown) => Promise.resolve(session),
  useKaraokePlaylistRunner: (ready: (session: unknown) => void) => {
    runner.songReady = ready
  },
}))

function session(sessionId: string): UvrSession {
  return {
    sessionId,
    status: 'completed',
    originalFile: { name: `${sessionId}.mp3` },
    createdAt: 1,
    mode: 'separate',
    progress: 100,
    outputs: {
      vocal: `blob:${sessionId}-vocal`,
      instrumental: `blob:${sessionId}-instrumental`,
    },
  } as unknown as UvrSession
}

vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isSessionStoreReady: () => true,
  getUvrSession: session,
}))

const mounted = vi.hoisted(() => ({ songs: [] as string[] }))
vi.mock('../index', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  StemMixer: (props: { sessionId: string }) => {
    // Once per mount, which is what is counted here.
    // eslint-disable-next-line solid/reactivity
    mounted.songs.push(props.sessionId)
    return <div data-testid="stem-mixer">mixer</div>
  },
}))

import { advance, enqueueSong, removeQueued, startPlaylist, stopPlaylist, } from '@/stores/karaoke-playlist-store'
import { UvrPanel } from '../UvrPanel'

const ON_STAGE = { sessionId: 'ferry', songTitle: 'Late Ferry Home' }

beforeEach(async () => {
  stopPlaylist()
  mounted.songs = []
  render(() => (
    <UvrPanel
      initialView="mixer"
      initialSessionId="ferry"
      onPracticeStart={vi.fn()}
      onExport={vi.fn()}
      onClose={vi.fn()}
    />
  ))
  await waitFor(() => expect(mounted.songs).toEqual(['ferry']))
})

afterEach(() => {
  cleanup()
  stopPlaylist()
})

describe('the mixer under tonight’s list', () => {
  it('is the same one after a song is added, and after it is taken off', () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    expect(mounted.songs).toEqual(['ferry'])
    removeQueued(1)
    expect(mounted.songs).toEqual(['ferry'])
  })

  it('goes only when the next song is there', () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    advance()
    expect(mounted.songs).toEqual(['ferry'])
    runner.songReady?.(session('tram'))
    expect(mounted.songs).toEqual(['ferry', 'tram'])
  })

  it('is a new one for a second list, each song in turn', () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    enqueueSong('salt', 'Jon', ON_STAGE)
    advance()
    runner.songReady?.(session('tram'))
    advance()
    runner.songReady?.(session('salt'))
    expect(mounted.songs).toEqual(['ferry', 'tram', 'salt'])
    startPlaylist('nowhere')
    expect(mounted.songs).toEqual(['ferry', 'tram', 'salt'])
  })
})
