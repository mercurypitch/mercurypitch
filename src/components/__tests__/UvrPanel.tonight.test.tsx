// ============================================================
// UvrPanel: the mixer under tonight's list
// ============================================================
//
// The panel gives each song a mixer of its own, and a playlist its own way of
// counting them. A list made around the song on stage turns the playlist on
// in the middle of it: a new mixer there would load the song again and the
// music would stop.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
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

interface MixerProps {
  sessionId: string
  onPickSession: (sessionId: string) => void
  onBack: () => void
}
const mounted = vi.hoisted(() => ({
  songs: [] as string[],
  mixer: null as unknown as MixerProps,
}))
vi.mock('../index', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  StemMixer: (props: MixerProps) => {
    // Once per mount, which is what is counted here.
    // eslint-disable-next-line solid/reactivity
    mounted.songs.push(props.sessionId)
    mounted.mixer = props
    return <div data-testid="stem-mixer">mixer</div>
  },
}))

import { addItem, advance, beginCurrentSong, createPlaylist, currentIndex, enqueueSong, isPlaylistActive, phase, queue, removeQueued, startPlaylist, stopPlaylist, } from '@/stores/karaoke-playlist-store'
import type { UvrView } from '../UvrPanel'
import { UvrPanel } from '../UvrPanel'

const ON_STAGE = { sessionId: 'ferry', songTitle: 'Late Ferry Home' }

const [view, setView] = createSignal<UvrView>('mixer')
const openPanel = () =>
  render(() => (
    <UvrPanel
      initialView={view()}
      initialSessionId="ferry"
      onPracticeStart={vi.fn()}
      onExport={vi.fn()}
      onClose={vi.fn()}
    />
  ))

beforeEach(async () => {
  stopPlaylist()
  setView('mixer')
  mounted.songs = []
  openPanel()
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

  it('is a new one for a song picked in the mixer’s own list, which ends this one', async () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    mounted.mixer.onPickSession('salt')
    await waitFor(() => expect(mounted.songs).toEqual(['ferry', 'salt']))
    expect(isPlaylistActive()).toBe(false)
  })

  it('asks when the browser’s Back takes it away, and comes back for who stays', async () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    setView('upload')
    expect(screen.queryByTestId('stem-mixer')).toBeNull()
    fireEvent.click(await screen.findByRole('button', { name: 'Keep singing' }))
    expect([queue().length, currentIndex(), phase()]).toEqual([2, 0, 'ready'])

    runner.songReady?.(session('ferry'))
    expect(screen.getByTestId('stem-mixer')).toBeInTheDocument()
  })

  it.each([
    ['Keep singing', [3, 1, 'ready']],
    ['End the list', [0, 0, 'idle']],
  ])(
    'asks over the page that somebody comes back to: "%s"',
    async (button, list) => {
      enqueueSong('tram', 'Mia', ON_STAGE)
      enqueueSong('salt', 'Jon', ON_STAGE)
      advance()
      beginCurrentSong()
      cleanup()
      setView('upload')
      openPanel()
      const question = await screen.findByRole('alertdialog')
      expect(question).toHaveTextContent('1 song is still waiting.')
      expect([currentIndex(), phase()]).toEqual([1, 'playing'])
      fireEvent.click(screen.getByRole('button', { name: button }))
      expect([queue().length, currentIndex(), phase()]).toEqual(list)
    },
  )

  it('leaves a saved playlist running behind the page somebody comes back to', async () => {
    const friday = await createPlaylist('Friday')
    await addItem(friday.id, { kind: 'session', refId: 'tram' })
    await addItem(friday.id, { kind: 'session', refId: 'salt' })
    startPlaylist(friday.id)
    beginCurrentSong()
    cleanup()
    setView('upload')
    openPanel()
    await Promise.resolve()
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect([queue().length, currentIndex(), phase()]).toEqual([2, 0, 'playing'])
  })

  it('starts afresh for somebody who left at the summary', () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    advance()
    advance()
    expect(phase()).toBe('summary')
    cleanup()
    openPanel()
    expect(isPlaylistActive()).toBe(false)
  })

  it('takes the list with it on the way back, once the singer has said so', async () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    mounted.mixer.onBack()
    fireEvent.click(await screen.findByRole('button', { name: 'End the list' }))
    await waitFor(() => expect(screen.queryByTestId('stem-mixer')).toBeNull())
    expect(isPlaylistActive()).toBe(false)
    expect(mounted.songs, 'no mixer is loaded on the way out').toEqual([
      'ferry',
    ])
  })
})
