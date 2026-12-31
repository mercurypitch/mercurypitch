// ============================================================
// The Ear Path, the messages: its eleven milestones, what lights each,
// and how far along it the singer is
// ============================================================
//
// TRANSLATOR NOTE. The Ear Path is a row of eleven small lamps, the orbs,
// on the Ear Lab's bench and on the day's close. Each orb is a milestone,
// and lights once the singer reaches it. Nothing is locked: a dark orb only
// says what would light it.
//
//   a reading       the number a drill's run ends on: the smallest
//                   difference the ear still hears, or a rating
//   a seal          the reading a calibration ends on, the lab's long
//                   careful run. It carries a faculty when the calibration
//                   has a number for it
//   the Column      the glass the seals are marked on, drawn as the column
//                   of a thermometer
//   a take          one go at a rhythm, tapped
//   the Field Book  a page for each song the singer sings, where the same
//                   drills ask about that song
//   regulation      the day's three short runs, as a clock is regulated a
//                   little each day; a finished sprint is all three done
//
// A milestone's name stands alone, and also ends two sentences: "First orb
// lit: First seal." on the day's close, and "Next on the path: First seal."
// below. The faculties and the drills are named inside these lines as the
// glossary names them (drills.messages.ts).

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The card, on the bench and on the day's close ──
  title: 'The Ear Path',
  // Beside the title: how many orbs are lit, `{lit}` of the path's `{n}`.
  count: plural({ other: '{lit} of {n} lit' }),
  // Under the orbs on the day's close: the first one still dark, by its
  // name.
  next: 'Next on the path: {orb}.',
  // The same place, with none left dark.
  allLit: 'Every orb on the path is lit.',

  // ── The milestones: a name, and what lights the orb ──
  // What lights each one is its `...Note`, a sentence of its own. The bench
  // says the first dark orb's after its name: "Next milestone: First seal. A
  // Calibration run marks the Column."
  firstReading: 'First reading',
  firstReadingNote: 'Any instrument, any run.',
  firstSeal: 'First seal',
  firstSealNote: 'A Calibration run marks the Column.',
  // One for each faculty: a seal that carries it.
  sealed: select({
    resolution: 'Resolution sealed',
    function: 'Function sealed',
    shape: 'Shape sealed',
    colour: 'Color sealed',
    time: 'Time sealed',
  }),
  sealedNote: select({
    resolution: 'A seal carrying a Resolution reading.',
    function: 'A seal carrying a Function reading.',
    shape: 'A seal carrying a Shape reading.',
    colour: 'A seal carrying a Color reading.',
    time: 'A seal carrying a Time reading.',
  }),
  // Any run of a drill that keeps time.
  firstRhythm: 'First rhythm take',
  firstRhythmNote: 'Pulse, The Chart, Subdivide, Drift or the Grid.',
  firstWild: 'First page of the Field Book',
  // In a build with no way to a song of one's own, whose Field Book reads
  // the example songs. The line every other build shows is in
  // ear-lab.cloud.messages.ts.
  firstWildNote: 'A drill on one of the example songs.',
  // Color, Weight and Critique are the three drills at the Desk, a mixing
  // desk.
  firstDesk: 'First desk reading',
  firstDeskNote: 'Color, Weight or Critique at the desk.',
  regulation: 'Thirty days of regulation',
  regulationNote: 'A finished sprint on thirty days.',
} as const

export type EarPathMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   title, count  one row at the card's head, 324 px with 8 between the two:
 *                 170.8 px of Inter 600 at 17 px (8.54 px a character) for
 *                 the title and 145.2 px of Inter 500 at 13 px (6.48) for the
 *                 count, 22 drawn. `{lit}` and `{n}` draw 2 characters each,
 *                 so the count gets 4 back
 */
const BUDGETS = {
  title: 20,
  count: 26,
} as const

export const EAR_PATH = /* @__PURE__ */ defineCopy(
  'i18n:ear-path',
  EN,
  {
    es: () => import('./path.messages.es'),
    de: () => import('./path.messages.de'),
    fr: () => import('./path.messages.fr'),
    it: () => import('./path.messages.it'),
    hr: () => import('./path.messages.hr'),
  },
  { budgets: BUDGETS },
)
