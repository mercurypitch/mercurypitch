// ============================================================
// The strip over Home, in German (de-DE): a way back into the account
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ReturningSignInMessages } from './returning-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:returning-sign-in.de', {
  title: 'Schön, dass du wieder da\u00a0bist',
  line: 'Dein Fortschritt und dein Guthaben sind in deinem Konto gespeichert.',
  passkey: 'Mit Passkey anmelden',
  busy: 'Einen Moment\u00a0…',
  other: 'Anderer Weg',
} satisfies Translation<ReturningSignInMessages>)
