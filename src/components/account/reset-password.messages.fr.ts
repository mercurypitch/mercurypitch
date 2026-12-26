// ============================================================
// A new password, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ResetPasswordMessages } from './reset-password.messages'

export const MESSAGES = registerCatalog('i18n:reset-password.fr', {
  backToApp: 'Retour à l’app',
  titleReset: 'Réinitialise ton mot\u00a0de\u00a0passe',
  titleChoose: 'Nouveau mot de passe',
  titleDone: 'Mot de passe modifié',
  titleInbox: 'Regarde tes e-\u2060mails',
  checking: 'Vérification de ton lien…',
  invalid:
    'Ce lien n’est pas valide ou a expiré. Un lien dure 2\u00a0heures et ne sert qu’une fois.',
  requestNew: 'Demander un nouveau lien',
  almost: 'Tu y es presque. Choisis un nouveau mot de passe pour ton compte.',
  newPassword: 'Nouveau mot de passe',
  passwordHint: 'Au moins 8 caractères',
  hide: 'Masquer le mot de passe',
  show: 'Afficher le mot de passe',
  confirmLabel: 'Confirme le nouveau mot de passe',
  confirmHint: 'Répète le mot de passe',
  notValid: 'Le mot de passe ne respecte pas encore toutes les règles.',
  noMatch: 'Les mots de passe ne sont pas identiques',
  saving: 'Enregistrement…',
  setPassword: 'Enregistrer le mot\u00a0de\u00a0passe',
  doneText:
    'Par sécurité, tous les appareils ont été déconnectés de ton compte. Connecte-toi avec ton nouveau mot de passe pour reprendre là où tu en étais.',
  signIn: 'Se connecter',
  requestText:
    'Saisis l’adresse e-\u2060mail de ton compte\u00a0: nous t’enverrons un lien pour choisir un nouveau mot de passe.',
  email: 'Adresse e-\u2060mail',
  emailHint: 'nom@example.com',
  sending: 'Envoi…',
  sendLink: 'Envoyer le lien',
  sentText:
    'Si un compte existe pour {email}, un lien est en route. Il expire dans 2\u00a0heures.',
} satisfies Translation<ResetPasswordMessages>)
