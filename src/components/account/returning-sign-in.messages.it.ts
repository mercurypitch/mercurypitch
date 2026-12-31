// ============================================================
// The strip over Home, in Italian (it-IT): a way back into the account
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `È bello rivederti` greets everybody: `Bentornato` has a gender.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ReturningSignInMessages } from './returning-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:returning-sign-in.it', {
  title: 'È bello rivederti',
  line: 'I tuoi progressi e i tuoi crediti sono nel tuo\u00a0account.',
  passkey: 'Accedi con la passkey',
  busy: 'Un momento…',
  other: 'Altri modi',
} satisfies Translation<ReturningSignInMessages>)
