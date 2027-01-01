// ============================================================
// Adding lyrics in English, word for word, as the app draws it
// ============================================================
//
// The search and the way to add your own words, as the Karaoke room's stage
// mounts them, in the native app's words. Every word is held to its whole
// English: the count of matches at one and at more, the box to paste into,
// and what is said when a file or the clipboard cannot be read. The web's
// own words beside the app's are held in LyricsUploader.test.tsx.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import { addYourOwn, chooseFile, searchLyrics, stubClipboard, stubFileReader, } from './add-lyrics.fixture'
import { MATCHES } from './karaoke-stage.fixture'

let restoreClipboard = (): void => {}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  restoreClipboard()
})

const texts = (root: Element, selector: string): (string | null)[] =>
  [...root.querySelectorAll(selector)].map((node) => node.textContent)

/** Press the paste chip, which opens the box when nothing can be pasted. */
async function openBox(root: Element): Promise<void> {
  fireEvent.click(screen.getByText('Paste lyrics'))
  await waitFor(() =>
    expect(root.querySelector('.lu-paste-area')).not.toBeNull(),
  )
}

describe('the search', () => {
  it('asks for the artist and the title, and for a search', () => {
    const root = searchLyrics([])
    const box = root.querySelector('input')
    expect([
      box?.getAttribute('placeholder'),
      box?.getAttribute('aria-label'),
    ]).toEqual(['Artist - Title', 'Search lyrics by artist and title'])
    const button = root.querySelector('button')
    expect([button?.textContent, button?.getAttribute('title')]).toEqual([
      'Search',
      'Search LRCLIB',
    ])
  })

  it('counts one match, and more', () => {
    const count = (n: number): string | null | undefined => {
      const root = searchLyrics(MATCHES.slice(0, n))
      const said = root.querySelector('.sm-song-picker-count')?.textContent
      cleanup()
      return said
    }
    expect([count(1), count(2)]).toEqual(['1 match', '2 matches'])
  })

  it('names the closest song', () => {
    const root = searchLyrics([], MATCHES[0])
    expect(texts(root, '[data-testid="closest-song"]')).toEqual([
      'Closest matchJosh Woodward · Goodbye to Spring',
    ])
  })

  it('marks a match that has its times', () => {
    expect(texts(searchLyrics(MATCHES), '.sm-song-picker-row')).toEqual([
      'Josh Woodward·Goodbye to SpringLRC',
      'Josh Woodward·Spring',
    ])
  })
})

describe('your own words', () => {
  it('asks for a file, and offers the clipboard and LRCLIB', () => {
    const root = addYourOwn()
    expect(texts(root, '.lu-drop span')).toEqual([
      '',
      'Choose a .lrc or .txt file',
      'Timed .lrc syncs to the beat · .txt shows the words',
    ])
    expect(texts(root, '.lu-chip')).toEqual(['Paste lyrics', 'Open LRCLIB'])
    expect(root.querySelector('.lu-chip')?.getAttribute('title')).toBe(
      'Paste lyrics',
    )
  })

  it('opens a box to paste into when the clipboard has nothing', async () => {
    restoreClipboard = stubClipboard(' ')
    const root = addYourOwn()
    await openBox(root)
    expect(texts(root, '.lu-paste-title, .lu-paste-area button')).toEqual([
      'Paste your lyrics',
      'Read clipboard',
      'Cancel',
      'Use these lyrics',
    ])
    expect([
      root.querySelector('.lu-paste-read')?.getAttribute('title'),
      root.querySelector('textarea')?.getAttribute('placeholder'),
    ]).toEqual(['Read from clipboard', 'Paste or type the lyrics here…'])
  })

  it('says why nothing could be used from the box or the clipboard', async () => {
    restoreClipboard = stubClipboard()
    const root = addYourOwn()
    await openBox(root)

    fireEvent.click(screen.getByText('Use these lyrics'))
    expect(texts(root, '.lu-error')).toEqual([
      'Paste or type some lyrics first.',
    ])

    fireEvent.click(screen.getByText('Read clipboard'))
    await waitFor(() =>
      expect(texts(root, '.lu-error')).toEqual([
        'The clipboard could not be read. Touch and hold the box to paste.',
      ]),
    )
  })

  it('says it is reading a file, and why one cannot be used', () => {
    const reading = stubFileReader()
    const root = addYourOwn()

    chooseFile(root, 'words.pdf')
    expect(texts(root, '.lu-error')).toEqual([
      'That file type is not supported. Choose a .txt or .lrc.',
    ])

    chooseFile(root, 'words.lrc')
    expect(texts(root, '.lu-drop span')).toEqual(['Reading file…'])
    reading[0].result = '  '
    reading[0].onload?.()
    expect(texts(root, '.lu-error')).toEqual([
      'There are no words in that file. Choose another.',
    ])

    chooseFile(root, 'words.lrc')
    reading[1].onerror?.()
    expect(texts(root, '.lu-error')).toEqual([
      "Couldn't read that file. Try another.",
    ])
  })
})
