// ============================================================
// Merc's lines in Home note, the messages
// ============================================================
//
// TRANSLATOR NOTE. What Merc says in his bubble in Home note. Merc speaks
// English only: where he says a line aloud (the room's opening lines and
// its result lines), his English recording plays while his bubble shows
// your translation, like a subtitle. So keep each line close to its
// English: a singer may hear one and read the other.
//
// His rule for every line: plain words, one register, each line says what
// the voice did and what to do about it.
//
//   the band     a few chords in a key, played before the singer's turn
//   home         the key's tonic: the note the chords lean on and come to
//                rest on. A singer finds it by ear. Say it as a singer
//                would, the note that feels like home, not as a house.
//   a key        each round of a run is in a new key, with its own home
//   Learning     a level's name, as the level control shows it
//
// `{note}` is always a note's name ("D4", "C#4"), never translated.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── As the room opens (said aloud) ──
  introFeels:
    'The band plays a few chords and stops. Sing the note that feels like home.',
  introKaraoke:
    'Like a song after its intro: hear the chords, then find home and sing it.',
  // At Learning, where Merc sings home after the band and the singer
  // matches it.
  introMatch: "I'll sing home after the band. Sing it back to me, any octave.",

  // ── After home was found (shown only) ──
  landedHome: "That's home. Hear the band settle on it.",
  landedThere: 'You found it. Next key.',
  // Found on the first try, quickly.
  quickStraight: 'Straight home, first try.',
  quickEar: 'Your ear knew that one.',

  // ── After a key missed (shown only): the band plays again, and Merc
  // sings home ──
  missedHere: 'Home was {note}. Hear how the chord rests on it.',
  missedClose: 'Not quite. This is {note}, where the chords wanted to land.',
  // Nothing was heard.
  silentSing: "I didn't hear you. When the band stops, sing. Home was {note}.",

  // ── At the result (said aloud) ──
  allHome: 'Every key, home. When it feels easy, try the next level.',
  // The same at the last level, which has no next one: his first sentence
  // alone, cut from the same take.
  allHomeLast: 'Every key, home.',
  mostHome:
    'A good run. Next time, hum along with the chords: home is the note they lean on.',
  someHome: 'Home gets easier the more keys you hear it in.',
  noneLearning:
    'Home takes a few runs. At Learning, I sing it first and you match me.',
  // A run better than the singer's best at this level.
  bestNew: 'A new best at this level.',
  // No voice heard in the whole run.
  silentRun: "I didn't hear a voice that run. Tap the mic when you're ready.",
} as const

export type HomeNoteMercMessages = typeof EN

export const HOME_NOTE_MERC = /* @__PURE__ */ defineCopy(
  'i18n:home-note-merc',
  EN,
  {
    es: () => import('./merc-lines.messages.es'),
    de: () => import('./merc-lines.messages.de'),
    fr: () => import('./merc-lines.messages.fr'),
    it: () => import('./merc-lines.messages.it'),
    hr: () => import('./merc-lines.messages.hr'),
  },
)
