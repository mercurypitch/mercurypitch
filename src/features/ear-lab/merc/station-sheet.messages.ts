// ============================================================
// A station's sheet, the messages: what the station measures, Merc's line
// on where to start, tap or sing, and a row for each drill
// ============================================================
//
// TRANSLATOR NOTE. The Ear Lab's bench has six stations: Resolution,
// Function, Shape, Color, Time and Wild. A tap on one opens a sheet with
// the station's name, what it measures, a line of Merc's, and a row for
// each drill: its name, what it asks in a few words, and the singer's last
// number. Merc is the Ear Lab's guide, dry and warm; his line is text only.
//
// Some drills can be answered by singing or playing instead of tapping, and
// their sheets ask which first.
//
// The drills are named inside these lines as the glossary names them, and
// `{drill}` and `{drills}` take a name, or a list of names, as it is there.
// "Karaoke" is the Karaoke room's name, kept as it is.
//
// Two of the lines have another form for a build in which the singer can
// bring a song of their own: it is in src/lib/ear/ear-lab.cloud.messages.ts,
// with the Field Book's line that says how. The form here names the example
// songs that every build has.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── What a station measures, under its name ──
  measures: select({
    resolution: 'How small a difference your ear still hears.',
    function: 'Where a note sits in its key, and where it wants to go.',
    shape: 'The distance and the direction between notes.',
    colour: 'What chords sound like, alone and in a row, and what a mix does.',
    time: 'Where a beat lands, and how steadily.',
    wild: 'The same hearing, on the songs you sing.',
  }),

  // ── Merc's line: which drill to start with, or what each one asks ──
  line: select({
    resolution: 'Hairline is the finest ruler on the bench. Start there.',
    // Home's notes are the degrees of a key, as a song's are.
    function: 'Home carries into real songs. Start there.',
    shape: 'Leap names the distance. Contour only asks which way.',
    // The Desk is a mixing desk, and works on a song.
    colour:
      'Stack is one chord, Cadence a few in a row. The Desk uses one of the example songs.',
    // The others are The Grid, Drift and Subdivide: a tap there is only the
    // answer to what was heard.
    time: 'Pulse and The Chart want your taps. The others are pure listening.',
    wild: 'The example songs, read for the notes your voice lands on.',
  }),

  // ── Tap, or sing or play ──
  // Over the two buttons (their words are in ear-stage.messages.ts).
  answerBy: 'Answer by',
  // Under them: the drills that a voice can answer, by name ("Echo and
  // Span"), for one drill and for more. Then the station's other drills,
  // which are always tapped.
  takeVoice: select({
    one: '{drills} takes your voice.',
    more: '{drills} take your voice.',
  }),
  stayTapped: select({
    one: '{drills} stays tapped.',
    more: '{drills} stay tapped.',
  }),

  // ── The rows ──
  // The list's name, to a screen reader.
  instruments: 'Instruments',
  // What each drill asks, under its name on a row, and beside it in Today.
  task: select({
    hairline: 'Which tone is higher',
    // Beating is the slow wobble of two tones almost in tune.
    'beat-hunt': 'Which pair is beating',
    home: 'Name the degree',
    // The twelve notes of an octave.
    gravity: 'Any of the twelve over a key',
    'the-pull': 'Which note leans harder',
    cadence: 'Name the progression',
    // The roots are the bass notes of four chords.
    bassline: 'Tap the roots back in order',
    'the-grid': 'Which click was off',
    drift: 'Did the tempo hold, gain or lose',
    // A call is a bar of rhythm, sounded once.
    pulse: 'Tap the call back',
    chart: 'Tap a written bar at sight',
    subdivide: 'Name the meter',
    leap: 'Name the interval',
    contour: 'Up, down or level',
    echo: 'Tap the phrase back',
    span: 'How many notes hold',
    // Major, minor and so on.
    stack: "Name the chord's quality",
    'desk-colour': 'The mixing desk, on a song',
  }),
  // The same where the drill will be sung and tapping is in its words.
  sungTask: select({
    echo: 'Sing the phrase back',
    home: 'Sing the degree',
  }),
  // A row's name to a screen reader: what a tap on it starts and what the
  // drill asks, then the singer's last number, each a short sentence. "Start
  // Hairline: Which tone is higher. 9.4 ¢, settling." `{task}` is one of the
  // tasks above. The second is for a row that starts on the microphone.
  rowStarts: 'Start {drill}: {task}. {reading}.',
  rowStartsSung: 'Start {drill}, sung: {task}. {reading}.',
  // Its `{reading}`: a rating, or a reading that is still settling, too new
  // to trust. The number and what stands after it are written by code ("9.4
  // ¢", "1310 · voice 1240"). A reading that has settled is said as it is,
  // and a drill with none yet as EAR_STATIONS.unmeasured.
  rowSays: select({
    rating: 'Rating {reading}',
    ratingSettling: 'Rating {reading}, settling',
    readingSettling: '{reading}, settling',
  }),

  // ── The Field Book, on Wild's sheet ──
  // With no song to read, in a build with no way to bring one.
  noSongs: 'No songs yet.',
  openKaraoke: 'Open the Karaoke room',
  // The list of the songs it can read, to a screen reader.
  yourSongs: 'Your songs',
} as const

export type StationSheetMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   answerBy      over the two buttons, in capitals: 358 px of Inter 600 at
 *                 13 px, spaced (9.77 px a character)
 *   openKaraoke   a button as wide as the sheet: 355 px of Inter 600 at 15
 *                 px (7.53)
 *
 * A row's task wraps under the drill's name, and the row grows with it.
 */
const BUDGETS = {
  answerBy: 36,
  openKaraoke: 47,
} as const

export const STATION_SHEET = /* @__PURE__ */ defineCopy(
  'i18n:ear-station-sheet',
  EN,
  {
    es: () => import('./station-sheet.messages.es'),
    de: () => import('./station-sheet.messages.de'),
    fr: () => import('./station-sheet.messages.fr'),
    it: () => import('./station-sheet.messages.it'),
    hr: () => import('./station-sheet.messages.hr'),
  },
  { budgets: BUDGETS },
)

/** The English itself, for the ids its tables stand under (merc-lines.ts). */
export const STATION_SHEET_ENGLISH: StationSheetMessages = EN
