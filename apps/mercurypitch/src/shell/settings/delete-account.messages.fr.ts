// ============================================================
// Deleting the account, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). What
// goes is `supprimé`, what stays `reste`: each line says which.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DeleteAccountMessages } from './delete-account.messages'

export const MESSAGES = registerCatalog('i18n:delete-account.fr', {
  lead: 'Supprimer le compte est irréversible. Voici ce qui se passe.',
  goesTitle: 'Ce qui est supprimé',
  goesAccount: 'Ton compte et tous les moyens de t’y connecter',
  goesGuest: select({
    phone: 'Le compte gardé en ligne pour ce téléphone',
    iPad: 'Le compte gardé en ligne pour cet iPad',
    tablet: 'Le compte gardé en ligne pour cette tablette',
  }),
  goesHistory: 'L’historique et les empreintes vocales de ce compte',
  goesBoards: 'Tes places dans les classements et tes crédits non utilisés',
  appleLabel:
    '«\u00a0Se connecter avec Apple\u00a0» ne fonctionne plus avec Mercury Pitch',
  appleSub: 'Mercury Pitch demande à Apple d’oublier ce lien.',
  staysTitle: select({
    phone: 'Ce qui reste sur ce téléphone',
    iPad: 'Ce qui reste sur cet iPad',
    tablet: 'Ce qui reste sur cette tablette',
  }),
  staysLabel: 'Tes enregistrements et tes séances',
  staysSub: select({
    phone: 'Ils restent, sous un nouvel identifiant pour ce téléphone.',
    iPad: 'Ils restent, sous un nouvel identifiant pour cet iPad.',
    tablet: 'Ils restent, sous un nouvel identifiant pour cette tablette.',
  }),
  elsewhere:
    'Tu n’as pas l’app sous la main\u00a0? Connecte-toi sur mercurypitch.com\u00a0: le même bouton se trouve dans les réglages.',
  button: 'Supprimer le compte',
  deleting: 'Suppression…',
  failed: 'Le compte n’a pas pu être supprimé',
  questionTitle: 'Supprimer le compte\u00a0?',
  questionText:
    'Cette action est irréversible. Ton compte et l’historique qu’il contient seront supprimés.',
  questionConfirm: 'Supprimer',
  deleted: select({
    phone: 'Ton compte est supprimé. Tes séances sur ce téléphone restent ici.',
    iPad: 'Ton compte est supprimé. Tes séances sur cet iPad restent ici.',
    tablet:
      'Ton compte est supprimé. Tes séances sur cette tablette restent ici.',
  }),
} satisfies Translation<DeleteAccountMessages>)
