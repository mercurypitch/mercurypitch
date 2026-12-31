// ============================================================
// The two stores' chips, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// two badges are in the words of the stores' own German badges.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StoreChipsMessages } from './store-chips.messages'

export const MESSAGES = registerCatalog('i18n:store-chips.de', {
  name: 'Apps von MercuryPitch fürs Handy',
  soon: 'Demnächst',
  soonName:
    'Demnächst: {store}. Öffnet ein Video der App auf YouTube, in einem neuen Tab.',
  badge: select({
    'app-store': 'Laden im App Store',
    'google-play': 'Jetzt bei Google Play',
  }),
} satisfies Translation<StoreChipsMessages>)
