// ============================================================
// The Ear Lab's instruments, the messages: the Desk's name, how each
// drill is answered, and what stands after a rating
// ============================================================
//
// TRANSLATOR NOTE. The bench holds one instrument per drill. Their names
// are the drills' own (src/lib/ear/drills.messages.ts), but for the Desk:
// a mixing desk, the table of sliders a sound engineer works at, where
// three small drills use one of the singer's own songs. Its name is
// coined as the drills' are, and translated as they are: the glossary has
// each language's word for it.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The Desk ──
  // A drill's coined name, translated: the glossary has each language's
  // word for it. A screen reader says it last in the list of the Color
  // station's drills: "Color: Stack, Cadence, Bassline, The desk."
  desk: 'The desk',
  // The same name, as the row that opens it writes it, with a capital on
  // each word. A language that would not write it so gives the two the
  // same words.
  deskOnRow: 'The Desk',

  // ── After a rating ──
  // Small print beside a number, on a station's sheet and in Today:
  // "1310 · voice 1240". The first number is the rating for answers
  // tapped, and `{rating}` the one for answers sung.
  voice: '· voice {rating}',
  // After Pulse's and the Chart's rating, the finest note value the ear
  // now follows: "1420 · eighths". `{value}` is one of the four below it.
  cleared: '· {value}',
  clearedValue: select({
    quarters: 'quarters',
    eighths: 'eighths',
    triplets: 'triplets',
    sixteenths: 'sixteenths',
  }),

  // ── How each drill is answered ──
  // What is heard, then what is asked. A row of a station's sheet says it
  // for a drill with no shorter line of its own (merc/merc-lines.ts, TASK).
  // Every drill has one, so no screen draws these today.
  answerHairline: 'Two tones: which was higher',
  // Beating is the slow wobble of two tones almost in tune.
  answerBeatHunt: 'Two pairs of tones: which pair was beating',
  answerHome: 'A cadence, one note: name the degree, tap or sing',
  // The twelve are the notes of an octave. A planted key is one held under
  // the question.
  answerGravity: 'One note of the twelve over a planted key: name it',
  answerThePull: 'Two degrees: which one leans harder',
  // Numerals are the chords' Roman figures: I, IV, V, I.
  answerCadence: 'A progression on the guitar: name it in numerals',
  answerBassline: 'Four bass roots under a held tonic: tap them back',
  // The lattice is the even grid the clicks fall on.
  answerTheGrid: 'Six clicks: which one left the lattice',
  answerDrift: 'A click train: did the tempo hold, gain or lose',
  answerLeap: 'Two notes: name the interval',
  // Roved: the chord's root moves from one question to the next.
  answerStack: 'One chord, roved root: name its quality',
  // The Desk's three drills: find the band that was raised, pick the
  // heavier of two mixes, name what is wrong with one.
  answerDesk: 'A boosted band, the heavier render, a named fault',
  answerContour: 'Two quick tones: up, down or level',
  answerEcho: 'A phrase in a planted key: tap it back in order',
  answerSpan: 'The phrase grows a note at a time: how many hold?',
  answerPulse: 'A bar of onsets: your first tap starts yours',
  answerTheChart: 'A written bar over the click: tap it at sight',
  answerSubdivide: 'Two bars on the kit: name the meter',
} as const

export type EarInstrumentsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font. All four stand
 * on a row of a station's sheet, where a drill's name and its number share
 * 220 px of Inter 600 at 16 px (8.04 px a character).
 *
 *   deskOnRow     beside "Unmeasured", 79.4 px in its own smaller font:
 *                 140.6 px
 *   voice         after a name of 9 characters and the widest two ratings,
 *                 "2000" twice: 60.3 px, of which the English draws 55.0.
 *                 Its own length, and one more for German, whose names of
 *                 the drills one can sing are short: "Zuhause" (67.3 px) and
 *                 "1840 · Stimme 1840" (152.2) are 219.5 of the 220. With
 *                 "2000" twice they are 226.3, and 6 of the 12 px between
 *                 the two are left
 *   cleared, clearedValue
 *                 after a name of 10 characters and "2000 · ": 84.8 px
 */
const BUDGETS = {
  deskOnRow: 17,
  voice: 17,
  cleared: 9,
  clearedValue: 12,
} as const

export const EAR_INSTRUMENTS = /* @__PURE__ */ defineCopy(
  'i18n:ear-instruments',
  EN,
  {
    es: () => import('./instruments.messages.es'),
    de: () => import('./instruments.messages.de'),
    fr: () => import('./instruments.messages.fr'),
    it: () => import('./instruments.messages.it'),
    hr: () => import('./instruments.messages.hr'),
  },
  { budgets: BUDGETS },
)
