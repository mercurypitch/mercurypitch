// ============================================================
// The Devices screen, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). Each
// phrase of `{when}` holds together, as the English does.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DevicesMessages } from './devices.messages'

export const MESSAGES = registerCatalog('i18n:devices.fr', {
  // Of the devices, never of the singer.
  signedInOn: 'Appareils connectés',
  thisDevice: select({
    phone: 'Ce téléphone',
    iPad: 'Cet iPad',
    tablet: 'Cette tablette',
  }),
  deviceName: '{browser} ({system})',
  unknownDevice: 'Appareil inconnu',
  inUseNow: '{device}, en cours d’utilisation',
  lastUsed: 'Dernière utilisation\u00a0: {when}',
  today: 'aujourd’hui',
  yesterday: 'hier',
  daysAgo: plural({
    one: 'il\u00a0y\u00a0a\u00a0{n}\u00a0jour',
    many: 'il\u00a0y\u00a0a\u00a0{n}\u00a0de\u00a0jours',
    other: 'il\u00a0y\u00a0a\u00a0{n}\u00a0jours',
  }),
  aMonthAgo: 'il\u00a0y\u00a0a\u00a0un\u00a0mois',
  monthsAgo: plural({
    one: 'il\u00a0y\u00a0a\u00a0{n}\u00a0mois',
    many: 'il\u00a0y\u00a0a\u00a0{n}\u00a0de\u00a0mois',
    other: 'il\u00a0y\u00a0a\u00a0{n}\u00a0mois',
  }),
  recently: 'récemment',
  signOut: 'Déconnecter',
  signingOut: 'Déconnexion…',
  // The device's name after a colon, where nothing has to agree with it.
  signedOut: 'Déconnexion réussie\u00a0: {device}.',
  failedLead: 'Tes appareils n’ont pas pu être chargés.',
  failedRest: 'Vérifie ta connexion internet et réessaie.',
  tryAgain: 'Réessayer',
} satisfies Translation<DevicesMessages>)
