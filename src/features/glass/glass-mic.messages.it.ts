// ============================================================
// Break glass, the lines about the microphone, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// rest of this screen is src/lib/mic-panel.messages.it.ts.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassMicMessages } from './glass-mic.messages'

export const MESSAGES = registerCatalog('i18n:glass-mic.it', {
  here: 'La tua voce viene analizzata proprio\u00a0qui, nel tuo browser.',
  quietWays:
    'Chiudi le altre app che forse usano il microfono, controlla nel browser che l’accesso al microfono sia consentito, poi ripeti il test.',
} satisfies Translation<GlassMicMessages>)
