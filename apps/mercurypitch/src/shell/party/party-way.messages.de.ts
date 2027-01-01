// ============================================================
// The way in to a party on a TV, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PartyWayMessages } from './party-way.messages'

export const MESSAGES = registerCatalog(
  'i18n:party-way.de',
  {
    label: 'Party am Fernseher',
    short: 'Party',
    hint: 'Eine Warteschlange, Songs von jedem Handy',
  } satisfies Translation<PartyWayMessages>,
  { sameAsEnglish: ['short'] },
)
