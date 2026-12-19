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
  // The share lit, then each chip (room-kit glide.messages.ts `chipSaid`),
  // then Merc's line.
  litSaid: '{pct}% of the waves lit.',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Slow waves with plenty of room around the dots. The next note plays in every breath.',
  levelSinger:
    'Steady waves, closer to the dots. The next note still plays in every breath.',
  levelProfessional:
    'Quick waves, close to the dots, and no notes in the breaths. Each wave must reach its top in tune.',
} as const

export type LipRollMessages = typeof EN

export const LIP_ROLL = /* @__PURE__ */ defineCopy('i18n:lip-roll', EN)
