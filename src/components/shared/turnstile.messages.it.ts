// ============================================================
// The security check under a form, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { TurnstileMessages } from './turnstile.messages'

export const MESSAGES = registerCatalog('i18n:turnstile.it', {
  unsupported:
    'Questo browser non può eseguire il controllo di sicurezza. Prova con un altro\u00a0browser.',
  failed:
    'Il controllo di sicurezza non è riuscito. Chiudi questa finestra e\u00a0riprova.',
  unavailable:
    'Il controllo di sicurezza non si è caricato. Può dipendere da un programma che blocca la pubblicità o da una rete con molte restrizioni. Finché resta bloccato, l’accesso all’account può non\u00a0riuscire.',
} satisfies Translation<TurnstileMessages>)
