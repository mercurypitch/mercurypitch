// ============================================================
// The Ear Lab's songs, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarWildMessages } from './wild.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild.hr', {
  // ── The three drills ──
  homeInTheWild: 'Dom u pjesmama',
  echoInTheWild: 'Jeka u pjesmama',
  basslineInTheWild: 'Linija basa u pjesmama',

  // ── The key a song was read in ──
  key: select({
    major: '{note}-\u2060dur',
    minor: '{note}-\u2060mol',
  }),

  // ── A move of the root ──
  rootMove: 'od {from} do {to}',
} satisfies Translation<EarWildMessages>)
