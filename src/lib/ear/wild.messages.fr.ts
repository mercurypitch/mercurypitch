// ============================================================
// The Field Book's names, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Each drill keeps its bench name, and the station's says where: `en
// chansons`. Bassline's is `Basse` here, since all of `Ligne de basse en
// chansons` is wider than its tile on a phone of 375 px.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarWildMessages } from './wild.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild.fr', {
  // ── The three drills ──
  homeInTheWild: 'Maison en chansons',
  echoInTheWild: 'Écho en chansons',
  basslineInTheWild: 'Basse en chansons',

  // ── The key a song was read in ──
  key: select({
    major: '{note}\u00a0majeur',
    minor: '{note}\u00a0mineur',
  }),

  // ── A move of the root ──
  rootMove: 'de {from} à {to}',
} satisfies Translation<EarWildMessages>)
