// ============================================================
// The plus on the karaoke stage
// ============================================================
//
// An upright phone adds songs with the plus: the last button of the row, where
// the key's was. The song list's button goes from the head, since the plus
// does its work, and the key is in More. A phone on its side, a tablet, a
// computer and a television keep both buttons, and so does a stage with no songs
// to add.

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { createSignal, Show } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type { KaraokeMobileStageProps } from '@/components/KaraokeMobileStage'
import { KaraokeMobileStage } from '@/components/KaraokeMobileStage'
import styles from '@/components/KaraokeMobileStage.module.css'
import type { KeyShiftBinding } from '@/components/key-shift/KeyShiftControl'
import { Tonight } from '@/components/tonight/Tonight'
import { askToEndList } from '@/components/tonight/tonight-stage'
import sheetStyles from '@/components/tonight/TonightSheet.module.css'

const view = vi.hoisted(() => ({
  turn: (_sideways: boolean): void => {},
  wide: false,
  tablet: false,
}))

vi.mock('@/lib/use-viewport', async (importOriginal) => {
  const { createSignal } = await import('solid-js')
  const [sideways, setSideways] = createSignal(false)
  view.turn = (next) => {
    setSideways(next)
  }
  return {
    ...(await importOriginal<Record<string, unknown>>()),
    createReactiveMatch: () => () => view.wide,
    isNarrow: () => !view.wide && !view.tablet,
    isShortTouchLandscape: sideways,
  }
})

const SONGS = [
  ['ferry', 'Late Ferry Home.mp3'],
  ['tram', 'Night Tram.mp3'],
].map(([sessionId, name], at) => ({
  sessionId,
  status: 'completed',
  createdAt: at,
  outputs: {},
  originalFile: { name },
}))

vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getAllUvrSessionsReactive: () => SONGS,
  getUvrSession: (id: string) => SONGS.find((song) => song.sessionId === id),
}))

import { addItem, advance, createPlaylist, currentSong, enqueueSong, phase, queue, stopPlaylist, } from '@/stores/karaoke-playlist-store'

beforeAll(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
})

beforeEach(() => {
  stopPlaylist()
  view.wide = false
  view.tablet = false
  view.turn(false)
})

afterEach(() => {
  cleanup()
  stopPlaylist()
})

const key = (over: Partial<KeyShiftBinding> = {}): KeyShiftBinding => ({
  value: () => -2,
  heard: () => -2,
  onChange: vi.fn(),
  keyLabel: () => 'G major',
  suggestion: () => null,
  onFindKey: vi.fn(),
  disabledReason: () => undefined,
  ...over,
})

function makeProps(
  over: Partial<KaraokeMobileStageProps> = {},
): KaraokeMobileStageProps {
  return {
    songTitle: 'Late Ferry Home',
    sessionId: 'ferry',
    playing: () => true,
    loading: () => false,
    loadError: () => '',
    elapsed: () => 10,
    duration: () => 180,
    onPlay: vi.fn(),
    onPause: vi.fn(),
    onSeekToStart: vi.fn(),
    seekTo: vi.fn(),
    hasPrevItem: () => true,
    hasNextItem: () => true,
    onPrevItem: vi.fn(),
    onNextItem: vi.fn(() => advance()),
    autoplayEnabled: () => false,
    onToggleAutoplay: vi.fn(),
    vocal: () => ({ muted: false, volume: 0.8 }),
    onToggleVocal: vi.fn(),
    onVocalVolume: vi.fn(),
    parsedLyrics: () =>
      new Map([
        [0, { time: 8, endTime: 12, words: ['Last', 'ferry'], key: 'l0' }],
      ]),
    currentLineIdx: () => 0,
    lyricsLoading: () => false,
    computeActiveWord: () => ({ activeUpTo: 0, charProgress: 0, fraction: 0 }),
    onLineClick: vi.fn(),
    playlistOverlayActive: () => false,
    onPlaylistStart: vi.fn(),
    onPlaylistSkip: vi.fn(),
    onPickSession: vi.fn(),
    onBack: vi.fn(),
    micActive: () => true,
    onToggleMic: vi.fn(),
    keyControl: key(),
    ...over,
  }
}

const mount = (over?: Partial<KaraokeMobileStageProps>) => {
  const props = makeProps(over)
  render(() => (
    <>
      {KaraokeMobileStage(props)}
      <Tonight stageUp={() => true} />
    </>
  ))
  return props
}
const row = (): (string | null)[] =>
  within(document.querySelector<HTMLElement>(`.${styles.transport}`)!)
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label'))
const plus = (): HTMLElement | null => screen.queryByTestId('stage-plus')
const focused = (): HTMLElement => document.activeElement as HTMLElement
const keyButton = (): HTMLElement | null =>
  screen.queryByTestId('mobile-key-shift')
