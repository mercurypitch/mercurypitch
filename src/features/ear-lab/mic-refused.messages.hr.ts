// ============================================================
// A refused microphone in the Ear Lab, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarMicRefusedMessages } from './mic-refused.messages'

export const MESSAGES = registerCatalog('i18n:ear-mic-refused.hr', {
  refused:
    'Mikrofon je isključen za Mercury Pitch, pa se ništa nije pokrenulo. Uključi ga u postavkama i kreni ispočetka ili odgovaraj na\u00a0tipkama.',
} satisfies Translation<EarMicRefusedMessages>)
