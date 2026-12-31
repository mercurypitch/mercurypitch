// ============================================================
// The drum kit's three lanes, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitLanesMessages } from './lit-lanes.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-lanes.hr', {
  // ── Drawn ──
  lane: select({ hat: 'Hi-hat', snare: 'Snare', kick: 'Kick' }),
  barsOfGroups: 'dva takta po {groups}',
  barsOfBeats: plural({
    one: 'dva takta po {n}\u00a0dobu',
    few: 'dva takta po {n}\u00a0dobe',
    other: 'dva takta po {n}\u00a0doba',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Bubnjevi na tri trake: hi-hat, doboš i bas-bubanj',
  playing: 'Bubnjevi na tri trake: čuješ dva takta',
  told: 'Bubnjevi na tri trake: {metre}, {bars}',
} satisfies Translation<LitLanesMessages>)
