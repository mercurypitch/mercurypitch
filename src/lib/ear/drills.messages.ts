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
  // No screen draws these today.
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

export const EAR_DRILLS = /* @__PURE__ */ defineCopy('i18n:ear-drills', EN)