const songList = (): HTMLElement | null =>
  screen.queryByLabelText('Open the song list')
const more = (): HTMLElement => {
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  return screen.getByRole('dialog', { name: 'More' })
}

describe('the plus on an upright phone', () => {
  it('ends the row, in place of the key and the song list', () => {
    mount()
    expect(row().at(-1)).toBe('Add a song')
    expect([keyButton(), songList()]).toEqual([null, null])
  })

  it.each([
    ['with lyrics', undefined],
    ['without lyrics', () => new Map<number, never>()],
  ])('is there %s', (_song, parsedLyrics) => {
    mount(parsedLyrics && { parsedLyrics })
    expect(row().at(-1)).toBe('Add a song')
  })

  it('asks the page for its songs as it opens, and not before', () => {
    const onAddingSongs = vi.fn()
    mount({ onAddingSongs })
    expect(onAddingSongs).not.toHaveBeenCalled()
    fireEvent.click(plus()!)
    expect(onAddingSongs).toHaveBeenCalledOnce()
  })

  it('opens with a double tap, whose second half lands on the close button', () => {
    document.elementFromPoint = () => null
    mount()
    const finger = { detail: 1, clientX: 350, clientY: 781 }
    fireEvent.click(plus()!, finger)
    fireEvent.click(screen.getByRole('button', { name: 'Close' }), finger)
    fireEvent.click(screen.getByRole('button', { name: 'Night Tram' }))
    fireEvent.click(screen.getByRole('button', { name: 'Add to the list' }))
    expect(queue().map((entry) => entry.sessionId)).toEqual(['ferry', 'tram'])
  })

  it('opens with a double tap on the last card, whose second half lands beside the sheet', () => {
    document.elementFromPoint = () => null
    enqueueSong('tram', 'Mia', { sessionId: 'ferry', songTitle: 'Late' })
    advance()
    advance()
    mount()
    const finger = { detail: 1, clientX: 195, clientY: 280 }
    const card = screen.getByText('That was the last song').parentElement!
    fireEvent.click(
      within(card).getByRole('button', { name: 'Add a song' }),
      finger,
    )
    const veil = document.querySelector(`.${sheetStyles.veil}`)!
    fireEvent.click(veil, finger)
    expect(veil.parentElement).toHaveClass(sheetStyles.open)
  })

  it('stays when the other controls go', () => {
    mount()
    expect(plus()).toHaveAttribute('data-controls-stay')
  })

  it('adds a song in three taps, and the one on stage plays on', () => {
    const props = mount()
    fireEvent.click(plus()!)
    fireEvent.click(screen.getByRole('button', { name: 'Night Tram' }))
    fireEvent.click(screen.getByRole('button', { name: 'Add to the list' }))

    expect(queue().map((entry) => entry.songTitle)).toEqual([
      'Late Ferry Home',
      'Night Tram',
    ])
    expect(phase()).toBe('playing')
    for (const untouched of [
      props.onPickSession,
      props.onNextItem,
      props.onPause,
      props.onPlay,
    ]) {
      expect(untouched).not.toHaveBeenCalled()
    }
  })

  it('leaves the focus in the sheet as one stage goes and the next comes', async () => {
    const [song, setSong] = createSignal('ferry')
    render(() => (
      <>
        <button>Sing this song</button>
        <Show when={song()} keyed>
          {(sessionId) => KaraokeMobileStage(makeProps({ sessionId }))}
        </Show>
        <Tonight stageUp={() => true} />
      </>
    ))
    // The page's button had the focus as the stage came up, and gets it back.
    setSong('')
    screen.getByText('Sing this song').focus()
    setSong('ferry')
    fireEvent.click(plus()!)
    fireEvent.click(screen.getByRole('button', { name: 'Night Tram' }))
    await Promise.resolve()
    const name = screen.getByLabelText('Who sings?')
    name.focus()
    const lost = vi.fn()
    name.addEventListener('blur', lost)

    setSong('tram')
    await Promise.resolve()
    expect(name).toHaveFocus()
    expect(lost).not.toHaveBeenCalled()
  })

  it('asks about the songs that wait on the close button of a card', async () => {
    enqueueSong('tram', 'Mia', { sessionId: 'ferry', songTitle: 'Late' })
    enqueueSong('ferry', 'Jon', { sessionId: 'ferry', songTitle: 'Late' })
    advance()
    mount({ playlistOverlayActive: () => true })
    fireEvent.click(screen.getByRole('button', { name: 'End the list' }))

    const question = screen.getByRole('alertdialog', { name: 'End the list?' })
    expect(question).toHaveTextContent('1 song is still waiting.')
    expect(queue()).toHaveLength(3)
    fireEvent.click(
      within(question).getByRole('button', { name: 'End the list' }),
    )
    expect(queue()).toHaveLength(0)
  })

  it('leaves the focus in the question as the next stage comes', async () => {
    const [song, setSong] = createSignal('ferry')
    render(() => (
      <>
        <Show when={song()} keyed>
          {(sessionId) => KaraokeMobileStage(makeProps({ sessionId }))}
        </Show>
        <Tonight stageUp={() => true} />
      </>
    ))
    enqueueSong('tram', 'Mia', { sessionId: 'ferry', songTitle: 'Late' })
    askToEndList(vi.fn())
    const question = screen.getByRole('alertdialog', { name: 'End the list?' })
    await waitFor(() => expect(question).toContainElement(focused()))

    setSong('tram')
    await Promise.resolve()
    expect(question).toContainElement(focused())
  })

  it('leaves the key in More, which says what Find my key finds', () => {
    const songKey = key({
      holdNotices: vi.fn(),
      notice: () => ({ message: 'A good fit', tone: 'success' }),
    })
    mount({ keyControl: songKey })
    const sheet = within(more())
    fireEvent.click(sheet.getByRole('button', { name: /raise|higher|up/i }))

    expect(songKey.onChange).toHaveBeenCalledExactlyOnceWith(-1)
    expect(songKey.holdNotices).toHaveBeenCalledExactlyOnceWith(true)
    expect(sheet.getByText('A good fit')).toBeInTheDocument()
  })

  it('goes on after the last song, from the card', () => {
    enqueueSong('tram', 'Mia', { sessionId: 'ferry', songTitle: 'Late' })
    advance()
    advance()
    mount()
    expect(screen.getByText('That was the last song')).toBeInTheDocument()
    const card = screen.getByText('That was the last song').parentElement!
    fireEvent.click(within(card).getByRole('button', { name: 'Add a song' }))
    fireEvent.click(screen.getByRole('button', { name: /Late Ferry Home/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Add to the list' }))
    expect(phase()).toBe('ready')
    expect(currentSong()?.sessionId).toBe('ferry')
  })
})

describe('where there is no plus', () => {
  it.each([
    ['on its side', () => view.turn(true), {}],
    ['on a wide screen', () => (view.wide = true), {}],
    ['on a tablet', () => (view.tablet = true), {}],
  ])('the key and the song list keep their buttons %s', (_where, go, over) => {
    go()
    mount(over)
    expect(plus()).toBeNull()
    expect(keyButton()).toBeInTheDocument()
    expect(songList()).toBeInTheDocument()
    expect(within(more()).queryByTestId('karaoke-more-key')).toBeNull()
  })

  it('the key keeps its button with no songs to add', () => {
    mount({ onPickSession: undefined })
    expect([plus(), songList()]).toEqual([null, null])
    expect(keyButton()).toBeInTheDocument()
  })

  it.each([
    ['End the list', ['ferry']],
    ['Keep singing', ['ferry', 'tram']],
  ])(
    'a playlist picked from the list asks about what waits: "%s"',
    async (button, songs) => {
      const friday = await createPlaylist('Friday')
      await addItem(friday.id, { kind: 'session', refId: 'ferry' })
      view.turn(true)
      enqueueSong('tram', 'Mia', { sessionId: 'ferry', songTitle: 'Late' })
      mount()
      fireEvent.click(songList()!)
      fireEvent.click(screen.getAllByRole('button', { name: /^Friday/ })[0])
      const question = screen.getByRole('alertdialog', {
        name: 'End the list?',
      })
      fireEvent.click(within(question).getByRole('button', { name: button }))
      expect(queue().map(({ sessionId }) => sessionId)).toEqual(songs)
    },
  )

  it('a song picked from the list goes ahead of what waits', () => {
    view.turn(true)
    enqueueSong('tram', 'Mia', { sessionId: 'ferry', songTitle: 'Late' })
    const props = mount()
    fireEvent.click(songList()!)
    fireEvent.click(
      within(
        screen.getByRole('dialog', { name: 'Songs and playlists' }),
      ).getByRole('button', { name: 'Late Ferry Home.mp3' }),
    )
    expect(props.onPickSession).not.toHaveBeenCalled()
    expect(currentSong()?.sessionId).toBe('ferry')
    expect(queue().map((entry) => entry.sessionId)).toEqual([
      'ferry',
      'ferry',
      'tram',
    ])
  })
})
