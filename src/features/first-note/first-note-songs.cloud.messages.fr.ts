// ============================================================
// First note's songs with Cloud, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteSongsCloudMessages } from './first-note-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs-cloud.fr', {
  splitFirst: 'Sépare d’abord une chanson dans la salle\u00a0Karaoke',
  noSongs: 'Pas encore de chanson à\u00a0toi',
  noSongsLine:
    '«\u00a0Première note\u00a0» joue une chanson dont tu as séparé la voix et la musique, et s’arrête à l’entrée du\u00a0chant.',
  stepPick: 'Choisis une chanson dans «\u00a0Fichiers\u00a0»',
  stepSplit: 'Notre serveur sépare la\u00a0voix',
  stepSing: 'Entre ici, sur la première note du\u00a0chant',
  ownSongs: 'Chanter mes chansons',
} satisfies Translation<FirstNoteSongsCloudMessages>)
