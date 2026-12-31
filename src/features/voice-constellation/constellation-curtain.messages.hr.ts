// ============================================================
// The constellation's curtain, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConstellationCurtainMessages } from './constellation-curtain.messages'

export const MESSAGES = registerCatalog('i18n:constellation-curtain.hr', {
  // It loads.
  opening: 'Otvaranje tvog zviježđa\u00a0glasova',
  restoring: 'Učitavanje tvoje povijesti sa stranice Voice\u00a0Mirror…',
  cancel: 'Odustani od otvaranja zviježđa glasova',
  // It could not load.
  failed: 'Zviježđe se nije\u00a0otvorilo',
  tryAgain: 'Zatvori ovaj prikaz i\u00a0pokušaj\u00a0ponovo.',
  close: 'Zatvori zviježđe glasova',
} satisfies Translation<ConstellationCurtainMessages>)
