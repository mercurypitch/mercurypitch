// ============================================================
// The Ear Lab's catalogue, the messages: its faculties, its drills
// and the units a reading is written in
// ============================================================
//
// TRANSLATOR NOTE. The Ear Lab trains the ear with short drills, each a
// question asked in sound. Every drill here belongs to one of five
// faculties, the parts of hearing it measures, and the lab's bench shows
// each faculty as a station, a card of its own. (The sixth card, Wild, is in
// stations.messages.ts.) Some drills give a reading in a unit: the smallest
// difference the ear still hears, or the longest phrase it holds. The rest
// give a rating, a number that rises with right answers.
//
// The faculties are translated, and so are the drills' names. Each is a
// coined name that says what its drill asks, and the glossary has each
// language's word for it. Echo and Leap are also the names of exercises on
// the Sing screen, and Home is close to Home note there: these are the Ear
// Lab's own drills, and the glossary says whether a language gives both the
// same word.
//
// The names stand alone on a card, a row, a button and a room's title, and
// other messages take one as a value (`{drill}`, `{lead}`).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The faculties ──
  // How small a difference in pitch the ear still hears.
  facultyResolution: 'Resolution',
  // Where a note sits in its key, and where it wants to go.
  facultyFunction: 'Function',
  // The distance and the direction between notes.
  facultyShape: 'Shape',
  // What chords sound like, and what a mix does: the color of a sound.
  facultyColor: 'Color',
  // Where a beat lands, and how steadily: musical time.
  facultyTime: 'Time',

  // ── The drills ──
  // A drill's coined name, translated: the glossary has each language's
  // word for it. Beside each, what it asks.
  // Two tones a hair apart: which was higher?
  hairline: 'Hairline',
  // Two pairs of tones: which pair was beating (the slow wobble of two
  // tones almost in tune)?
  beatHunt: 'Beat Hunt',
  // Six clicks in even time: which one was off?
  theGrid: 'The Grid',
  // A train of clicks: did the tempo hold, gain or lose?
  drift: 'Drift',
  // One band of a mix is boosted: which one? The Desk's first drill.
  color: 'Color',
  // A phrase that grows a note at a time: how many notes hold?
  span: 'Span',
  // A cadence, then one note: which degree of the key is it? Home is the
  // key's home note.
  home: 'Home',
  // One of the twelve notes over a key: which is it?
  gravity: 'Gravity',
  // Two degrees of the key: which one leans harder, wanting to move?
  thePull: 'The Pull',
  // A short phrase: tap it back in order.
  echo: 'Echo',
  // Two quick tones: up, down or level?
  contour: 'Contour',
  // Two notes: what is the interval between them?
  leap: 'Leap',
  // One chord: what is its quality (major, minor and so on)?
  stack: 'Stack',
  // A chord progression: which one is it?
  cadence: 'Cadence',
  // Four bass notes: tap them back.
  bassline: 'Bassline',
  // A bar of rhythm: tap it back.
  pulse: 'Pulse',
  // A written bar over a click: tap it at sight. A chart is a page of
  // written music.
  theChart: 'The Chart',
  // Two bars on a drum kit: what is the meter?
  subdivide: 'Subdivide',

  // ── A reading's unit, short ──
  // After the number, with a space between, on a station's card, a row of
  // its sheet and the Ear Report: "9.4 ¢", "34 ms", "2.4 %", "3.3 dB". Keep
  // a sign your language writes the same way.
  shortCents: '¢',
  shortMilliseconds: 'ms',
  shortTempo: '%',
  shortDecibels: 'dB',
  // The notes a phrase held: "5 notes", always two or more.
  shortNotes: 'notes',

  // ── The same units in full ──
  // On the plate that ends a run of Hairline, Beat Hunt, Span, Drift or the
  // Desk's Color: under the number, "cents · lower is finer"
  // (stations.messages.ts), and after it in Merc's line, "9.4 cents. A first
  // reading." No screen draws the milliseconds in full today.
  unitCents: 'cents',
  // Cents out of tune.
  unitCentsDetune: 'cents detune',
  unitMilliseconds: 'milliseconds',
  // Percent of the tempo.
  unitTempo: '% tempo',
  // How far one band is raised.
  unitBoost: 'dB boost',
  unitNotesHeld: 'notes held',
} as const

export type EarDrillsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   faculty names a station card's title, beside its icon: 98 px of Inter
 *                 600 at 15 px (7.53 px a character)
 *   hairline, leap, stack, theGrid
 *                 each leads its station, whose card says how many drills
 *                 stand behind it under the title, "Leap + 3": 98 px of
 *                 Inter 500 at 13 px (6.48), 15 drawn, 4 of them " + 3"
 *   home, gravity, echo
 *                 a row of the station's sheet, where a drill's name and its
 *                 number share 220 px: 77.7 px of Inter 600 at 16 px (8.04)
 *                 beside the widest pair of ratings, "2000 · voice 2000".
 *                 Home leads its station too, and the row is the tighter.
 *                 Croatian's "Gravitacija", of 11, is 82.5 px of the 87.4
 *                 beside its shorter "2000 · glas 2000"
 *   pulse, theChart
 *                 the same row beside "2000 · sixteenths": 84.4 px. French's
 *                 "Déchiffrage", of 11, is 91.0 px of the 103.2 beside its
 *                 shorter "2000 · doubles", and Italian's "A prima vista", of
 *                 13, is 101.2 px of the 107.2 beside "2000 · 16esimi"
 *   the other drills
 *                 a row of Today, before the task beside the name wraps:
 *                 111.8 px of Inter 600 at 15 px (7.53)
 *   shortNotes    after the number on Span's row, "12 notes": 86.6 px of
 *                 Inter 600 at 16 px beside a name as long as it may be
 *
 * The other units are signs a language keeps, so they have no budget.
 */
const BUDGETS = {
  facultyResolution: 13,
  facultyFunction: 13,
  facultyShape: 13,
  facultyColor: 13,
  facultyTime: 13,
  hairline: 11,
  beatHunt: 14,
  theGrid: 11,
  drift: 14,
  color: 14,
  span: 14,
  home: 9,
  gravity: 11,
  thePull: 14,
  echo: 9,
  contour: 14,
  leap: 11,
  stack: 11,
  cadence: 14,
  bassline: 14,
  pulse: 10,
  theChart: 13,
  subdivide: 14,
  shortNotes: 10,
} as const

export const EAR_DRILLS = /* @__PURE__ */ defineCopy(
  'i18n:ear-drills',
  EN,
  {
    es: () => import('./drills.messages.es'),
    de: () => import('./drills.messages.de'),
    fr: () => import('./drills.messages.fr'),
    it: () => import('./drills.messages.it'),
    hr: () => import('./drills.messages.hr'),
  },
  { budgets: BUDGETS },
)
