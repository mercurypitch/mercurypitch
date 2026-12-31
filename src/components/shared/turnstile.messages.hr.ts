// ============================================================
// The security check on a form, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { TurnstileMessages } from './turnstile.messages'

export const MESSAGES = registerCatalog('i18n:turnstile.hr', {
  unsupported:
    'Sigurnosna provjera ne radi u ovom pregledniku. Pokušaj u\u00a0drugom\u00a0pregledniku.',
  failed:
    'Sigurnosna provjera nije uspjela. Zatvori ovaj prozor i pokušaj\u00a0ponovo.',
  unavailable:
    'Sigurnosna provjera nije se učitala. Razlog može biti program koji blokira oglase ili mreža s\u00a0mnogo ograničenja. Dok je provjera blokirana, prijava na račun možda neće\u00a0uspjeti.',
} satisfies Translation<TurnstileMessages>)
