// ============================================================
// The weekly Check-up by name, in Italian (it-IT)
// ============================================================
//
// `Prova voce, uno, due, tre` is what is said into a microphone before a
// concert. In Italian a `check-up` is a doctor's, and so are `controllo` and
// `visita` (docs/i18n/glossary-it.md, section 4.9).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CheckUpNameMessages } from './check-up-name.messages'

export const MESSAGES = registerCatalog('i18n:check-up-name.it', {
  weekly: 'Prova voce settimanale',
} satisfies Translation<CheckUpNameMessages>)
