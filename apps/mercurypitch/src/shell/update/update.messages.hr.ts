// ============================================================
// A version too old to go on, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// servers are named with the app's noun, since its own name takes no ending.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { UpdateMessages } from './update.messages'

export const MESSAGES = registerCatalog('i18n:update-screen.hr', {
  title: 'Ažuriraj Mercury Pitch',
  text: select({
    phone:
      'Verzija {version} više ne radi s poslužiteljima aplikacije Mercury\u00a0Pitch. Tvoje snimke i pjesme ostaju na ovom\u00a0telefonu.',
    iPad: 'Verzija {version} više ne radi s poslužiteljima aplikacije Mercury\u00a0Pitch. Tvoje snimke i pjesme ostaju na ovom\u00a0iPadu.',
    tablet:
      'Verzija {version} više ne radi s poslužiteljima aplikacije Mercury\u00a0Pitch. Tvoje snimke i pjesme ostaju na ovom\u00a0tabletu.',
  }),
  open: select({
    appStore: 'Otvori App Store',
    googlePlay: 'Otvori Google Play',
  }),
  updateInStore: 'Otvori App Store i ondje ažuriraj Mercury\u00a0Pitch.',
} satisfies Translation<UpdateMessages>)
