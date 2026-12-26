// ============================================================
// The Field Book's names, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The three are the bench's drills, `nelle canzoni`. A tonic is a letter: `C
// maggiore`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarWildMessages } from './wild.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild.it', {
  // ── The three drills ──
  homeInTheWild: 'Casa nelle canzoni',
  echoInTheWild: 'Eco nelle canzoni',
  basslineInTheWild: 'Basso nelle canzoni',

  // ── The key a song was read in ──
  key: select({
    major: '{note}\u00a0maggiore',
    minor: '{note}\u00a0minore',
  }),

  // ── A move of the root ──
  rootMove: 'da {from} a {to}',
} satisfies Translation<EarWildMessages>)
