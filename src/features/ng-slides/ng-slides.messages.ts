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
  // The share lit, then each chip (room-kit glide.messages.ts `chipSaid`),
  // then Merc's line.
  litSaid: '{pct}% of the bridge lit.',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Slow slides with plenty of room around the line. The next note plays in every breath.',
  levelSinger:
    'Steady slides, closer to the line. The next note still plays in every breath.',
  levelProfessional:
    'Quick slides, close to the line, and no notes in the breaths. Each top must land in tune.',
} as const

export type NgSlidesMessages = typeof EN

export const NG_SLIDES = /* @__PURE__ */ defineCopy('i18n:ng-slides', EN)
