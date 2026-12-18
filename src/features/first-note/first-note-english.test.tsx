// ============================================================
// First note's English, pinned before it moves into messages
// ============================================================
//
// Every line First note builds with values, called with sample values and
// held to its exact English: the counts and their one and other, the
// device in hand, the notes Merc names, the level a result was sung at.
// These cases were written before the words moved into their messages
// modules and stay as they are through the move, so the move is seen to
// change no word. FirstNoteRoom.test.tsx pins what only a run shows: the
// chips, the live region and the result.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { LeftOut } from './first-note-left-out'
import { leftOutWords } from './first-note-left-out'
import type { OwnSong, OwnSongState } from './first-note-own-songs'
import type { FirstNoteSummary } from './first-note-run'
import { foundLine } from './first-note-run'
import { FIRST_NOTE_SONGS } from './first-note-songs'
import { entryChip } from './first-note-stage'
import { FirstNoteHelp } from './FirstNoteHelp'
import { failedLine, FirstNoteSongsSheet, songLine, sourceLine, } from './FirstNoteSongs'
import { createFirstLines } from './merc-lines'

/** What an Android tablet's web view says it is: no "Mobile" in it. */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const summary = (found: number, rounds: number): FirstNoteSummary => ({
  onNote: found,
  found,
  rounds,
  cents: 10,
  seconds: 1,
  voiced: true,
})

describe("a run's result", () => {
  it('says the notes found, all or some, and at which level', () => {
    expect([
      foundLine(summary(6, 6), ''),
      foundLine(summary(6, 6), 'Singer'),
      foundLine(summary(1, 1), ''),
      foundLine(summary(4, 6), ''),
      foundLine(summary(4, 6), 'Learning'),
      foundLine(summary(0, 1), ''),
      foundLine(summary(0, 2), 'Professional'),
    ]).toEqual([
      'All 6 found',
      'All 6 found, at Singer',
      'All 1 found',
      '4 of 6 found',
      '4 of 6 found, at Learning',
      '0 of 1 found',
      '0 of 2 found, at Professional',
    ])
  })

  it("chips the singer's entry: on the note, or which way it was off", () => {
    expect([
      entryChip({ cents: 4, onNote: true }),
      entryChip({ cents: -180, onNote: false }),
      entryChip({ cents: 90, onNote: false }),
    ]).toEqual(['On the note', 'Came in low', 'Came in high'])
  })
})

describe("Merc's lines that name the note", () => {
  it('fill the note into each line, every one of them', () => {
    const first = createFirstLines(() => 0)
    const second = createFirstLines(() => 0.99)

    expect([
      first.line('missed', { note: 'E3' }),
      second.line('missed', { note: 'C♯4' }),
      first.line('missedSilent', { note: 'A2' }),
    ]).toEqual([
      {
        id: 'missed-was',
        text: "It was E3. Hear it, then the singer's way in.",
      },
      {
        id: 'missed-listen',
        text: 'Not this time: C♯4. Listen to the singer come in on it.',
      },
      {
        id: 'silent-sing',
        text: "I didn't hear you. When the band stops, sing. It was A2.",
      },
    ])
  })
})

/** A song of the singer's own in a state. */
const own = (title: string, state: OwnSongState): OwnSong => ({
  sessionId: title.toLowerCase().replaceAll(' ', '-'),
  title,
  state,
})

const entries = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    at: 20 * (i + 1),
    midi: 55,
    from: 20 * (i + 1) - 8,
    until: 20 * (i + 1) + 4,
    beats: [],
  }))

describe('the Songs sheet', () => {
  it('says what each choice holds, the songs ready counted', () => {
    expect(FIRST_NOTE_SONGS).toHaveLength(3)
    expect([
      sourceLine('examples', []),
      sourceLine('mix', []),
      sourceLine('yours', []),
      sourceLine('yours', [
        own('Danny Boy', { kind: 'reading', progress: 42 }),
        own('Scarborough Fair', { kind: 'waiting' }),
      ]),
      sourceLine('yours', [own('Danny Boy', { kind: 'waiting' })]),
      sourceLine('yours', [
        own('Danny Boy', { kind: 'ready', entries: entries(3) }),
      ]),
      sourceLine('yours', [
        own('Danny Boy', { kind: 'ready', entries: entries(3) }),
        own('Scarborough Fair', { kind: 'ready', entries: entries(2) }),
        own('The Long Song', { kind: 'failed', why: 'too-long' }),
      ]),
    ]).toEqual([
      '3 songs that come with the app',
      'The examples and your songs, together',
      'Split a song in the Karaoke room first',
      'Reading your songs: 42%',
      '0 songs ready',
      '1 song ready',
      '2 songs ready',
    ])
  })

  it("says what a song of the singer's own is, under its name", () => {
    expect([
      songLine({ kind: 'waiting' }),
      songLine({ kind: 'reading', progress: 30 }),
      songLine({ kind: 'ready', entries: entries(0) }),
      songLine({ kind: 'ready', entries: entries(1) }),
      songLine({ kind: 'ready', entries: entries(3) }),
      songLine({ kind: 'few', entries: 0 }),
      songLine({ kind: 'few', entries: 1 }),
      songLine({ kind: 'few', entries: 3 }),
      songLine({ kind: 'failed', why: 'too-long' }),
      songLine({ kind: 'failed', why: 'no-voice' }),
      songLine({ kind: 'failed', why: 'unreadable' }),
    ]).toEqual([
      'Not read yet',
      'Reading the song',
      '0 entries',
      '1 entry',
      '3 entries',
      'Left out: no clear entries in it',
      'Left out: only 1 clear entry, it needs 2',
      'Left out: only 3 clear entries, it needs 2',
      'Left out: too long for this phone to read',
      'Left out: there is no voice in it to read',
      'Could not read this song',
    ])
  })

  it('names the device in hand for a song too long to read', () => {
    const restore = actAsIpad()
    try {
      expect(failedLine('too-long')).toBe(
        'Left out: too long for this iPad to read',
      )
    } finally {
      restore()
    }

    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ANDROID_TABLET)
    expect(failedLine('too-long')).toBe(
      'Left out: too long for this tablet to read',
    )
  })
})

