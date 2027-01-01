// ============================================================
// TonightSheet: the plus on the karaoke stage, opened
// ============================================================

import { cleanup, createEvent, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const device = vi.hoisted(() => ({ songs: new Map<string, string>() }))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getUvrSession: (sessionId: string) => {
    const name = device.songs.get(sessionId)
    return name === undefined
      ? undefined
      : { sessionId, originalFile: { name } }
  },
}))

import type { KaraokePlaylistRecord } from '@/db'
import { addItem, advance, beginCurrentSong, createPlaylist, currentIndex, currentSong, deletePlaylist, enqueueSong, getPlaylistsReactive, isPlaylistActive, phase, queue, removeQueued, stopPlaylist, } from '@/stores/karaoke-playlist-store'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { TonightSheet } from './TonightSheet'
import styles from './TonightSheet.module.css'

const SONGS = {
  ferry: 'Paper Lanterns - Late Ferry Home',
  tram: 'Paper Lanterns - Night Tram',
  salt: 'Oslo Weather - Salt in the Radio',
  kite: 'Kite Season.mp3',
}
const ON_STAGE = { sessionId: 'ferry', songTitle: SONGS.ferry }

let plus: HTMLButtonElement | undefined
const stage = {
  onStage: () => ON_STAGE,
  pickSong: vi.fn(),
  pickPlaylist: vi.fn(),
  next: vi.fn(() => advance()),
  songs: () =>
    Object.entries(SONGS).map(([sessionId, name]) => ({
      sessionId,
      originalFile: { name },
    })),
  plus: () => plus,
  opener: () => plus,
}

let setOpen: (open: boolean) => void

async function mount(): Promise<void> {
  const [open, change] = createSignal(false)
  setOpen = change
  render(() => (
    <>
      <button ref={plus} onClick={() => change(true)}>
        the plus
      </button>
      <TonightSheet
        isOpen={open()}
        openedBy={() => undefined}
        close={() => change(false)}
        playlists={getPlaylistsReactive()}
        stage={stage}
      />
    </>
  ))
  screen.getByText('the plus').focus()
  tap('the plus')
  await waitFor(() => expect(sheet()).toHaveFocus())
}

const sheet = (): HTMLElement =>
  screen.getByRole('dialog', { name: 'Add a song and run the night' })
const button = (name: string | RegExp): HTMLElement =>
  screen.getByRole('button', { name })
const tap = (name: string | RegExp): void => {
  fireEvent.click(button(name))
}
const tab = (name: RegExp): HTMLElement => screen.getByRole('tab', { name })
const sing = (name: string): void => {
  fireEvent.input(screen.getByLabelText('Who sings?'), {
    target: { value: name },
  })
}
/** What comes next as it is drawn: its number, its song and its singer. */
const upNext = (): string[] =>
  within(screen.getByRole('tabpanel', { name: /Up next/, hidden: true }))
    .queryAllByRole('button', { hidden: true })
    .map((row) => row.textContent ?? '')

beforeEach(async () => {
  stopPlaylist()
  for (const pl of getPlaylistsReactive().slice()) await deletePlaylist(pl.id)
  device.songs = new Map(Object.entries(SONGS))
  setNotifications([])
  vi.clearAllMocks()
})

afterEach(() => {
  cleanup()
  stopPlaylist()
})

