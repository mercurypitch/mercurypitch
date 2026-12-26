// ============================================================
// Approving a sign-in on another device, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeviceLinkMessages } from './device-link.messages'

export const MESSAGES = registerCatalog('i18n:device-link.fr', {
  title: 'Autoriser la connexion d’un autre appareil\u00a0?',
  closeName: 'Fermer',
  checking: 'Vérification de la demande…',
  asking:
    '{device} demande à se connecter à ton compte. L’autre appareil aura accès à ta bibliothèque, à tes progrès et à tes crédits.',
  aDevice: 'Un appareil',
  warn: 'Autorise cette connexion seulement si l’appareil est à toi et que la demande vient de toi, sur un écran que tu vois en ce moment.',
  cancel: 'Annuler',
  approve: 'Autoriser',
  approving: 'Autorisation…',
  approved:
    'Connexion autorisée. L’autre appareil se connecte. Tu peux fermer cette fenêtre.',
  done: 'Terminé',
  signInFirst:
    'Connecte-toi d’abord sur cet appareil, puis autorise la connexion de l’autre.',
  signIn: 'Se connecter',
  used: 'Ce code a déjà servi. Demandes-en un nouveau sur l’autre appareil.',
  expired: 'Ce code a expiré. Demandes-en un nouveau sur l’autre appareil.',
  close: 'Fermer',
  offline:
    'Mercury Pitch ne répond pas. Vérifie ta connexion internet et réessaie.',
} satisfies Translation<DeviceLinkMessages>)
