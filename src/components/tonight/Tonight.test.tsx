// ============================================================
// Tonight: what a page with a karaoke stage keeps over it
// ============================================================

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const SONGS: Record<string, string> = {
  ferry: 'Late Ferry Home',
  tram: 'Night Tram',
  salt: 'Salt in the Radio',
}
const row = ([sessionId, name]: [string, string]) => ({
  sessionId,
  originalFile: { name },
})
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getAllUvrSessionsReactive: () => Object.entries(SONGS).map(row),
  getUvrSession: (id: string) =>
    Object.entries(SONGS)
      .map(row)
      .find((song) => song.sessionId === id),
}))

import { addItem, advance, createPlaylist, deletePlaylist, enqueueSong, getPlaylistsReactive, isPlaylistActive, queue, startPlaylist, stopPlaylist, } from '@/stores/karaoke-playlist-store'
import { Tonight } from './Tonight'
import type { TonightStage } from './tonight-stage'
import { askToEndList, openTonight, standOnStage } from './tonight-stage'

const ON_STAGE = { sessionId: 'ferry', songTitle: SONGS.ferry }

/** A stage with a song on it, as it says that it's on. */
function putOnStage(sessionId: string, over: Partial<TonightStage> = {}): void {
  standOnStage({
    onStage: () => ({ sessionId, songTitle: SONGS[sessionId] }),
    pickSong: vi.fn(),
    pickPlaylist: vi.fn(),
    next: () => advance(),
    songs: () => Object.entries(SONGS).map(row),
    plus: () => undefined,
    opener: () => undefined,
    ...over,
  })
}

const [stageUp, setStageUp] = createSignal(true)
const sheet = (): HTMLElement =>
  screen.getByRole('dialog', { name: 'Add a song and run the night' })
const press = (name: string | RegExp): void => {
  fireEvent.click(within(sheet()).getByRole('button', { name }))
}

async function open(): Promise<void> {
  render(() => <Tonight stageUp={stageUp} />)
  openTonight(new MouseEvent('click'))
  await waitFor(() => expect(sheet()).toHaveFocus())
}

beforeEach(async () => {
  stopPlaylist()
  setStageUp(true)
  for (const list of getPlaylistsReactive().slice())
    await deletePlaylist(list.id)
  putOnStage('ferry')
})
afterEach(() => {
  cleanup()
  stopPlaylist()
})

describe("the plus's sheet, as the song on stage changes", () => {
  it('stays, with the name that is being typed', async () => {
    await open()
    press(/Night Tram/)
    const name = within(sheet()).getByLabelText('Who sings?')
    name.focus()
    fireEvent.input(name, { target: { value: 'Jona' } })

    putOnStage('salt')

    expect(name).toHaveFocus()
    expect(name).toHaveValue('Jona')
    press('Add to the list')
    expect(
      queue().map((song) => [song.sessionId, song.singerName]),
      'the list is made around the song that is on now',
    ).toEqual([
      ['salt', undefined],
      ['tram', 'Jona'],
    ])
  })

  it.each([
    ['with the stage when no other song comes', () => setStageUp(false)],
    ["with the browser's Back", () => dispatchEvent(new Event('popstate'))],
  ])('goes %s', async (_how, happens) => {
    await open()
    happens()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('gives the focus to the new plus when the old one has gone', async () => {
    const old = document.body.appendChild(document.createElement('button'))
    const now = document.body.appendChild(document.createElement('button'))
    old.focus()
    await open()
    old.remove()
    putOnStage('salt', { opener: () => now })
    press('Close')
    await waitFor(() => expect(now).toHaveFocus())
    now.remove()
  })
})

it('offers no playlist that has no song here', async () => {
  const friday = await createPlaylist('Friday')
  await addItem(friday.id, { kind: 'session', refId: 'tram' })
  await createPlaylist('Empty')
  const gone = await createPlaylist('Gone')
  await addItem(gone.id, { kind: 'session', refId: 'deleted' })

  await open()
  const playlists = within(sheet()).getByRole('heading').parentElement!
  expect(
    within(playlists).getByRole('button', { name: 'Friday' }),
  ).toBeInTheDocument()
  expect(within(playlists).queryByRole('button', { name: 'Empty' })).toBeNull()
  expect(within(playlists).queryByRole('button', { name: 'Gone' })).toBeNull()
})

describe('leaving the stage', () => {
  const question = (): HTMLElement | null =>
    screen.queryByRole('alertdialog', { name: 'End the list?' })
  const answer = (name: string): void => {
    fireEvent.click(within(question()!).getByRole('button', { name }))
  }

  beforeEach(() => {
    render(() => <Tonight stageUp={stageUp} />)
  })

  it('asks nothing when no song waits', () => {
    const go = vi.fn()
    askToEndList(go)
    expect(go).toHaveBeenCalledOnce()
    expect(question()).toBeNull()
  })

  it("asks nothing about a saved playlist's own songs, which stay in it", async () => {
    const friday = await createPlaylist('Friday')
    await addItem(friday.id, { kind: 'session', refId: 'ferry' })
    await addItem(friday.id, { kind: 'session', refId: 'tram' })
    startPlaylist(friday.id)
    const go = vi.fn()
    askToEndList(go)
    expect(go).toHaveBeenCalledOnce()

    // With one more, added here, all that wait would go.
    enqueueSong('salt', 'Jon', ON_STAGE)
    askToEndList(go)
    expect(go).toHaveBeenCalledOnce()
    expect(question()).toHaveTextContent('2 songs are still waiting.')
  })

  it.each([
    ['End the list', 1, 0],
    ['Keep singing', 0, 1],
  ])('asks about songs added here: "%s"', (button, gone, stayed) => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    enqueueSong('salt', 'Jon', ON_STAGE)
    const go = vi.fn()
    const stay = vi.fn()
    askToEndList(go, stay)
    expect(go).not.toHaveBeenCalled()
    expect(question()).toHaveTextContent('2 songs are still waiting.')

    answer(button)
    expect([go.mock.calls.length, stay.mock.calls.length]).toEqual([
      gone,
      stayed,
    ])
    expect(question()).toBeNull()
  })

  it.each([
    ['the last one that waits comes on', () => advance()],
    ['the list ends', () => stopPlaylist()],
  ])('asks no longer once %s', async (_when, happens) => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    const go = vi.fn()
    askToEndList(go)
    expect(question()).toHaveTextContent('1 song is still waiting.')
    happens()
    await waitFor(() => expect(question()).toBeNull())

    stopPlaylist()
    enqueueSong('salt', 'Jon', ON_STAGE)
    expect([question(), isPlaylistActive()]).toEqual([null, true])
    expect(go).not.toHaveBeenCalled()
  })
})
