// ============================================================
// The windows that export a song and a playlist, in the pseudo-language
// ============================================================
//
// Every state of song-exports.fixture.tsx, opened in English and turned with
// the window up, and the notices, said in the language of the moment. The walk
// is held to every message of both.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./session-export.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:session-export',
    'SESSION_EXPORT',
    original,
  ),
)
vi.mock('./playlist-export.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:playlist-export',
    'PLAYLIST_EXPORT',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { createPlaylistExportController } from './playlist-export-controller'
import { openPlaylistExport, openSessionExport, PLAYLIST_EXPORTS, SESSION_EXPORTS, } from './song-exports.fixture'

/** The playlist's name, and what the page hands the window in its own words. */
const GIVEN = [
  'Friday Night',
  'WHY NOT.',
  'EYEBROW',
  'HEADING',
  'DESCRIPTION',
  'SUMMARY',
  'SUBMIT',
  'PROGRESS',
]

/** What a playlist's export says at the edge of the page, once it is done and
 *  while another is being made. */
async function noticesOfAnExport(): Promise<string[]> {
  const said: string[] = []
  const busy = Object.assign(new Error('busy'), {
    name: 'ArchiveExportBusyError',
  })
  for (const exportPlaylists of [
    () => Promise.resolve(),
    () => Promise.reject(busy),
  ]) {
    const { start } = createPlaylistExportController({
      exportPlaylists,
      notify: (message) => {
        said.push(message)
        return said.length
      },
    })
    await start({ playlistId: 'a', playlistName: 'Friday Night', songCount: 2 })
  }
  return said
}

afterEach(() => {
  cleanup()
  setAppLocale('en')
})

describe('the export windows, in the pseudo-language', () => {
  it.each(Object.entries(SESSION_EXPORTS))('turns a song: %s', (_, state) => {
    expect(leftBehind(openSessionExport(state), GIVEN)).toEqual(NOTHING)
  })

  it.each(Object.entries(PLAYLIST_EXPORTS))(
    'turns a playlist: %s',
    (_, state) => {
      expect(leftBehind(openPlaylistExport(state), GIVEN)).toEqual(NOTHING)
    },
  )

  it('turns the notices', async () => {
    setAppLocale('en-XA')
    const said = await noticesOfAnExport()
    expect(said).toHaveLength(2)
    expect(said.filter((line) => holdsPlain(line, GIVEN))).toEqual([])
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const state of Object.values(SESSION_EXPORTS)) openSessionExport(state)
    for (const state of Object.values(PLAYLIST_EXPORTS)) {
      openPlaylistExport(state)
    }
    await noticesOfAnExport()
    expect(
      ['i18n:session-export', 'i18n:playlist-export'].flatMap(neverAsked),
    ).toEqual([])
  })
})
