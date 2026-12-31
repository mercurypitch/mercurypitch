// ============================================================
// The strip over Home, in Croatian (hr-HR): a way back into the account
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Drago nam je što si opet tu` is said to anybody who comes back: `Dobro
// došao` is said to a man.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ReturningSignInMessages } from './returning-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:returning-sign-in.hr', {
  title: 'Drago nam je što si opet\u00a0tu',
  line: 'Tvoj napredak i krediti za pjesme čekaju na tvom\u00a0računu.',
  passkey: 'Koristi pristupni\u00a0ključ',
  busy: 'Samo trenutak…',
  other: 'Drugi način',
} satisfies Translation<ReturningSignInMessages>)
