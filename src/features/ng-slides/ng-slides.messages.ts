// ============================================================
// Ng slides, the messages: the room, its result and its level
// ============================================================
//
// TRANSLATOR NOTE. Ng slides is a room where the singer hums "ng" (the
// sound at the end of "sing") and slides up to a top note and back down,
// five times, over the arches of a glass bridge, after a line along each
// arch. Wherever the voice follows the line, the glass lights; the result
// is the share of the bridge lit. Lip roll is the same room under another
// world (its own messages, the same keys). Merc's lines are in
// merc-lines.messages.ts, the demo's tooltips in demo/demo-cues.messages.ts.
//
//   a slide      one glide up to a top note and back down, over an arch
//   the line     the line along each arch the voice follows
//   the top      a slide's highest note
//   a jump       the voice stepping across notes instead of sliding
//   a breath     the pause between two slides
//   the mic      the round button that starts and ends a run
//
// `{note}` is a note's name ("E3", "C#4"), never translated. `{pct}` is a
// whole number from 0 to 100. A run has `{n}` slides.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // At rest: what a tap starts.
  start: 'Start: hum the slides over the bridge',

  // ── During a run ──
  // The chip under the bar: the slide being sung, `{index}` from 1.
  chip: plural({ other: 'Slide {index} of {n}' }),

  // ── The result ──
  // Under the share lit, the big number ("84%").
  lit: 'of the bridge lit',
  // The chips under it, each a label of its own. The jumps, always: none,
  // or how many, near the note the voice jumped at.
  noJumps: 'No jumps',
  jumps: plural({ one: '{n} jump', other: '{n} jumps' }),
  jumpsNear: plural({
    one: '{n} jump near {note}',
    other: '{n} jumps near {note}',
  }),
  // At Professional: the tops reached in tune, `{tops}` of the run's slides.
  topsOf: plural({ other: 'Tops {tops} of {n}' }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  // The share lit, a sentence of its own: the room joins it, each chip and
  // Merc's line as sentences, with ". " between them.
  litSaid: '{pct}% of the bridge lit',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Slow slides with plenty of room around the line. The next note plays in every breath.',
  levelSinger:
    'Steady slides, closer to the line. The next note still plays in every breath.',
  levelProfessional:
    'Quick slides, close to the line, and no notes in the breaths. Each top must land in tune.',
} as const

export type NgSlidesMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font. The slots are
 * the glide rooms' page (GlideRoomScreen.tsx), the same in both rooms.
 *
 *   chip          the chip under the bar during a run: 224.5 px of Inter
 *                 600 at 14 px (7.03 px a character), as the room kit's
 *                 stopOf
 *   lit           under the share lit: 260.4 px of Inter 600 at 18 px (9.04)
 *   the chips under it
 *                 one pill to a row at most: the room's 262 px head, less
 *                 the pill's 10 px padding and 1 px border on each side,
 *                 leaves 240 px of Inter 600 at 14 px (7.03)
 *
 * The chip and the pills hold 31 and 34 characters as drawn. Each budget
 * gets back what its placeholders count over what they draw: a run has
 * five slides, so the chip's and topsOf's `{index}`, `{tops}` and `{n}`
 * draw one digit; the jumps' `{n}` two at most; and `{note}` three
 * ("C#4").
 */
const BUDGETS = {
  chip: 39,
  lit: 28,
  noJumps: 34,
  jumps: 35,
  jumpsNear: 38,
  topsOf: 41,
} as const

export const NG_SLIDES = /* @__PURE__ */ defineCopy(
  'i18n:ng-slides',
  EN,
  {
    es: () => import('./ng-slides.messages.es'),
    de: () => import('./ng-slides.messages.de'),
    fr: () => import('./ng-slides.messages.fr'),
    it: () => import('./ng-slides.messages.it'),
    hr: () => import('./ng-slides.messages.hr'),
  },
  { budgets: BUDGETS },
)