const why = (over: Partial<LeftOut>): LeftOut => ({
  lines: 20,
  breathless: 0,
  left: {},
  ...over,
})

describe('why a song sits out', () => {
  it('heads it with the lines looked at and the places found, one and more', () => {
    expect([
      leftOutWords(why({ lines: 0 }), 0).head,
      leftOutWords(why({ lines: 1 }), 0).head,
      leftOutWords(why({ lines: 20 }), 0).head,
      leftOutWords(why({ lines: 1 }), 1).head,
      leftOutWords(why({ lines: 20 }), 1).head,
      leftOutWords(why({ lines: 7 }), 3).head,
    ]).toEqual([
      'We found no notes in its voice to read.',
      'Of its 1 line, none is a clear place to come in. A song needs at least 2.',
      'Of its 20 lines, none is a clear place to come in. A song needs at least 2.',
      'Of its 1 line, only 1 is a clear place to come in. A song needs at least 2.',
      'Of its 20 lines, only 1 is a clear place to come in. A song needs at least 2.',
      'Of its 7 lines, only 3 are a clear place to come in. A song needs at least 2.',
    ])
  })

  it('counts each reason, one and more, and says what works best', () => {
    const one = leftOutWords(
      why({
        breathless: 1,
        left: { unsteady: 1, late: 1, disagree: 1, offKey: 1, farOff: 1 },
      }),
      0,
    )
    const more = leftOutWords(
      why({
        breathless: 2,
        left: { unsteady: 2, late: 2, disagree: 2, offKey: 2, farOff: 2 },
      }),
      0,
    )

    expect(one.reasons).toEqual([
      '1 comes straight after the line before, with no pause where the band plays alone.',
      '1 starts with no clear note: the voice slides, rasps or wavers into it.',
      '1 settles on its note too late after the voice comes in.',
      '1 has a first note we could not pin down: two ways of hearing it disagree.',
      '1 is sung a little out of tune.',
      "1 starts far from the rest of the song's notes.",
    ])
    expect(more.reasons).toEqual([
      '2 come straight after the line before, with no pause where the band plays alone.',
      '2 start with no clear note: the voice slides, rasps or wavers into it.',
      '2 settle on their note too late after the voice comes in.',
      '2 have a first note we could not pin down: two ways of hearing it disagree.',
      '2 are sung a little out of tune.',
      "2 start far from the rest of the song's notes.",
    ])
    expect(one.tip).toBe(
      'Songs with a pause before their lines, and a clear note to start each one, work best.',
    )
    expect(leftOutWords(why({ lines: 0 }), 0).tip).toBe(one.tip)
  })
})

describe("First note's help", () => {
  it('says how many places a song needs, and the rest of that line, word for word', () => {
    render(() => <FirstNoteHelp isOpen close={() => undefined} />)

    expect(screen.getByTestId('first-note-help-few').textContent).toBe(
      'A song needs at least 2 such places. One sung line after line, with few pauses, is also tried at shorter pauses, 0.6 seconds or more, where its synced lyrics start a line. A song that still has too few sits out: the i beside it in Songs says why.',
    )
  })
})

describe('the steps to the import, on a phone with no song of its own', () => {
  it('says what a song of your own is, step by step, and the way to one', () => {
    render(() => (
      <FirstNoteSongsSheet
        isOpen
        close={() => undefined}
        onOwnSongs={() => undefined}
      />
    ))

    const empty = screen.getByTestId('first-note-no-songs')
    expect([...empty.children].map((part) => part.textContent)).toEqual([
      'No songs of your own yet',
      'First note plays a song you have split into its voice and its band, and stops where its singer comes in.',
      '1Pick a song from Files2Our servers take the voice out3Come in on its first note, here',
      'Sing your own songs',
    ])
  })
})
