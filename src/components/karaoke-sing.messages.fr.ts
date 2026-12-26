// ============================================================
// The Karaoke studio's Sing view, in French (fr-FR): listening, and what it found
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// The songs that fit are `les plus proches`. How sure the app is of one is
// said of `la ressemblance`: `Certaine`, `Forte`, `Moyenne`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSingMessages } from './karaoke-sing.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-sing.fr', {
  // ── Listening ──
  start: 'Commencer à chanter',
  tapToStart: 'Appuie, puis chante ou\u00a0fredonne',
  singing: 'Le micro écoute…',
  matching: 'Recherche d’après ta mélodie…',
  stopAndMatch: 'Arrêter et chercher',

  // ── What it may do, and where it looks ──
  openBest: 'Ouvrir directement le meilleur résultat',
  // It stands under the line above: from how sure it must be.
  threshold: 'À partir de {percent} de\u00a0ressemblance',
  melodies: 'Mélodies',
  stems: 'Chansons',

  // ── The songs that fit so far, while the singer sings ──
  liveMatches: plural({
    one: 'Les plus proches ({n}\u00a0note)',
    many: 'Les plus proches ({n} de notes)',
    other: 'Les plus proches ({n}\u00a0notes)',
  }),
  openSong: 'Ouvrir «\u00a0{song}\u00a0»',

  // ── Why it stopped: a card over the view ──
  trouble: select({
    microphone:
      'Il faut l’accès au micro. Autorise-\u2060le dans les réglages, puis\u00a0réessaie.',
    melody:
      'Aucune mélodie détectée. Essaie de chanter quelques\u00a0notes\u00a0!',
    matching:
      'La recherche n’a pas abouti. Essaie de chanter une phrase plus\u00a0courte.',
    match:
      'Aucune chanson proche. Essaie de chanter plus distinctement, ou une autre\u00a0mélodie.',
  }),

  // ── The songs it found ──
  results: 'Les plus proches de ta\u00a0mélodie',
  noResults: 'Aucune chanson proche. Réessaie\u00a0!',
  certain: 'Certaine',
  high: 'Forte',
  medium: 'Moyenne',
  low: 'Faible',
  weak: 'Très faible',
  library: 'Bibliothèque',
  practice: 'Charger et s’entraîner',
} satisfies Translation<KaraokeSingMessages>)
