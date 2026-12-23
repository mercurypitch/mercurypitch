// ============================================================
// The drum lanes' words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitLanesMessages } from './lit-lanes.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-lanes.es', {
  // ── Drawn ──
  lane: select({ hat: 'plato', snare: 'caja', kick: 'bombo' }),
  barsOfGroups: 'dos compases de {groups}',
  barsOfBeats: plural({
    one: 'dos compases de {n} tiempo',
    many: 'dos compases de {n} de tiempos',
    other: 'dos compases de {n} tiempos',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'La batería en tres carriles: plato, caja y bombo',
  playing: 'La batería en tres carriles, sonando',
  told: 'La batería en tres carriles: {metre}, {bars}',
} satisfies Translation<LitLanesMessages>)
