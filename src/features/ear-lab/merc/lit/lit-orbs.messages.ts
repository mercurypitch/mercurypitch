// ============================================================
// The lit orbs' words: Cadence's instrument in Merc's room, and Bassline's in
// the Wild
// ============================================================
//
// TRANSLATOR NOTE. A chord progression sounds, and the singer says which one
// it was; in the Wild, two chords of a song of the singer's own do, and the
// singer says where the root moved. In Merc's room the instrument of both is a
// row of orbs of light, one for each chord. They strum in turn, all alike,
// while the chords sound. Once the answer is told each rises to the height of
// its root, the note its chord is built on, and takes its Roman numeral.
//
// `{n}` is the chords, from 2 to 4, and `{chord}` the place of the one that
// sounds, from 1. `{progression}` is what they were, in numerals: "I-V-vi-IV",
// or "I to V" in the Wild (src/lib/ear/wild.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The instrument's name, to a screen reader ──
  // Before the chords, and while the answer is due:
  atRest: plural({ other: '{n} chord orbs at rest' }),
  // As each sounds:
  sounding: plural({ other: '{n} chord orbs, chord {chord} sounding' }),
  // Once the answer is told:
  told: plural({
    other: '{n} chord orbs lifted to their roots: {progression}',
  }),
} as const

export type LitOrbsMessages = typeof EN

export const LIT_ORBS = /* @__PURE__ */ defineCopy('i18n:ear-lit-orbs', EN, {
  es: () => import('./lit-orbs.messages.es'),
  de: () => import('./lit-orbs.messages.de'),
  fr: () => import('./lit-orbs.messages.fr'),
  it: () => import('./lit-orbs.messages.it'),
  hr: () => import('./lit-orbs.messages.hr'),
})
