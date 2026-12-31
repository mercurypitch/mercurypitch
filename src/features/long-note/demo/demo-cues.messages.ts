// ============================================================
// The Long note demo's tooltips and its own words, the messages
// ============================================================
//
// TRANSLATOR NOTE. The demo plays two takes of Long note in Merc's voice,
// and these tooltips say what happens as it happens: the first take wavers
// off the line and stops filling the lantern, then ends on a breath; the
// second stays on the line, fills the lantern halfway in 12 seconds, then
// fills its top by how steady it is. Each tooltip stays up a few seconds:
// keep it about as long as the English.
//
//   the line     the note's line across the stage, with a band of light
//                around it
//   it, the top  the lantern, and its upper half
//
// `{note}` is always a note's name ("A3", "C#4"), never translated.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The tooltips, in the order they come ──
  // Before the first take, on the line: the note the singer picked,
  lineYours: 'This line is your note: {note}.',
  // or, before the singer has one, the note the demo sings.
  lineNote: 'This line is the note: {note}.',
  // The first take leaves the line.
  stops: 'Off the line, it stops filling.',
  // The first take ends, under the timer. One line: it must not wrap.
  breath: 'A breath ends the note.',
  // The second take is on the line.
  fills: 'Stay on the line and it keeps filling.',
  // The goal, as the take runs four times faster to it.
  twelve: '12 seconds on the line fill it halfway.',
  // Past the goal.
  steady: 'Then the top fills by how steady you sing.',
  // At the second take's result.
  score: 'Steadier holds score higher.',

  // ── The room's own words beside the demo kit's ──
  // The pill by the timer while the take runs four times faster. "x" as in
  // "times"; write it as your language writes a speed-up.
  fast: '4x',
  // What the pill means, in words.
  fastLabel: 'Four times faster',
  // A tip over the mic, once the room is the singer's.
  micHint: 'Tap the mic, then hold your note.',
} as const

export type LongNoteDemoMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   breath   one line under the timer: a tooltip is at most 240 px wide
 *            (DemoLayer.tsx), 214 px inside its padding and edge, of Inter
 *            600 at 14 px (7.03 px a character)
 *   fast     the pill beside the timer, which grows to the right: 67.3 px
 *            from its edge beside the widest time ("10.0 s") to the
 *            screen's 16 px margin, less its padding, of Inter 700 at
 *            15 px with 0.3 px between letters (7.90)
 */
const BUDGETS = {
  breath: 30,
  fast: 8,
} as const

export const LONG_NOTE_DEMO = /* @__PURE__ */ defineCopy(
  'i18n:long-note-demo',
  EN,
  {
    es: () => import('./demo-cues.messages.es'),
    de: () => import('./demo-cues.messages.de'),
    fr: () => import('./demo-cues.messages.fr'),
    it: () => import('./demo-cues.messages.it'),
    hr: () => import('./demo-cues.messages.hr'),
  },
  { budgets: BUDGETS },
)
