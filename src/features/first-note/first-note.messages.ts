// ============================================================
// First note, the messages: the room, its chips and its result
// ============================================================
//
// TRANSLATOR NOTE. First note is a room where a song plays without its
// singer and stops the band where the singer comes in; the singer sings
// the singer's first note, from the band alone. "First note" is the room's
// name: keep it as the app names its rooms.
//
//   an entry      a place in a song where the singer comes in, and the
//                 singer's turn there. A run has up to six.
//   on the note   sung right on the singer's first note
//   the line      the note's line on screen, with a band of light around
//                 it; not a line of the song's words (that is "Your line")
//   Karaoke       the Karaoke room's name, kept as it is
//
// `{note}` is always a note's name ("E3", "C#4"), never translated.
// `{level}` is the level's name as the level control shows it: Learning,
// Singer or Professional. `{title}` is a song's title, as it is.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // At rest: what a tap starts.
  start: "Start: hear the band, then come in on the singer's first note",
  // While it opens.
  opening: 'Opening the microphone',
  // While the band plays up to the entry.
  band: 'Listen to the band. Tap to stop',
  // After an entry, while the song carries on to the next.
  next: 'The next entry is coming. Tap to stop',

  // ── The chip over the stage ──
  // Which entry of the run: `{index}` of `{n}`, the run's entries.
  entryOf: plural({ other: 'Entry {index} of {n}' }),
  // The singer's turn, before they come in.
  yourTurn: 'Your turn',
  // How they came in: on the note, under it or over it.
  onTheNote: 'On the note',
  cameInLow: 'Came in low',
  cameInHigh: 'Came in high',
  // They found the note: its name.
  firstNote: 'First note: {note}',
  // They did not: the note it was.
  itWas: 'It was {note}',

  // ── What a screen reader hears, from the room's one live region ──
  // While the band plays: the entry, of the run's `{n}`, and the song.
  bandSaid: plural({
    other: 'Entry {index} of {n}: {title}. Listen to the band.',
  }),
  // The same, with "Show the words" on: the words the singer comes in on.
  bandSaidWords: plural({
    other:
      'Entry {index} of {n}: {title}. Listen to the band. Your line: {words}',
  }),
  // The singer's turn.
  singSaid: 'Sing the first note.',

  // ── The stage ──
  // Over the words the singer comes in on, with "Show the words" on.
  yourLine: 'Your line',
  // Under the mic at rest, beside the result: to the songs.
  changeSongs: 'Change the songs',
  // Over the mic, once a turn at Singer: the band's lead-in again.
  hearAgain: 'Hear the band again',
  // Over the mic after a landing: the whole song, from a breath before the
  // entry, in the Karaoke room.
  singOnInKaraoke: 'Sing on in Karaoke',

  // ── The result ──
  // Entries on the note, of the run's `{n}`: the result's count, and each
  // song's under it.
  onNoteOf: plural({ other: '{onNote} of {n}' }),
  // Under the count: what it counts.
  onNoteDetail: 'Came in on the note',
  // The same, as a line: a Warm-up's stop hands it on to the path.
  onNoteLine: plural({ other: '{onNote} of {n} on the note' }),
  // The same, as a screen reader hears it first at the result. No slot holds
  // it: where the path's line is cut short, say it in full here.
  onNoteSaid: plural({ other: '{onNote} of {n} on the note' }),
  // The notes found in the run, of its `{n}` entries: every one, or some.
  allFound: plural({ other: 'All {n} found' }),
  allFoundAt: plural({ other: 'All {n} found, at {level}' }),
  someFound: plural({ other: '{found} of {n} found' }),
  someFoundAt: plural({ other: '{found} of {n} found, at {level}' }),
  // The list of the run's songs, to a screen reader.
  bySong: 'By song',
  // On each song's row: the whole song in the Karaoke room, from where the
  // singer first came in.
  singOn: 'Sing on',
  singOnLabel: 'Sing {title} on in Karaoke, from where you came in',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'The line shows where the note is from the start. Come in and slide onto it, with room around the note.',
  levelSinger:
    'Come in by ear. The line shows once you have, so you can find the note.',
  levelProfessional: 'No line until you land, and less room around the note.',

  // Over AirPlay alone the room plays nothing: what carries its sound.
  // Control Center and Screen Mirroring are the names Apple's devices show.
  airPlay:
    'Over AirPlay this room plays nothing. Screen Mirroring carries its sound: open Control Center, tap Screen Mirroring, then choose your TV.',
} as const

export type FirstNoteMessages = typeof EN

export const FIRST_NOTE = /* @__PURE__ */ defineCopy('i18n:first-note', EN, {
  es: () => import('./first-note.messages.es'),
  de: () => import('./first-note.messages.de'),
  fr: () => import('./first-note.messages.fr'),
  it: () => import('./first-note.messages.it'),
  hr: () => import('./first-note.messages.hr'),
})
