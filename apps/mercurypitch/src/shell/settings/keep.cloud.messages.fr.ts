// ============================================================
// What an account adds with Cloud, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KeepCloudMessages } from './keep.cloud.messages'

export const MESSAGES = registerCatalog('i18n:keep-cloud.fr', {
  freeSong: '1 chanson de karaoké gratuite chaque mois',
  onAccount:
    'Ton abonnement est sur ton compte. Connecte-toi pour utiliser tes chansons.',
  onPhone: 'Ton abonnement est actif. Connecte-toi pour utiliser tes chansons.',
  freeSongEmail:
    'La chanson gratuite est à toi dès que ton adresse e-\u2060mail est confirmée.',
  gift: 'Cadeau de lancement pour les nouveaux comptes\u00a0: {songs}',
  giftUntil:
    'Cadeau de lancement pour les nouveaux comptes\u00a0: {songs}, jusqu’au {day}',
  giftSongs: plural({
    one: '{n} chanson de plus',
    many: '{n} de chansons de plus',
    other: '{n} chansons de plus',
  }),
} satisfies Translation<KeepCloudMessages>)
