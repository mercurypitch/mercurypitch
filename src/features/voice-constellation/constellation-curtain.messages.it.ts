// ============================================================
// The constellation's curtain, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConstellationCurtainMessages } from './constellation-curtain.messages'

export const MESSAGES = registerCatalog('i18n:constellation-curtain.it', {
  opening: 'Apertura della tua costellazione di\u00a0voci',
  restoring: 'Caricamento della tua cronologia di Voice\u00a0Mirror…',
  cancel: 'Annulla l’apertura della costellazione delle voci',
  failed: 'La costellazione non\u00a0si\u00a0è\u00a0aperta',
  tryAgain: 'Chiudi e\u00a0riprova.',
  close: 'Chiudi la costellazione delle voci',
} satisfies Translation<ConstellationCurtainMessages>)
