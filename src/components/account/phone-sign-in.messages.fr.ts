// ============================================================
// Signing in with a phone, in French (fr-FR): a code on this screen
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The phone's button says `Autoriser` (device-link.messages.fr.ts), so the
// lines here speak of `autoriser` as well. The picture is `cette image`: the
// code is the one that is typed. `expire` with nothing before it tells a
// singer to breathe out, so the code is named each time.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PhoneSignInMessages } from './phone-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:phone-sign-in.fr', {
  starting: 'Chargement du code…',
  unreachable:
    'MercuryPitch ne répond pas. Vérifie la connexion internet de cet appareil et réessaie.',
  tryAgain: 'Réessayer',
  expired: 'Ce code a expiré.',
  newCode: 'Afficher un nouveau code',
  scan: 'Avec ton téléphone, scanne cette image, ou ouvre {address} et saisis le code.',
  qrName: 'À scanner pour se connecter sur cet appareil',
  expires: 'Ce code expire dans {time}',
  waiting: 'En attente de ton autorisation sur le téléphone…',
  note: 'Ton téléphone te demandera d’autoriser la connexion. Lire ce code ne suffit pas pour se connecter ici.',
} satisfies Translation<PhoneSignInMessages>)
