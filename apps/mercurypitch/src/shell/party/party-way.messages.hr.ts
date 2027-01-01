// ============================================================
// The way in to a party on a TV, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PartyWayMessages } from './party-way.messages'

export const MESSAGES = registerCatalog('i18n:party-way.hr', {
  label: 'Zabava na televizoru',
  short: 'Zabava',
  hint: 'Jedan red, pjesme sa\u00a0svakog telefona',
} satisfies Translation<PartyWayMessages>)
