// ============================================================
// Karaoke Night's list: each song of it on stage, the page's own too
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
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
const SALT = {
  ...TRAM,
  sessionId: 'salt',
  originalFile: { name: 'Salt in the Radio.mp3' },
}
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  initSessionStore: async () => {},
  initGroupStore: async () => {},
  getUvrSession: (id: string) =>
    [TRAM, SALT].find((song) => song.sessionId === id),
}))

import { askToEndList } from '@/components/tonight/tonight-stage'
import { addItem, advance, beginCurrentSong, createPlaylist, currentIndex, currentSong, enqueueSong, isPlaylistActive, jumpTo, phase, prev, queue, removeQueued, restartPlaylist, setQueuedSinger, startPlaylist, stopPlaylist, } from '@/stores/karaoke-playlist-store'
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

const FERRY_ID = 'karaoke-night-demo:late-ferry-home'
/** The page's stage, as the runtime is told of it. */
const [onStage, setOnStage] = createSignal<string | null>(FERRY_ID)

/** An example song is on stage, and "Night Tram" has been added behind it. */
async function mount(examples: DemoSongManifest[]) {
  const onSong = vi.fn(({ sessionId }: { sessionId: string }) => {
    setOnStage(sessionId)
  })
  setOnStage(FERRY_ID)
  render(() => (
    <KaraokeNightRuntime
      onSong={onSong}
      onStage={onStage}
      examples={() => examples}
    />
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

  it('is not loaded again by the next page that comes up', async () => {
    await mount([FERRY])
    advance()
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    cleanup()
    const nextPage = vi.fn()
    const open = () =>
      render(() => (
        <KaraokeNightRuntime
          onSong={nextPage}
          onStage={() => null}
          examples={() => []}
        />
      ))
    open()
    await new Promise((done) => setTimeout(done, 30))
    expect(nextPage).not.toHaveBeenCalled()

    // One that was armed before the page was there is.
    cleanup()
    jumpTo(1)
    open()
    await vi.waitFor(() => expect(nextPage).toHaveBeenCalledOnce())
  })

  it('stays as it is when its card gets a singer', async () => {
    const onSong = await mount([FERRY])
    advance()
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    setQueuedSinger(1, 'Ada')
    await new Promise((done) => setTimeout(done, 30))
    expect([currentSong()?.singerName, phase()]).toEqual(['Ada', 'ready'])
    expect(onSong).toHaveBeenCalledOnce()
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

describe("the browser's Back, which asks nobody", () => {
  const question = (): HTMLElement | null =>
    screen.queryByRole('alertdialog', { name: 'End the list?' })
  const answer = (name: string): void => {
    fireEvent.click(screen.getByRole('button', { name }))
  }

  it('ends the list on a page with no song, once somebody has said so', async () => {
    await mount([FERRY])
    setOnStage(null)
    expect(question()).toHaveTextContent('1 song is still waiting.')
    expect(isPlaylistActive()).toBe(true)
    answer('End the list')
    expect(isPlaylistActive()).toBe(false)
  })

  it('puts the song on stage again for somebody who keeps singing', async () => {
    const onSong = await mount([FERRY])
    advance()
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    enqueueSong('tram', 'Jon', { sessionId: 'tram', songTitle: 'Night Tram' })
    beginCurrentSong()
    setOnStage(null)
    answer('Keep singing')
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    expect(onSong).toHaveBeenCalledTimes(2)
    expect([phase(), queue().length]).toEqual(['ready', 3])
  })

  it('puts it on stage each time, also while its card is up', async () => {
    await mount([FERRY])
    advance()
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    enqueueSong('tram', 'Jon', { sessionId: 'tram', songTitle: 'Night Tram' })
    for (let times = 0; times < 2; times += 1) {
      setOnStage(null)
      answer('Keep singing')
      await vi.waitFor(() => expect(onStage()).toBe('tram'))
      expect(phase()).toBe('ready')
    }
  })

  it('asks no longer once Forward has brought the song back', async () => {
    await mount([FERRY])
    setOnStage(null)
    expect(question()).not.toBeNull()
    setOnStage(FERRY_ID)
    await vi.waitFor(() => expect(question()).toBeNull())
    expect(isPlaylistActive()).toBe(true)
  })

  it('leaves the question of the stage’s own Back there as the next song comes', async () => {
    await mount([FERRY])
    enqueueSong('salt', 'Jon', { sessionId: 'tram', songTitle: 'Night Tram' })
    const go = vi.fn()
    askToEndList(go)
    advance()
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    expect(question()).toHaveTextContent('1 song is still waiting.')
    answer('End the list')
    expect(go).toHaveBeenCalledOnce()
  })

  it('asks nothing when nobody waits', async () => {
    await mount([FERRY])
    advance()
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    setOnStage(null)
    expect(question()).toBeNull()
    expect(isPlaylistActive()).toBe(false)
  })

  it('takes the list back to the song before, and forward again', async () => {
    await mount([FERRY])
    advance()
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    beginCurrentSong()
    setOnStage(FERRY_ID)
    expect([currentSong()?.sessionId, phase()]).toEqual([FERRY_ID, 'ready'])
    beginCurrentSong()
    setOnStage('tram')
    expect([currentSong()?.sessionId, phase()]).toEqual(['tram', 'ready'])
  })

  it('goes back to the nearer one of a song that is in the list twice', async () => {
    await mount([FERRY])
    const tram = { sessionId: 'tram', songTitle: 'Night Tram' }
    enqueueSong('salt', '', tram)
    enqueueSong('tram', 'Jon', tram)
    enqueueSong('salt', 'Ada', tram)
    jumpTo(4)
    await vi.waitFor(() => expect(onStage()).toBe('salt'))
    setOnStage('tram')
    expect(currentSong()?.singerName).toBe('Jon')
  })

  it.each([
    ['End the list', 'another', false],
    ['Keep singing', 'tram', true],
  ])(
    'asks before a song that is not in it takes over: "%s"',
    async (button, staged, goesOn) => {
      await mount([FERRY])
      advance()
      await vi.waitFor(() => expect(onStage()).toBe('tram'))
      enqueueSong('tram', 'Jon', { sessionId: 'tram', songTitle: 'Night Tram' })
      setOnStage('another')
      expect(question()).toHaveTextContent('1 song is still waiting.')
      answer(button)
      await vi.waitFor(() => expect(onStage()).toBe(staged))
      expect(isPlaylistActive()).toBe(goesOn)
    },
  )

  it('asks about a song added to a saved playlist, which is saved nowhere', async () => {
    await mount([FERRY])
    stopPlaylist()
    const friday = await createPlaylist('Friday')
    await addItem(friday.id, { kind: 'session', refId: 'tram' })
    startPlaylist(friday.id)
    await vi.waitFor(() => expect(onStage()).toBe('tram'))
    enqueueSong('salt', 'Jon', { sessionId: 'tram', songTitle: 'Night Tram' })
    setOnStage(null)
    expect(question()).toHaveTextContent('1 song is still waiting.')
    answer('End the list')
    expect(isPlaylistActive()).toBe(false)
  })

  it('leaves a saved playlist at its place behind the page', async () => {
    await mount([FERRY])
    stopPlaylist()
    const friday = await createPlaylist('Friday')
    await addItem(friday.id, { kind: 'session', refId: 'tram' })
    await addItem(friday.id, { kind: 'session', refId: 'salt' })
    startPlaylist(friday.id)
    advance()
    await vi.waitFor(() => expect(onStage()).toBe('salt'))
    beginCurrentSong()
    for (const song of [null, 'another', 'tram', 'salt']) {
      setOnStage(song)
      expect(question()).toBeNull()
      expect([currentIndex(), phase()]).toEqual([1, 'playing'])
    }
  })

  it('leaves a song that was taken off alone', async () => {
    await mount([FERRY])
    removeQueued(1)
    setOnStage(null)
    expect(question()).toBeNull()
  })
})
