// ============================================================
// The way in to a party on a TV, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PartyWayMessages } from './party-way.messages'

export const MESSAGES = registerCatalog('i18n:party-way.fr', {
  label: 'Soirée sur la télé',
  short: 'Soirée',
  hint: 'Une file d’attente, des chansons de chaque téléphone',
} satisfies Translation<PartyWayMessages>)
