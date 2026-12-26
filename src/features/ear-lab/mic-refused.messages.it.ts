// ============================================================
// What a drill of the Ear Lab says of a refused microphone, in Italian
// (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarMicRefusedMessages } from './mic-refused.messages'

export const MESSAGES = registerCatalog('i18n:ear-mic-refused.it', {
  refused:
    'Il microfono è disattivato per Mercury Pitch, quindi non è partito niente. Attivalo nelle impostazioni e ricomincia, oppure rispondi con i\u00a0tasti.',
} satisfies Translation<EarMicRefusedMessages>)
