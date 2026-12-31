// ============================================================
// Break glass with your voice, the microphone, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassMicMessages } from './glass-mic.messages'

export const MESSAGES = registerCatalog('i18n:glass-mic.hr', {
  here: 'Tvoj glas se analizira upravo\u00a0ovdje, u\u00a0tvom\u00a0pregledniku.',
  quietWays:
    'Zatvori druge aplikacije koje možda koriste mikrofon, pogledaj je li pristup mikrofonu dopušten u\u00a0pregledniku pa ponovi\u00a0provjeru.',
} satisfies Translation<GlassMicMessages>)
