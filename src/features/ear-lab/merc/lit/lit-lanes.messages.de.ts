// ============================================================
// The drum lanes' words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitLanesMessages } from './lit-lanes.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-lanes.de', {
  // ── Drawn ──
  lane: select({ hat: 'Hi-Hat', snare: 'Snare', kick: 'Kick' }),
  barsOfGroups: 'zwei Takte zu {groups}',
  barsOfBeats: plural({
    one: 'zwei Takte zu {n} Zählzeit',
    other: 'zwei Takte zu {n} Zählzeiten',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Das Schlagzeug auf drei Spuren: Hi-Hat, Snare und Kick',
  playing: 'Das Schlagzeug spielt auf drei Spuren',
  told: 'Das Schlagzeug auf drei Spuren: {metre}, {bars}',
} satisfies Translation<LitLanesMessages>)
