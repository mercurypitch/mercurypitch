// ============================================================
// The way in to a party on a TV, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PartyWayMessages } from './party-way.messages'

export const MESSAGES = registerCatalog('i18n:party-way.es', {
  label: 'Fiesta en el televisor',
  short: 'Fiesta',
  hint: 'Una cola con canciones de cada teléfono',
} satisfies Translation<PartyWayMessages>)
