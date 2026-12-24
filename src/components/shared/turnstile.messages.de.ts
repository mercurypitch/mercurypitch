// ============================================================
// The security check, in German (de-DE): when it cannot run
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { TurnstileMessages } from './turnstile.messages'

export const MESSAGES = registerCatalog('i18n:turnstile.de', {
  unsupported:
    'Dieser Browser kann die Sicherheitsprüfung nicht ausführen. Versuch es mit einem anderen.',
  failed:
    'Die Sicherheitsprüfung hat nicht geklappt. Schließ das hier und versuch es noch mal.',
  unavailable:
    'Die Sicherheitsprüfung konnte nicht geladen werden. Das kann an einem Werbeblocker oder an einem streng gefilterten Netz liegen. Solange sie blockiert ist, klappt das Anmelden vielleicht nicht.',
} satisfies Translation<TurnstileMessages>)
