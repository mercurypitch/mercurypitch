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

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   keyOf, home, homeWas
 *                 the chip over the stage: 224.5 px of Inter 600 at 14 px
 *                 (7.03 px a character), 31 drawn, as the kit's stopOf
 *   hearAgain     over the mic: 292.3 px of Inter 600 at 15 px (7.53)
 *   foundOf       the result's count: 261.3 px of Inter 700 at 56 px with
 *                 -1.12 px between letters (27.57), 9 drawn
 *   detail        the line under it, as the room kit's result card draws
 *                 it in Leap: 260.4 px of Inter 600 at 18 px (9.04), 28
 *                 drawn. German's 29 are 252.9 px
 *   foundAt       the level's note under that: 256.7 px of Inter 600 at
 *                 14 px (7.03), 36 drawn. German's longest level is
 *                 "Einstieg": with it the line is 252 px. Croatian's is
 *                 "Osnovno": 243.7 px
 *
 * A run has six keys, so `{index}`, `{found}` and `{n}` are 1 character as
 * drawn; `{note}` is 3 ("C#4"), `{seconds}` 4 ("10.0") and `{level}` 12
 * ("Professional"). Each budget gets back what its placeholders count over
 * that as written, or gives up what they draw over it: keyOf 39, home and
 * homeWas 34, foundOf 17, detail 33, foundAt 31; for German detail 34 and
 * foundAt 35; and for Croatian foundAt 36.
 */
const BUDGETS = {
  keyOf: 39,
  home: 34,
  homeWas: 34,
  hearAgain: 38,
  foundOf: 17,
  detail: 34,
  foundAt: 36,
} as const

export const HOME_NOTE = /* @__PURE__ */ defineCopy(
  'i18n:home-note',
  EN,
  {
    es: () => import('./home-note.messages.es'),
    de: () => import('./home-note.messages.de'),
    fr: () => import('./home-note.messages.fr'),
    it: () => import('./home-note.messages.it'),
    hr: () => import('./home-note.messages.hr'),
  },
  { budgets: BUDGETS },
)