describe('adding a song', () => {
  it('takes three taps, and the song on stage plays on', async () => {
    await mount()
    tap(/Night Tram/)
    tap('Add to the list')

    expect(tab(/Up next/)).toHaveAttribute('aria-selected', 'true')
    expect(tab(/Up next/)).toHaveTextContent('Up next 1')
    expect(upNext()).toEqual(['1Night TramPaper Lanterns'])
    expect(phase()).toBe('playing')
    expect(currentSong()?.sessionId).toBe('ferry')
    expect(stage.pickSong).not.toHaveBeenCalled()
    expect(stage.next).not.toHaveBeenCalled()
    await waitFor(() => expect(button(/^1 Night Tram/)).toHaveFocus())
  })

  it('says who sings it, with Enter from the keyboard too', async () => {
    await mount()
    tap(/Night Tram/)
    sing(' Mia ')
    fireEvent.submit(screen.getByLabelText('Who sings?'))

    expect(queue()[1]?.singerName).toBe('Mia')
    expect(upNext()).toEqual(['1Night TramPaper LanternsMia'])
  })

  it('starts with an empty name for each song', async () => {
    await mount()
    tap(/Night Tram/)
    sing('Mia')
    tap('Add to the list')
    fireEvent.click(tab(/Add a song/))
    tap(/Kite Season/)
    expect(screen.getByLabelText('Who sings?')).toHaveValue('')
  })

  it('shows which songs wait and which one is on, and adds one again', async () => {
    await mount()
    expect(button(/Late Ferry Home/)).toHaveTextContent('On stage')
    tap(/Night Tram/)
    tap('Add to the list')
    fireEvent.click(tab(/Add a song/))
    tap(/^In the list Night Tram/)
    tap('Add to the list')
    expect(upNext()).toEqual([
      '1Night TramPaper Lanterns',
      '2Night TramPaper Lanterns',
    ])
  })

  it('finds a song by part of its name', async () => {
    await mount()
    const find = screen.getByLabelText('Find a song')
    fireEvent.input(find, { target: { value: 'oslo' } })
    expect(screen.queryByText('Night Tram')).toBeNull()
    expect(screen.getByText('Salt in the Radio')).toBeInTheDocument()
    fireEvent.input(find, { target: { value: 'polka' } })
    expect(screen.getByText('No song by that name')).toBeInTheDocument()
  })

  it.each([
    ['Add to the list', ''],
    ['Add to the list', 'Mia'],
    ['Sing it now', 'Mia'],
  ])('"%s" says so when the song has been deleted since', async (act, name) => {
    await mount()
    tap(/Night Tram/)
    sing(name)
    device.songs.delete('tram')
    tap(act)
    expect(isPlaylistActive()).toBe(false)
    expect(notifications().map(({ message }) => message)).toEqual([
      'That song is no longer here',
    ])
  })

  it('closes on the card of a song added after the last one', async () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    advance()
    advance()
    expect(phase()).toBe('summary')
    await mount()
    tap(/Salt in the Radio/)
    tap('Add to the list')
    expect(phase()).toBe('ready')
    expect(currentSong()?.sessionId).toBe('salt')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})

describe('singing one now', () => {
  it('is today’s pick with no list and no name', async () => {
    await mount()
    tap(/Night Tram/)
    tap('Sing it now')
    expect(stage.pickSong).toHaveBeenCalledExactlyOnceWith('tram')
    expect(isPlaylistActive()).toBe(false)
  })

  it('goes through the list for somebody named', async () => {
    await mount()
    tap(/Night Tram/)
    sing('Mia')
    tap('Sing it now')
    expect(stage.pickSong).not.toHaveBeenCalled()
    expect(phase()).toBe('ready')
    expect(currentSong()).toMatchObject({
      sessionId: 'tram',
      singerName: 'Mia',
    })
  })

  it('goes ahead of what waits, which still waits', async () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    enqueueSong('salt', 'Jon', ON_STAGE)
    await mount()
    tap(/Kite Season/)
    tap('Sing it now')
    expect(queue().map((entry) => entry.sessionId)).toEqual([
      'ferry',
      'kite',
      'tram',
      'salt',
    ])
    expect(currentIndex()).toBe(1)
  })

  it('takes one from further down the list', async () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    enqueueSong('salt', 'Jon', ON_STAGE)
    await mount()
    fireEvent.click(tab(/Up next/))
    tap(/^2 Salt/)
    tap('Sing it now')
    expect(currentSong()?.singerName).toBe('Jon')
    expect(queue()[2]?.singerName).toBe('Mia')
  })
})

describe('the song on stage', () => {
  const onStageRow = (): string => {
    fireEvent.click(tab(/Up next/))
    const list = screen.getByRole('tabpanel', { name: /Up next/ })
    return list.firstElementChild?.textContent ?? ''
  }

  it('is there by its name in the library', async () => {
    await mount()
    expect(onStageRow()).toBe('On stageLate Ferry HomePaper Lanterns')
  })

  it('is there as the stage names it when the library has no such song', async () => {
    stage.onStage = () => ({
      sessionId: 'the-example',
      songTitle: 'Half-Lit Harbour · June & the Tide',
    })
    await mount()
    stage.onStage = () => ON_STAGE
    expect(onStageRow()).toBe('On stageHalf-Lit Harbour · June & the Tide')
  })
})

