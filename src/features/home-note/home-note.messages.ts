// ============================================================
// Home note, the messages: the room, its lamps and its result
// ============================================================
//
// TRANSLATOR NOTE. Home note is a room where a band plays a few chords in
// a key and stops, and the singer sings home: the key's tonic, the note
// the chords lean on and come to rest on. A run has six keys. The room is
// a harbour at night, with a lighthouse. "Home note" is the room's name:
// keep it as the app names its rooms.
//
//   home        the key's tonic, found by ear: the note that feels like
//               home. In the chip, "Home: {note}" names the note found
//               and "Home was {note}" the note it was after a miss: say
//               each as a note's name, never as a sentence about a house
//               (in Spanish, "Casa: C4" or "La nota casa era C4").
//   the band    the chords played before the singer's turn
//   a key       one round of a run, in a key of its own
//   the one, the four, the five
//               the key's chords, as a musician names them by their
//               degree (I, IV and V); the lamps show the numerals
//
// `{note}` is always a note's name ("D4", "C#4"), never translated; a
// screen reader hears a sharp one as `sharpNote` says it ("C sharp 4"),
// with `{letter}` and `{octave}` as written: "sharp" is the sign there,
// never sung high. `{level}` is the level's name as the level control
// shows it: Learning, Singer or Professional.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // At rest: what a tap starts.
  start: 'Start: hear the band, then sing home',
  // While the band plays.
  listenBand: 'Listen to the band. Tap to stop',
  // After a key, before the next.
  nextKey: 'The next key is coming. Tap to stop',

  // ── The chip over the stage ──
  // Which key of the run: `{index}` of `{n}`, the run's keys.
  keyOf: plural({ other: 'Key {index} of {n}' }),
  // Home found: the note it is.
  home: 'Home: {note}',
  // Home missed: the note it was.
  homeWas: 'Home was {note}',

  // ── The chords' lamps, under the chip, to a screen reader ──
  // `{chords}` is the band's chords in the order they play, each one
  // `chordLamp`: the screen joins them with ", ", so none starts with a
  // capital.
  chordsSaid: "The band's chords: {chords}",
  // A chord, then how it stands: `{chord}` from `chord`, `{state}` from
  // `chordState`.
  chordLamp: '{chord} {state}',
  chord: select({ I: 'the one', IV: 'the four', V: 'the five' }),
  chordState: select({
    toCome: 'to come',
    playing: 'playing',
    played: 'played',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  // As the band starts a key.
  bandSaid: plural({ other: 'Key {index} of {n}. Listen to the band.' }),
  // The singer's turn.
  singSaid: 'Your turn. Sing home.',
  // At the result: keys found, of the run's `{n}`.
  foundLine: plural({ other: '{found} of {n} found' }),

  // Over the mic, in the singer's turn: the band's chords again.
  hearAgain: 'Hear the band again',

  // ── The result ──
  // Keys found, of the run's `{n}`: the result's count.
  foundOf: plural({ other: '{found} of {n}' }),
  // Under it: the found keys' time to home, on average, in seconds:
  // `{seconds}` is the time as the app writes it, "1.8", and stays as
  // given.
  detail: 'Found in {seconds} s on average',
  foundAt: 'Keys found at {level}',
  // The run's keys as lamps, each a button with home's name on it.
  keysSaid: "The run's keys. Tap one to hear its intro and home again",
  // A key's lamp, to a screen reader: its place in the run, home, and
  // whether the singer found it, then what a tap does.
  keySaid: select({
    found: 'Key {index}, home {note}, found. Hear it again',
    missed: 'Key {index}, home {note}, missed. Hear it again',
  }),
  // A sharp note's name, as a screen reader says it: "C sharp 4".
  sharpNote: '{letter} sharp {octave}',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Four chords, then Merc sings home. Match him, in any octave, with room around the note.',
  levelSinger:
    'Three chords that lean toward home, then your turn. Nobody sings it first.',
  levelProfessional: 'Two chords only, and less room around home.',
} as const

export type HomeNoteMessages = typeof EN

export const HOME_NOTE = /* @__PURE__ */ defineCopy('i18n:home-note', EN)
