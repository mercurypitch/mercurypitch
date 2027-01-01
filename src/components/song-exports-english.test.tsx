// ============================================================
// What the export of a song and of a playlist says, word for word
// ============================================================
//
// Every line of both windows, and every name, in every state of
// song-exports.fixture.tsx, and the notices at the end of a playlist's.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import { createPlaylistExportController } from './playlist-export-controller'
import { openPlaylistExport, openSessionExport, PLAYLIST_EXPORTS, SESSION_EXPORTS, } from './song-exports.fixture'

afterEach(cleanup)

describe('the export of a song', () => {
  const ABOUT =
    'The archive keeps the original upload when stored, plus lyrics, timing, pitch analysis and session details. Account credentials and temporary server handles are never included.'
  const presets = (all: string): string[] => [
    'name: Stem selection preset',
    'Vocal + instrumental',
    'The classic two-stem session',
    'All available stems',
    all,
    'Custom',
    'Choose individual stems',
  ]
  const sheet = (all: string, ...rest: string[]): string[] => [
    'Session archive',
    'Choose stems to include',
    'name: Close export options',
    ABOUT,
    ...presets(all),
    ...rest,
  ]

  const SAYS: Record<keyof typeof SESSION_EXPORTS, string[]> = {
    'two stems': sheet(
      '3 audio stems',
      '2 stems selected',
      'Cancel',
      'Export session',
    ),
    'every stem': sheet(
      '7 audio stems',
      '7 stems selected',
      'Cancel',
      'Export session',
    ),
    'one stem, which is all there is': sheet(
      '1 audio stems',
      '1 stem selected',
      'Cancel',
      'Export session',
    ),
    'some of the stems': sheet(
      '7 audio stems',
      'Audio stems',
      'Vocal',
      'Instrumental',
      'Drums',
      'Bass',
      'Guitar',
      'Piano',
      'Other',
      '3 stems selected',
      'Cancel',
      'Export session',
    ),
    'stems that open nothing': sheet(
      '3 audio stems',
      'Audio stems',
      'Vocal',
      'Instrumental',
      'Drums',
      'Keep Vocal or Instrumental so Mercury Pitch can reopen this session.',
      '0 stems selected',
      'Cancel',
      'Export session',
    ),
    'being packed': sheet(
      '3 audio stems',
      'name: Packing session archive',
      '2 stems selected',
      'Cancel',
      'Packing 42%',
    ),
    'not packed': sheet(
      '3 audio stems',
      'WHY NOT.',
      '2 stems selected',
      'Cancel',
      'Export session',
    ),
    'with the words of its page': [
      'EYEBROW',
      'HEADING',
      'name: Close export options',
      'DESCRIPTION',
      ...presets('3 audio stems'),
      'name: PROGRESS',
      'SUMMARY',
      'Cancel',
      'Packing 7%',
    ],
  }

  it.each(Object.entries(SESSION_EXPORTS))('%s', (name, state) => {
    expect(saidIn(openSessionExport(state))).toEqual(
      SAYS[name as keyof typeof SAYS],
    )
  })

  it("says its page's own word for what it does", () => {
    const root = openSessionExport({ submitLabel: 'SUBMIT' })
    expect(saidIn(root).at(-1)).toBe('SUBMIT')
  })
})

describe('the export of a playlist', () => {
  const running = (songs: string, step: string, percent: string): string[] => [
    'Playlist export',
    'Packing “Friday Night”',
    `MercuryPitch is preparing ${songs} and the set details needed to restore the playlist later.`,
    'Current step',
    step,
    'name: Export progress',
    percent,
    'name: Exporting Friday Night',
    'name: Export stages',
    'Collect',
    'Pack',
    'Download',
    'Large sets can take a little while. Keep this window open until your browser shows the download.',
  ]
  const COLLECTS = 'Gathering audio, stems, lyrics and set details'

  const SAYS: Record<keyof typeof PLAYLIST_EXPORTS, string[]> = {
    'its first step': running('12 songs', COLLECTS, '0%'),
    'the last of its first step': running('12 songs', COLLECTS, '89%'),
    'its second step': running(
      '12 songs',
      'Compressing your playlist ZIP',
      '90%',
    ),
    'its last step': running('12 songs', 'Opening your download', '100%'),
    'one song': running('1 song', COLLECTS, '3%'),
    'not packed': [
      'Playlist export',
      'Export couldn’t be finished',
      'Your playlist and recordings are unchanged. Close this message and try the export again.',
      'The ZIP archive was not created',
      'Check that the playlist’s sessions are still available, then try again.',
      'Close',
    ],
  }

  it.each(Object.entries(PLAYLIST_EXPORTS))('%s', (name, state) => {
    expect(saidIn(openPlaylistExport(state))).toEqual(
      SAYS[name as keyof typeof SAYS],
    )
  })

  it('has one step on at a time', () => {
    const on = (progress: number): (string | null)[] =>
      [...openPlaylistExport({ progress }).querySelectorAll('li')]
        .filter((step) => step.className.includes('stepActive'))
        .map((step) => step.textContent)
    expect(on(0)).toEqual(['Collect'])
    expect(on(89)).toEqual(['Collect'])
    expect(on(90)).toEqual(['Pack'])
    expect(on(99)).toEqual(['Pack'])
    expect(on(100)).toEqual(['Download'])
  })
})

describe('the notices of a playlist’s export', () => {
  const noticesOf = async (
    exportPlaylists: () => Promise<void>,
  ): Promise<unknown[][]> => {
    const notify = vi.fn()
    await createPlaylistExportController({ exportPlaylists, notify }).start({
      playlistId: 'friday',
      playlistName: 'Friday Night',
      songCount: 12,
    })
    return notify.mock.calls
  }

  it('says that the file is there', async () => {
    expect(await noticesOf(() => Promise.resolve())).toEqual([
      ['“Friday Night” ZIP is ready to save.', 'success', { durationMs: 7000 }],
    ])
  })

  it('says that another one is being made, and of any other failure nothing', async () => {
    const busy = Object.assign(new Error('no'), {
      name: 'ArchiveExportBusyError',
    })
    expect(await noticesOf(() => Promise.reject(busy))).toEqual([
      [
        'Another archive is already being prepared. Try again when it finishes.',
        'error',
      ],
    ])
    expect(await noticesOf(() => Promise.reject(new Error('no')))).toEqual([])
  })
})
