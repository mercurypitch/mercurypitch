// The finder used to open on a prefilled box and an empty result list,
// waiting for a press of Search to ask a question nobody had changed. A
// panel whose whole job is "here are the lyrics" opening with nothing on
// it reads as "there are none".

import { cleanup, fireEvent, render, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { JamSong } from '@/lib/jam/jam-song'
import type { LyricsSearchMatch } from '@/lib/lyrics-service'
import { setJamSong } from '@/stores/jam-store'

const askLrclib =
  vi.fn<
    (q: string, signal?: AbortSignal) => Promise<LyricsSearchMatch[] | null>
  >()

vi.mock('@/lib/song-name/ask-lrclib', () => ({
  askLrclib: (q: string, signal?: AbortSignal) => askLrclib(q, signal),
}))

const { JamLyricsFinder } = await import('@/components/jam/JamLyricsFinder')

const song = (title: string): JamSong => ({
  id: `session:${title || 'untitled'}`,
  title,
  stems: { instrumental: 'blob:instrumental' },
  lines: [],
  notes: [],
  durationSec: 180,
  origin: 'local',
})

describe('jam lyrics finder — searching on open', () => {
  beforeEach(() => {
    askLrclib.mockReset()
    askLrclib.mockResolvedValue([
      {
        id: 7,
        title: 'Ghosts',
        artist: 'Tester',
        syncedLyrics: '[00:01.00]A line',
      },
    ])
  })

  afterEach(() => {
    cleanup()
    setJamSong(null)
  })

  it('runs the prefilled search once the panel appears', async () => {
    setJamSong(song('Tester - Ghosts'))
    const { getByText } = render(() => <JamLyricsFinder />)

    await waitFor(() => expect(askLrclib).toHaveBeenCalledTimes(1))
    expect(askLrclib.mock.calls[0]?.[0]).toBe('Tester Ghosts')
    await waitFor(() => getByText('Ghosts'))
  })

  it('remounts with the matches it already has, without asking again', async () => {
    // A different title from the test above on purpose: what was found is
    // remembered per song, so reusing one would be answered by that test.
    askLrclib.mockResolvedValue([
      {
        id: 9,
        title: 'Second Song',
        artist: 'Tester',
        syncedLyrics: '[00:01.00]A line',
      },
    ])
    setJamSong(song('Tester - Second Song'))
    const first = render(() => <JamLyricsFinder />)
    await waitFor(() => first.getByText('Second Song'))
    expect(askLrclib).toHaveBeenCalledTimes(1)
    first.unmount()

    const again = render(() => <JamLyricsFinder />)
    await Promise.resolve()
    expect(askLrclib).toHaveBeenCalledTimes(1)
    // The point of the cache: skipping the search must not put back the
    // empty panel the search exists to fill.
    again.getByText('Second Song')
  })

  it('says so on a remount when the song genuinely has no matches', async () => {
    askLrclib.mockResolvedValue([])
    setJamSong(song('Tester - Nothing Out There'))
    const first = render(() => <JamLyricsFinder />)
    await waitFor(() => first.getByText(/Nothing found/))
    const asked = askLrclib.mock.calls.length
    first.unmount()

    const again = render(() => <JamLyricsFinder />)
    await Promise.resolve()
    expect(askLrclib).toHaveBeenCalledTimes(asked)
    again.getByText(/Nothing found/)
  })

  it('offers the closest song, and searches with it on a tap', async () => {
    const song1 = {
      id: 8,
      title: 'Enter Sandman',
      artist: 'Metallica',
      syncedLyrics: '[00:01.00]A line',
    }
    askLrclib.mockImplementation((q) =>
      Promise.resolve(
        /^(Enter Sandman|Metallica - .*)$/.test(q) ? [song1] : [],
      ),
    )
    setJamSong(song('Metalica - Enter Sandman karaoke'))
    const { getByTestId, container } = render(() => <JamLyricsFinder />)

    await waitFor(() => getByTestId('closest-song'))
    expect(container.querySelectorAll('li')).toHaveLength(0)
    fireEvent.click(getByTestId('closest-song'))

    await waitFor(() =>
      expect(container.querySelectorAll('li')).toHaveLength(1),
    )
    expect(askLrclib.mock.lastCall?.[0]).toBe('Metallica - Enter Sandman')
    expect(container.querySelector('input')?.value).toBe(
      'Metallica - Enter Sandman',
    )
  })

  it('shows each song its own matches when the host picks another', async () => {
    const found = (title: string) => ({
      id: title.length,
      title,
      artist: 'Tester',
      syncedLyrics: '[00:01.00]A line',
    })
    askLrclib.mockImplementation((q) =>
      Promise.resolve([found(q.replace('Tester ', ''))]),
    )
    setJamSong(song('Tester - First'))
    const room = render(() => <JamLyricsFinder />)
    await waitFor(() => room.getByText('First'))

    setJamSong(song('Tester - Second'))
    await waitFor(() => room.getByText('Second'))
    expect(room.queryByText('First')).toBeNull()

    setJamSong(song('Tester - First'))
    await waitFor(() => room.getByText('First'))
    expect(room.queryByText('Second')).toBeNull()
  })

  it('keeps two songs of one name apart', async () => {
    askLrclib.mockResolvedValue([])
    setJamSong({ ...song('Track of Tests'), id: 'session:one' })
    const room = render(() => <JamLyricsFinder />)
    await waitFor(() => room.getByText(/Nothing found/))
    const asked = askLrclib.mock.calls.length

    setJamSong({ ...song('Track of Tests'), id: 'session:two' })
    await waitFor(() =>
      expect(askLrclib.mock.calls.length).toBeGreaterThan(asked),
    )
  })

  it('does not take no answer for nothing found', async () => {
    askLrclib.mockResolvedValue(null)
    setJamSong(song('Tester - Out of Reach'))
    const first = render(() => <JamLyricsFinder />)
    await waitFor(() => first.getByText(/Could not reach/))
    expect(first.queryByText(/Nothing found/)).toBeNull()
    first.unmount()

    askLrclib.mockResolvedValue([])
    const again = render(() => <JamLyricsFinder />)
    await waitFor(() => again.getByText(/Nothing found/))
  })

  it('asks nothing more once the song is left', async () => {
    let answer = (_: LyricsSearchMatch[]): void => undefined
    askLrclib.mockImplementation(() => new Promise((go) => (answer = go)))
    setJamSong(song('Tester - Left Behind'))
    render(() => <JamLyricsFinder />)
    await waitFor(() => expect(askLrclib).toHaveBeenCalledTimes(1))
    const signal = askLrclib.mock.calls[0][1]
    setJamSong(null)
    answer([])
    expect(signal?.aborted).toBe(true)
  })

  it('does not search when the song has no title to search for', async () => {
    setJamSong(song(''))
    render(() => <JamLyricsFinder />)

    await Promise.resolve()
    expect(askLrclib).not.toHaveBeenCalled()
  })

  it('does not search for a song that already has its words', async () => {
    setJamSong({
      ...song('Tester - Already Has Them'),
      lines: [{ startSec: 1, text: 'A line' }],
    })
    render(() => <JamLyricsFinder />)

    await Promise.resolve()
    expect(askLrclib).not.toHaveBeenCalled()
  })
})
