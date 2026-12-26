// ============================================================
// First note's words, through their messages: wired, and in English
// ============================================================
//
// FirstNoteRoom.test.tsx and first-note-english.test.tsx pin the English,
// and stay as they were. These cases cover what they cannot: that every
// message reads in the language shown, as the pseudo-language marks it,
// with the values it is handed (counts, note names, titles) passed through
// as they are. Merc's lines have their own (merc-lines.test.ts).

import { describe, expect, it } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import { FIRST_NOTE_DEMO } from './demo/demo-cues.messages'
import { FIRST_NOTE } from './first-note.messages'
import { FIRST_NOTE_HELP } from './first-note-help.messages'
import { FIRST_NOTE_SONGS_CLOUD } from './first-note-songs.cloud.messages'
import { FIRST_NOTE_SONGS_COPY } from './first-note-songs.messages'

/** A string the pseudo-language marked: bracketed, so it came from a message. */
const MARKED = /^⟦.*⟧$/su

const COPIES = {
  FIRST_NOTE,
  FIRST_NOTE_HELP,
  FIRST_NOTE_SONGS_COPY,
  FIRST_NOTE_SONGS_CLOUD,
  FIRST_NOTE_DEMO,
}

/** A copy object's plain messages, read as they are: its getters. */
const plainKeys = (copy: object): string[] =>
  Object.entries(Object.getOwnPropertyDescriptors(copy))
    .filter(([, descriptor]) => descriptor.get !== undefined)
    .map(([key]) => key)

describe("First note's words, through their messages", () => {
  it('reads every plain message in the language shown', () => {
    const counts = Object.fromEntries(
      Object.entries(COPIES).map(([name, copy]) => [
        name,
        plainKeys(copy).length,
      ]),
    )
    const shown = withLocale('en-XA', () =>
      Object.values(COPIES).flatMap((copy) =>
        plainKeys(copy).map(
          (key) => (copy as unknown as Record<string, string>)[key],
        ),
      ),
    )

    expect(counts).toEqual({
      FIRST_NOTE: 20,
      FIRST_NOTE_HELP: 15,
      FIRST_NOTE_SONGS_COPY: 20,
      FIRST_NOTE_SONGS_CLOUD: 7,
      FIRST_NOTE_DEMO: 5,
    })
    expect(shown.filter((text) => !MARKED.test(text))).toEqual([])
  })

  it('reads each line built with values from its message, the values as they are', () => {
    const title = 'Goodbye to Spring'
    const lines = withLocale('en-XA', () => {
      const source = FIRST_NOTE_SONGS_COPY.mix
      return [
        [FIRST_NOTE.entryOf(6, { index: 2 }), '2', '6'],
        [FIRST_NOTE.firstNote({ note: 'C♯4' }), 'C♯4'],
        [FIRST_NOTE.itWas({ note: 'E3' }), 'E3'],
        [FIRST_NOTE.bandSaid(6, { index: 1, title }), '1', '6', title],
        [
          FIRST_NOTE.bandSaidWords(6, { index: 3, title, words: 'Oh my' }),
          '3',
          title,
          'Oh my',
        ],
        [FIRST_NOTE.onNoteOf(6, { onNote: 4 }), '4', '6'],
        [FIRST_NOTE.onNoteLine(6, { onNote: 5 }), '5', '6'],
        [FIRST_NOTE.onNoteSaid(6, { onNote: 3 }), '3', '6'],
        [FIRST_NOTE.allFound(6), '6'],
        [FIRST_NOTE.allFoundAt(6, { level: 'Singer' }), '6', 'Singer'],
        [FIRST_NOTE.someFound(6, { found: 2 }), '2', '6'],
        [FIRST_NOTE.someFoundAt(6, { found: 2, level: 'Legend' }), 'Legend'],
        [FIRST_NOTE.singOnLabel({ title }), title],
        [FIRST_NOTE_HELP.few(2), '2'],
        [FIRST_NOTE_SONGS_COPY.examplesLine(3), '3'],
        [FIRST_NOTE_SONGS_COPY.readingYours({ progress: 42 }), '42'],
        [FIRST_NOTE_SONGS_COPY.ready(1), '1'],
        [FIRST_NOTE_SONGS_COPY.ready(7), '7'],
        [FIRST_NOTE_SONGS_COPY.pill({ source }), source],
        [FIRST_NOTE_SONGS_COPY.pillWords({ source }), source],
        [
          FIRST_NOTE_SONGS_COPY.pillReading({ source, title, progress: 9 }),
          source,
          title,
          '9',
        ],
        [
          FIRST_NOTE_SONGS_COPY.pillWordsReading({
            source,
            title,
            progress: 9,
          }),
          source,
          title,
        ],
        [FIRST_NOTE_SONGS_COPY.progress({ progress: 88 }), '88'],
        [FIRST_NOTE_SONGS_COPY.split(2), '2'],
        [FIRST_NOTE_SONGS_COPY.readingTitle({ title }), title],
        [FIRST_NOTE_SONGS_COPY.entries(1), '1'],
        [FIRST_NOTE_SONGS_COPY.entries(4), '4'],
        [FIRST_NOTE_SONGS_COPY.fewEntries(1, { min: 2 }), '1', '2'],
        [FIRST_NOTE_SONGS_COPY.tooLong('phone')],
        [FIRST_NOTE_SONGS_COPY.tooLong('iPad')],
        [FIRST_NOTE_SONGS_COPY.tooLong('tablet')],
        [FIRST_NOTE_SONGS_COPY.why({ title }), title],
        [FIRST_NOTE_SONGS_COPY.readAgain({ title }), title],
        [
          FIRST_NOTE_SONGS_COPY.whyNone({
            lines: FIRST_NOTE_SONGS_COPY.lines(12),
            min: 2,
          }),
          '12',
        ],
        [
          FIRST_NOTE_SONGS_COPY.whySome(1, {
            lines: FIRST_NOTE_SONGS_COPY.lines(1),
            min: 2,
          }),
        ],
        ...(
          [
            'breathless',
            'unsteady',
            'late',
            'disagree',
            'offKey',
            'farOff',
          ] as const
        ).flatMap((kind) => [
          [FIRST_NOTE_SONGS_COPY[kind](1), '1'],
          [FIRST_NOTE_SONGS_COPY[kind](3), '3'],
        ]),
      ]
    })

    expect(lines).toHaveLength(47)
    expect(lines.filter(([text]) => !MARKED.test(text))).toEqual([])
    expect(
      lines.filter(([text, ...values]) =>
        values.some((value) => !text.includes(value)),
      ),
    ).toEqual([])
  })

  it('reads English again outside the pseudo-language', () => {
    expect(FIRST_NOTE_SONGS_COPY.ready(1)).toBe('1 song ready')
    expect(FIRST_NOTE.someFoundAt(6, { found: 2, level: 'Singer' })).toBe(
      '2 of 6 found, at Singer',
    )
    expect(FIRST_NOTE_SONGS_CLOUD.stepSplit).toBe(
      'Our servers take the voice out',
    )
  })
})
