// ============================================================
// The way in to a party on a TV, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PartyWayMessages } from './party-way.messages'

export const MESSAGES = registerCatalog('i18n:party-way.it', {
  label: 'Festa sulla TV',
  short: 'Festa',
  hint: 'Una coda, con le canzoni di ogni telefono',
} satisfies Translation<PartyWayMessages>)
