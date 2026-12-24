// ============================================================
// The scales every library starts with, in the pseudo-language
// ============================================================
//
// A phone draws each of the app's own forty in the language of the app: in
// the list a song is picked from, and in the bar that says which is open,
// both opened in English and turned with them up. The notes in a name stay
// the letters they are. What is saved, compared and handed on keeps its
// English, and a name the singer gave stays as it was given, even one that
// reads almost like the app's own.
//
// Three more names of saved-names.messages.ts are Karaoke's, and walked where
// it draws them (features/karaoke-room/examples-group-pseudo.test.tsx,
// nameless-song-pseudo.test.tsx). The last two are of runs, and walked on
// Progress (features/progress/run-names-pseudo.test.ts).

import { cleanup } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/saved-names.messages', async (importOriginal) => {
  const { noteAsked } = await import('./helpers/messages-asked')
  const { SAVED_NAMES } = await importOriginal<{ SAVED_NAMES: object }>()
  return { SAVED_NAMES: noteAsked('i18n:saved-names', SAVED_NAMES) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { shownMelodyName } from '@/lib/saved-names'
import { turned } from './helpers/language-turned'
import { neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'
import { namesIn, openList, openSong, seeds } from './seeded-names.fixture'

/** The notes a name writes: "C" and "C4" of "C Major Scale (C4)". */
const notesOf = (name: string): string[] =>
  name.match(/(?<!\p{L})[A-G]\d?(?!\p{L})/gu) ?? []

beforeEach(() => {
  localStorage.clear()
})
afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('the scales a library starts with, in the pseudo-language', () => {
  // First, for a library is made once: this is the first launch.
  it('are saved in English all the same', () => {
    setAppLocale('en-XA')
    const saved = seeds().map((melody) => melody.name)
    expect([saved.length, saved[0]]).toEqual([40, 'C Major Scale (C4)'])
  })

  it('turn in the open list, forty names that differ', () => {
    const list = openList(seeds()).container
    const [before, after, plain] = turned(list)
    expect([after, plain]).toEqual([before, []])
    expect(new Set(namesIn(list)).size).toBe(40)
  })

  it('keep their notes as letters', () => {
    const list = openList(seeds()).container
    const english = namesIn(list).map(notesOf)
    setAppLocale('en-XA')
    expect(namesIn(list).map(notesOf)).toEqual(english)
    expect(english[0]).toEqual(['C', 'C4'])
  })

  it('turn in the bar, and are handed on by the saved name', () => {
    seeds()
    const song = openSong('scale-major-c4')
    expect(song.named()).toBe('C Major Scale (C4)')
    setAppLocale('en-XA')
    expect(holdsPlain(song.named())).toBe(false)
    song.dispose()

    const again = openSong('scale-major-c4')
    expect(again.handed()).toBe('C Major Scale (C4)')
    again.dispose()
  })

  it.each([
    'My warm-up (8 beats)',
    'C Major Scale (C5)',
    'Chromatic Scale (10 beats)',
    'chromatic scale',
    'C Pentatonic ',
    'Examples',
    'Unknown',
    '',
  ])("leave a name of the singer's as it is: '%s'", (given) => {
    setAppLocale('en-XA')
    expect(shownMelodyName(given)).toBe(given)
  })

  it('read every name but the three of Karaoke and the two of runs', () => {
    expect(neverAsked('i18n:saved-names')).toEqual([
      'examples',
      'unknown',
      'unknownArtist',
      'exerciseRun',
      'challengeRun',
    ])
  })
})
