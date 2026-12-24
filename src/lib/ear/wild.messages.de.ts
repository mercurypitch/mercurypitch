// ============================================================
// The Field Book's names, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Each drill keeps its bench name, and the station's says where: `in Songs`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarWildMessages } from './wild.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild.de', {
  // ── The three drills ──
  homeInTheWild: 'Zuhause in Songs',
  echoInTheWild: 'Echo in Songs',
  basslineInTheWild: 'Basslinie in Songs',

  // ── The key a song was read in ──
  key: select({
    major: '{note}-\u2060Dur',
    minor: '{note}-\u2060Moll',
  }),

  // ── A move of the root ──
  rootMove: 'von {from} zu {to}',
} satisfies Translation<EarWildMessages>)
