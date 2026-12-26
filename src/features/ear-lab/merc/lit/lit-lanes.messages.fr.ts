// ============================================================
// The drum lanes' words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The three drums keep their English names, which French beat makers say:
// `Charley` and `Caisse claire` are wider than a lane.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitLanesMessages } from './lit-lanes.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-lanes.fr', {
  // ── Drawn ──
  lane: select({ hat: 'Hi-hat', snare: 'Snare', kick: 'Kick' }),
  barsOfGroups: 'deux mesures en {groups}',
  barsOfBeats: plural({
    one: 'deux mesures à {n} temps',
    many: 'deux mesures à {n} de temps',
    other: 'deux mesures à {n} temps',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'La batterie sur trois lignes\u00a0: hi-hat, snare et kick',
  playing: 'La batterie sur trois lignes\u00a0: tu entends les deux mesures',
  told: 'La batterie sur trois lignes\u00a0: {metre}, {bars}',
} satisfies Translation<LitLanesMessages>)
