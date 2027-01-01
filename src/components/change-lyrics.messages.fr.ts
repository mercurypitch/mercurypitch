// ============================================================
// Changing a song's lyrics on the Karaoke stage, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ChangeLyricsMessages } from './change-lyrics.messages'

export const MESSAGES = registerCatalog('i18n:change-lyrics.fr', {
  changeLyrics: 'Changer les paroles',
  findLyrics: 'Chercher les paroles',
  earlier: 'Paroles précédentes',
  bringBack: 'Rétablir',
  searching: 'Recherche…',
  nothingFound:
    'Aucun résultat. Essaie avec le titre seul ou choisis un\u00a0fichier.',
  unreachable:
    'LRCLIB ne répond pas. Vérifie ta connexion ou choisis un\u00a0fichier.',
  inUse: 'Utilisées',
  timed: 'Synchronisées',
  untimed: 'Non synchronisées',
  sameLength: 'même durée',
  longer: '{time} de plus',
  shorter: '{time} de moins',
  seconds: '{n}\u00a0s',
  old: 'Précédentes',
  keep: 'Garder',
  notKept:
    'Ces paroles n’ont pas pu être enregistrées sur cet appareil.\u00a0Réessaie.',
} satisfies Translation<ChangeLyricsMessages>)
