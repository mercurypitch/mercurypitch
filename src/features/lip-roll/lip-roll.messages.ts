// ============================================================
// Lip roll, the messages: the room, its result and its level
// ============================================================
//
// TRANSLATOR NOTE. Lip roll is a room where the singer buzzes their lips
// ("brrr", a lip trill) and glides up three waves over a night bay and
// back down, after a dotted line along each wave's crest. Wherever the
// voice follows a wave, the wave lights; the result is the share of the
// waves lit. Ng slides is the same room under another world (its own
// messages, the same keys). Merc's lines are in merc-lines.messages.ts,
// the demo's tooltips in demo/demo-cues.messages.ts.
//
//   a wave       one glide up to a top note and back down
//   the dots     the dotted line along each wave's crest
//   the top      a wave's highest note
//   a break      the sound stopping partway through a wave
//   a jump       the voice flipping across notes instead of gliding
//   a breath     the pause between two waves
//   the mic      the round button that starts and ends a run
//
// `{note}` is a note's name ("G3", "C#4"), never translated. `{pct}` is a
// whole number from 0 to 100. A run has `{n}` waves.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // At rest: what a tap starts.
  start: 'Start: buzz your lips over the waves',

  // ── During a run ──
  // The chip under the bar: the wave being sung, `{index}` from 1.
  chip: plural({ other: 'Wave {index} of {n}' }),

  // ── The result ──
  // Under the share lit, the big number ("88%").
  lit: 'of the waves lit',
  // The chips under it, each a label of its own. The breaks, always: none,
  // or how many, near the note they happened near most.
  noBreaks: 'No breaks',
  breaks: plural({ one: '{n} break', other: '{n} breaks' }),
  breaksNear: plural({
    one: '{n} break near {note}',
    other: '{n} breaks near {note}',
  }),
  // The jumps, when there were any, near the note the voice jumped at.
  jumps: plural({ one: '{n} jump', other: '{n} jumps' }),
  jumpsNear: plural({
    one: '{n} jump near {note}',
    other: '{n} jumps near {note}',
  }),
  // At Professional: the tops reached in tune, `{tops}` of the run's waves.
  topsOf: plural({ other: 'Tops {tops} of {n}' }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  // The share lit, a sentence of its own: the room joins it, each chip and
  // Merc's line as sentences, with ". " between them.
  litSaid: '{pct}% of the waves lit',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Slow waves with plenty of room around the dots. The next note plays in every breath.',
  levelSinger:
    'Steady waves, closer to the dots. The next note still plays in every breath.',
  levelProfessional:
    'Quick waves, close to the dots, and no notes in the breaths. Each wave must reach its top in tune.',
} as const

export type LipRollMessages = typeof EN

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
 * three waves, so the chip's and topsOf's `{index}`, `{tops}` and `{n}`
 * draw one digit; the breaks' and the jumps' `{n}` two at most; and
 * `{note}` three ("C#4").
 */
const BUDGETS = {
  chip: 39,
  lit: 28,
  noBreaks: 34,
  breaks: 35,
  breaksNear: 38,
  jumps: 35,
  jumpsNear: 38,
  topsOf: 41,
} as const

export const LIP_ROLL = /* @__PURE__ */ defineCopy(
  'i18n:lip-roll',
  EN,
  {
    es: () => import('./lip-roll.messages.es'),
    de: () => import('./lip-roll.messages.de'),
    fr: () => import('./lip-roll.messages.fr'),
    it: () => import('./lip-roll.messages.it'),
    hr: () => import('./lip-roll.messages.hr'),
  },
  { budgets: BUDGETS },
)
