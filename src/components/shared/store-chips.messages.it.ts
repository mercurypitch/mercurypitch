// ============================================================
// The two stores' chips, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// two badges are in the words of the stores' own Italian badges.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StoreChipsMessages } from './store-chips.messages'

export const MESSAGES = registerCatalog('i18n:store-chips.it', {
  name: 'Le app MercuryPitch per il telefono',
  soon: 'In arrivo',
  soonName:
    'In arrivo: {store}. Il link apre un video dell’app su YouTube, in una nuova scheda del browser.',
  badge: select({
    'app-store': 'Scarica su App Store',
    'google-play': 'Disponibile su Google Play',
  }),
} satisfies Translation<StoreChipsMessages>)
