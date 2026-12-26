// ============================================================
// The security check under a form, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { TurnstileMessages } from './turnstile.messages'

export const MESSAGES = registerCatalog('i18n:turnstile.fr', {
  unsupported:
    'Ce navigateur ne peut pas lancer la vérification de sécurité. Essaie avec un autre.',
  failed:
    'La vérification de sécurité n’a pas abouti. Ferme cette fenêtre et réessaie.',
  unavailable:
    'La vérification de sécurité n’a pas pu être chargée. Un bloqueur de publicités ou un réseau très filtré peut en être la cause. Tant qu’elle est bloquée, la connexion à ton compte peut ne pas aboutir.',
} satisfies Translation<TurnstileMessages>)
