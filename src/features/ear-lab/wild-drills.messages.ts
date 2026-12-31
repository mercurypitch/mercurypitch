// ============================================================
// Home, Echo and Bassline in the Wild: the Field Book's three drills, asked
// about one of the singer's own songs
// ============================================================
//
// TRANSLATOR NOTE. The Field Book reads a song the singer split into its
// stems (song-reading.messages.ts), and these three drills ask about what it
// found. A chord plants the song's key, a few seconds of the song play, and
// the singer names what was heard: the degree of the key the voice lands on,
// a short phrase of the voice given back in order, or the degree the chords'
// root moves to. After a wrong answer the song plays there again. The drills'
// names are in src/lib/ear/wild.messages.ts, and the lines Echo in the Wild
// shares with the bench's drills in phrase-answer.messages.ts.
//
// The last two sentences of each description say where a run counts. A drill
// of the Field Book has a rating of its own, on "the Field Book's own track".
// "The Column" is the column of mercury of the Mercury Index, the Ear Lab's
// one number over the other five stations; what is asked about a singer's own
// songs never moves it. "The reading" is what the app found in the song.
//
// `{key}` is the song's key, "C major". `{numeral}` is a chord by its Roman
// numeral, "I" or "vii°", the same in every language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // On each drill's "?" sheet, over its description: the faculty its bench
  // drill trains, by its own name (Function, Shape), and the song's key.
  measures: '{faculty} · {key}',

  // ── A degree inside a sentence of Home and Bassline ──
  // {degree} is a number with its syllable, "3 (Mi)", or a chord's numeral,
  // "ii". It stands in the verdict after a miss ("It was 3 (Mi). Listen
  // again.") and where the singer's own answer is told ("You named 5 (Sol)").
  // English writes it bare; a language whose nouns take an article there
  // writes it here. Alone, after "Yes.", it is always bare.
  inLine: '{degree}',

  // ── Home in the Wild: the degree the voice lands on ──
  homeDescription:
    "The song's own key, read from its vocal. A chord plants it, then the song plays up to a note the singer held: name the degree that note lands on, one to seven. A miss plays the end of the excerpt again. Rated on the Field Book's own track; the Column never moves for it.",
  // What it asks, said by Merc beside the pad that begins it, and while the
  // first question sounds.
  homePrompt: 'Which degree does the voice land on?',
  // The answer is due, said over the stage; also the pads' name to a screen
  // reader.
  homeAnswer: "Which degree of the song's key was that?",

  // ── Echo in the Wild: a phrase of the voice, given back in order ──
  // The ladder is the row of pads that carry the degrees; 1′ is its top pad,
  // the first degree again an octave up. "Done" in the note is the big
  // microphone's (phrase-answer.messages.ts).
  echoDescription:
    "A chord plants the song's key, then the singer's own phrase plays: three to six notes the reading found. Tap it back on the ladder in order; 1′ counts as 1, since the song's degrees are named within the octave. A miss plays the phrase again. Rated on the Field Book's own track; the Column never moves for it.",
  echoPrompt: 'A phrase the singer sang. Give it back in order.',
  // Under the pad that begins it, where the singer chose to answer by voice.
  // "The strip" is the row over the microphone that writes each note heard.
  echoSingNote:
    "Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. Sung runs rate on their own track.",

  // ── Bassline in the Wild: the degree the root moves to ──
  // The root is the note a chord is built on. The first chord's is told, and
  // the second's is the question.
  basslineDescription:
    "A chord plants the song's key, then two chords of the song play (the bass part when the song has a stem split). The first root is named; answer the degree the root moved to. A miss plays the pair again. Rated on the Field Book's own track; the Column never moves for it.",
  basslinePrompt: 'The root moves. To which degree?',
  basslineAnswer: 'The root moved from {numeral}. To which degree?',
} as const

export type WildDrillsMessages = typeof EN

export const IN_THE_WILD = /* @__PURE__ */ defineCopy(
  'i18n:ear-wild-drills',
  EN,
  {
    es: () => import('./wild-drills.messages.es'),
    de: () => import('./wild-drills.messages.de'),
    fr: () => import('./wild-drills.messages.fr'),
    it: () => import('./wild-drills.messages.it'),
    hr: () => import('./wild-drills.messages.hr'),
  },
)