describe('what comes next', () => {
  const three = (): void => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    enqueueSong('salt', 'Jon', ON_STAGE)
    enqueueSong('kite', '', ON_STAGE)
  }

  it('is empty until a song is added', async () => {
    await mount()
    fireEvent.click(tab(/Up next/))
    expect(screen.getByText('Nothing after this one yet')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next song' })).toBeNull()
  })

  it('goes on to the next song, and out of the way', async () => {
    three()
    await mount()
    fireEvent.click(tab(/Up next/))
    tap('Next song')
    expect(stage.next).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('moves a song up, but not the first', async () => {
    three()
    await mount()
    fireEvent.click(tab(/Up next/))
    tap(/^2 Salt/)
    tap('Move up')
    expect(upNext()).toEqual([
      '1Salt in the RadioOslo WeatherJon',
      '2Night TramPaper LanternsMia',
      '3Kite Season',
    ])
    tap(/^1 Salt/)
    expect(screen.queryByRole('button', { name: 'Move up' })).toBeNull()
  })

  it('takes a song off', async () => {
    three()
    await mount()
    fireEvent.click(tab(/Up next/))
    tap(/^1 Night/)
    tap('Take it off the list')
    expect(upNext()).toEqual([
      '1Salt in the RadioOslo WeatherJon',
      '2Kite Season',
    ])
  })

  it.each([
    ['Back', () => tap('Back')],
    ['Enter', () => fireEvent.submit(screen.getByLabelText('Who sings?'))],
    ['Escape', () => fireEvent.keyDown(sheet(), { key: 'Escape' })],
    ['Close', () => tap('Close')],
  ])('keeps a name changed there, left with %s', async (_way, leave) => {
    three()
    await mount()
    fireEvent.click(tab(/Up next/))
    tap(/^3 Kite/)
    sing('Ada')
    leave()
    expect(queue()[3]?.singerName).toBe('Ada')
  })

  it('goes back to the lists when the open song goes on stage, with the name typed for it', async () => {
    three()
    await mount()
    fireEvent.click(tab(/Up next/))
    tap(/^1 Night/)
    sing('Jon')
    advance()
    beginCurrentSong()
    await waitFor(() => expect(upNext()).toHaveLength(2))
    expect(currentSong()?.singerName).toBe('Jon')
    await waitFor(() => expect(sheet()).toHaveFocus())
    tap('Close')
    expect(currentSong()?.singerName).toBe('Jon')
  })

  it('goes back to the lists when the open song is taken off elsewhere', async () => {
    three()
    await mount()
    fireEvent.click(tab(/Up next/))
    tap(/^3 Kite/)
    removeQueued(3)
    sing('Ada')
    tap('Close')
    expect(queue().map((entry) => entry.singerName)).toEqual([
      undefined,
      'Mia',
      'Jon',
    ])
  })
})

describe('the keyboard', () => {
  it('stays in the sheet after a song is taken off, where Escape still works', async () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    await mount()
    fireEvent.click(tab(/Up next/))
    tap(/^1 Night/)
    button('Take it off the list').focus()
    tap('Take it off the list')
    await waitFor(() => expect(sheet()).toHaveFocus())
  })

  it('goes from one list to the other with an arrow', async () => {
    await mount()
    for (const [arrow, name, other] of [
      ['ArrowRight', /Up next/, /Add a song/],
      ['ArrowRight', /Add a song/, /Up next/],
      ['ArrowLeft', /Up next/, /Add a song/],
    ] as const) {
      fireEvent.keyDown(tab(other), { key: arrow })
      expect(tab(name)).toHaveFocus()
      expect(tab(name)).toHaveAttribute('aria-selected', 'true')
      expect([tab(name).tabIndex, tab(other).tabIndex]).toEqual([0, -1])
    }
  })
})

describe('a double tap', () => {
  const FINGER = { detail: 1, clientX: 80, clientY: 780 }
  const names = (): string[] => queue().map((entry) => entry.sessionId)
  /** What the first tap sends away is still under the finger as it fades. */
  const doubleTap = (name: string): void => {
    const pressed = button(name)
    document.elementFromPoint = () => pressed
    fireEvent.click(pressed, FINGER)
    fireEvent.click(pressed, FINGER)
  }

  beforeEach(async () => {
    enqueueSong('tram', '', ON_STAGE)
    enqueueSong('salt', '', ON_STAGE)
    enqueueSong('kite', '', ON_STAGE)
    await mount()
  })

  it.each([
    ['Add to the list', ['ferry', 'tram', 'salt', 'kite', 'tram']],
    ['Sing it now', ['ferry', 'tram', 'tram', 'salt', 'kite']],
  ])('on "%s" does it once', (name, left) => {
    tap(/^In the list.*Night Tram/)
    doubleTap(name)
    expect(names()).toEqual(left)
  })

  it.each([
    ['Move up', ['ferry', 'salt', 'tram', 'kite']],
    ['Take it off the list', ['ferry', 'tram', 'kite']],
  ])('on "%s" does it once', (name, left) => {
    fireEvent.click(tab(/Up next/))
    tap(/^2 Salt in the Radio/)
    doubleTap(name)
    expect(names()).toEqual(left)
  })

  it('on "Next song" skips one song', () => {
    fireEvent.click(tab(/Up next/))
    doubleTap('Next song')
    expect(stage.next).toHaveBeenCalledOnce()
  })

  it('is over after half a second: "Move up", where the song was tapped, counts', () => {
    document.elementFromPoint = () => null
    fireEvent.click(tab(/Up next/))
    for (const [name, at] of [
      [/^2 Salt in the Radio/, 1000],
      ['Move up', 1500],
    ] as const) {
      const press = createEvent.click(button(name), FINGER)
      Object.defineProperty(press, 'timeStamp', { value: at })
      fireEvent(button(name), press)
    }
    expect(names()).toEqual(['ferry', 'salt', 'tram', 'kite'])
  })

  it.each([
    [900, 0],
    [1100, 1],
  ])(
    'on "Add to the list" leaves "Next song" alone, which comes up there: after %i ms it is pressed %i times',
    (apart, times) => {
      const now = vi.spyOn(performance, 'now')
      document.elementFromPoint = () => button('Next song')
      tap(/Salt in the Radio/)
      now.mockReturnValue(5000)
      const add = createEvent.click(button('Add to the list'), FINGER)
      Object.defineProperty(add, 'timeStamp', { value: 5000 })
      fireEvent(button('Add to the list'), add)
      now.mockReturnValue(5000 + apart)
      const next = createEvent.click(button('Next song'), FINGER)
      Object.defineProperty(next, 'timeStamp', { value: 5000 + apart })
      fireEvent(button('Next song'), next)
      now.mockRestore()
      expect(stage.next).toHaveBeenCalledTimes(times)
      expect(names()).toHaveLength(5)
    },
  )
})

describe('a saved playlist', () => {
  const saved = async (): Promise<KaraokePlaylistRecord> => {
    const list = await createPlaylist('Friday')
    await addItem(list.id, {
      kind: 'session',
      refId: 'salt',
      singerName: 'Jon',
    })
    await addItem(list.id, { kind: 'session', refId: 'kite' })
    return list
  }

  it('adds its songs to the list', async () => {
    await saved()
    await mount()
    tap('Friday')
    expect(screen.queryByLabelText('Who sings?')).toBeNull()
    tap('Add to the list')
    expect(upNext()).toEqual([
      '1Salt in the RadioOslo WeatherJon',
      '2Kite Season',
    ])
    expect(phase()).toBe('playing')
  })

  it('starts as it always has with no list running', async () => {
    const list = await saved()
    await mount()
    tap('Friday')
    tap('Sing it now')
    expect(stage.pickPlaylist).toHaveBeenCalledExactlyOnceWith(list.id)
  })

  it('goes ahead of what waits with one running', async () => {
    await saved()
    enqueueSong('tram', 'Mia', ON_STAGE)
    await mount()
    tap('Friday')
    tap('Sing it now')
    expect(stage.pickPlaylist).not.toHaveBeenCalled()
    expect(queue().map((entry) => entry.sessionId)).toEqual([
      'ferry',
      'salt',
      'kite',
      'tram',
    ])
    expect(currentIndex()).toBe(1)
  })
})

describe('opening and closing', () => {
  it('goes one step back with Escape, and then closes to the plus', async () => {
    await mount()
    tap(/Night Tram/)
    fireEvent.keyDown(sheet(), { key: 'Escape' })
    expect(sheet()).toBeInTheDocument()
    fireEvent.keyDown(sheet(), { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getByText('the plus')).toHaveFocus()
  })

  it('opens on the songs again, with nothing typed', async () => {
    await mount()
    fireEvent.input(screen.getByLabelText('Find a song'), {
      target: { value: 'oslo' },
    })
    fireEvent.click(tab(/Up next/))
    setOpen(false)
    setOpen(true)
    expect(tab(/Add a song/)).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByLabelText('Find a song')).toHaveValue('')
  })
})

describe("with a phone's keyboard", () => {
  const FLOOR = 844

  afterEach(() => {
    Reflect.deleteProperty(window, 'visualViewport')
    vi.restoreAllMocks()
  })

  it.each([
    ['none is up', { height: 844 }, [false, '0px']],
    ["only the browser's bar is there", { height: 790 }, [false, '0px']],
    ['it is up', { height: 508 }, [true, '336px']],
    [
      'the page slid up with it',
      { height: 508, offsetTop: 150 },
      [true, '186px'],
    ],
    [
      'the page slid all the way',
      { height: 508, offsetTop: 336 },
      [true, '0px'],
    ],
    ['the page is zoomed', { height: 508, scale: 1.7 }, [false, '0px']],
  ])('stands on what is left to see: %s', async (_case, seen, expected) => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 390, FLOOR),
    )
    const view = Object.assign(new EventTarget(), {
      height: FLOOR,
      offsetTop: 0,
      scale: 1,
    })
    Object.defineProperty(window, 'visualViewport', {
      configurable: true,
      value: view,
    })
    await mount()
    const sheet = screen.getByTestId('tonight-sheet')

    Object.assign(view, seen)
    view.dispatchEvent(new Event('resize'))

    expect([
      sheet.classList.contains(styles.onKeyboard),
      sheet.style.getPropertyValue('--keyboard'),
    ]).toEqual(expected)
    expect(sheet.style.getPropertyValue('--seen')).toBe(
      'scale' in seen ? `${FLOOR}px` : `${seen.height}px`,
    )
  })
})
