// ============================================================
// The two stores' chips, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The App
// Store's badge is in the words of Apple's own Croatian badge. Google's says `vi`
// to its reader, and this app never does, so here the same verb says `ti`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StoreChipsMessages } from './store-chips.messages'

export const MESSAGES = registerCatalog('i18n:store-chips.hr', {
  name: 'Aplikacije MercuryPitch za telefon',
  soon: 'Uskoro',
  soonName:
    'Uskoro: {store}. Poveznica otvara video o aplikaciji na platformi YouTube, u novoj kartici preglednika.',
  badge: select({
    'app-store': 'Preuzmi u App Storeu',
    'google-play': 'Preuzmi na Google Playu',
  }),
} satisfies Translation<StoreChipsMessages>)
