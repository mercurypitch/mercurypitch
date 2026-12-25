// ============================================================
// Adding lyrics in the pseudo-language, as the app draws it
// ============================================================
//
// The search and the way to add your own words, as the Karaoke room's stage
// mounts them, opened in English and then turned to the pseudo-language in
// each of their states: every word comes through the language layer
// (add-lyrics.messages.ts), and a line about what went wrong follows the
// language while it stands. What still reads the same is a song's own
// title and artist. The walk is held to every message of the module.

import { cleanup, fireEvent, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/components/add-lyrics.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { ADD_LYRICS } = await importOriginal<{ ADD_LYRICS: object }>()
  return { ADD_LYRICS: noteAsked('i18n:add-lyrics', ADD_LYRICS) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { addYourOwn, chooseFile, searchLyrics, stubClipboard, stubFileReader, } from './add-lyrics.fixture'
import { MATCHES } from './karaoke-stage.fixture'

let restoreClipboard = (): void => {}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  restoreClipboard()
})

/** The box to paste into, opened as a singer opens it. */
async function pasteBox(): Promise<HTMLElement> {
  restoreClipboard = stubClipboard()
  const root = addYourOwn()
  fireEvent.click(screen.getByText('Paste lyrics'))
  await waitFor(() =>
    expect(root.querySelector('.lu-paste-area')).not.toBeNull(),
  )
  return root
}

/** The uploader once the box's button has been pressed, with its complaint. */
async function complaint(button: string): Promise<HTMLElement> {
  const root = await pasteBox()
  fireEvent.click(screen.getByText(button))
  await waitFor(() => expect(root.querySelector('.lu-error')).not.toBeNull())
  return root
}

/** Everything the search and the uploader can show, as a singer comes to it. */
const STATES: Readonly<
  Record<string, () => HTMLElement | Promise<HTMLElement>>
> = {
  'a search that has found nothing yet': () => searchLyrics([]),
  'a search with one match': () => searchLyrics(MATCHES.slice(0, 1)),
  'a search with two': () => searchLyrics(MATCHES),
  'a search with the closest song': () => searchLyrics([], MATCHES[0]),
  'a file to choose': () => addYourOwn(),
  'a file being read': () => {
    stubFileReader()
    const root = addYourOwn()
    chooseFile(root, 'words.lrc')
    return root
  },
  'a file of another kind': () => {
    const root = addYourOwn()
    chooseFile(root, 'words.pdf')
    return root
  },
  'a file with nothing in it': () => {
    const reading = stubFileReader()
    const root = addYourOwn()
    chooseFile(root, 'words.lrc')
    reading[0].onload?.()
    return root
  },
  'a file that cannot be read': () => {
    const reading = stubFileReader()
    const root = addYourOwn()
    chooseFile(root, 'words.lrc')
    reading[0].onerror?.()
    return root
  },
  'an empty box': () => complaint('Use these lyrics'),
  'a clipboard that refuses': () => complaint('Read clipboard'),
}

const NAMES = MATCHES.flatMap(({ artist, title }) => [artist, title])

/** The count over the matches is a number beside its word: read whole. */
const plain = (root: HTMLElement): string[] =>
  plainEnglishAcross(root, '.sm-song-picker-count', { names: NAMES })

describe('adding lyrics in the pseudo-language', () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    async (_, show) => {
      const root = await show()
      // The sweep reads the same in English, so it sees its words.
      expect(plain(root).length).toBeGreaterThanOrEqual(4)
      setAppLocale('en-XA')
      expect(plain(root)).toEqual([])
    },
  )

  it('draws every message', async () => {
    forgetAsked()
    for (const show of Object.values(STATES)) {
      await show()
      cleanup()
      vi.unstubAllGlobals()
    }
    expect(neverAsked('i18n:add-lyrics')).toEqual([])
  })
})
