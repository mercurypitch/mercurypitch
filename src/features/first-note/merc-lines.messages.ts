// ============================================================
// Merc's lines in First note, the messages
// ============================================================
//
// TRANSLATOR NOTE. What Merc says in his bubble in First note. Merc speaks
// English only: where he says a line aloud (the room's opening lines and
// its result lines), his English recording plays while his bubble shows
// your translation, like a subtitle. So keep each line close to its
// English: a singer may hear one and read the other.
//
// His rule for every line: plain words, one register, each line says what
// the voice did and what to do about it.
//
//   the band     the song without its singer
//   come in      start singing, at the singer's entry
//   the line     the note's line on screen, with a band of light around it
//   Learning     a level's name, as the level control shows it
//
// `{note}` is always a note's name ("E3", "C#4"), never translated.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  // Also the Warm-up's cue, which plays the same recording.
  introStop:
    "I'll play a song and stop the band where the singer comes in. Sing their first note.",
  introEntry:
    'When the band stops, come in on the first note, in any octave. The line shows once you do.',
  // At Learning, where the note's line is there from the start.
  introLine:
    'When the band stops, sing the first note. The line shows you where it is.',

  // ── After an entry (shown only) ──
  // The singer came in on the note, and the singer of the song joins in.
  onStraight: 'Right on it. Here comes the singer, with you.',
  onEar: 'You came in on the note. Hear them join you.',
  // The singer found the note after coming in off it.
  foundThere: 'There it is. Now the singer comes in with you.',
  foundStart: 'Found it. Hear how the line starts.',
  // The singer sang, but never found the note.
  missedWas: "It was {note}. Hear it, then the singer's way in.",
  missedListen: 'Not this time: {note}. Listen to the singer come in on it.',
  // Nothing was heard in the turn.
  silentSing: "I didn't hear you. When the band stops, sing. It was {note}.",
  // A song would not play: the run stops.
  songFailed: "That song wouldn't play just now. Tap the mic to try again.",

  // ── At the result (said aloud) ──
  // Every entry on the note.
  allOn: 'Every entry on the note. You hear where a song wants you.',
  // Half or more on the note.
  mostBar: "A good run. The band's last bar often holds the singer's note.",
  // Under half.
  someHum: 'Hum along with the band, then come in where it stops.',
  // None.
  noneLearning:
    'Coming in on a note takes practice. At Learning, the line shows from the start.',
  // A run better than the singer's best at this level.
  bestNew: 'A new best at this level.',
  // No voice heard in the whole run.
  silentRun: "I didn't hear a voice that run. Tap the mic when you're ready.",
} as const

export type FirstNoteMercMessages = typeof EN

export const FIRST_NOTE_MERC = /* @__PURE__ */ defineCopy(
  'i18n:first-note-merc',
  EN,
  {
    es: () => import('./merc-lines.messages.es'),
    de: () => import('./merc-lines.messages.de'),
    fr: () => import('./merc-lines.messages.fr'),
    it: () => import('./merc-lines.messages.it'),
    hr: () => import('./merc-lines.messages.hr'),
  },
)
