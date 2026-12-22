// ============================================================
// The Field Book's names, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Each drill keeps its bench name, and the station's says where: `en
// canciones`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarWildMessages } from './wild.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild.es', {
  // ── The three drills ──
  homeInTheWild: 'Casa en canciones',
  echoInTheWild: 'Eco en canciones',
  basslineInTheWild: 'Línea de bajo en canciones',

  // ── The key a song was read in ──
  key: select({
    major: '{note} mayor',
    minor: '{note} menor',
  }),

  // ── A move of the root ──
  rootMove: 'de {from} a {to}',
} satisfies Translation<EarWildMessages>)
