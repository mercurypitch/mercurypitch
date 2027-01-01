// ============================================================
// The names of the website's pages, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Its section 4.11 has each name in the sentences it stands in: a button
// takes the bare name (`Ouvrir Défis`), and a sentence says `la page` before
// it (`sur la page Défis`), without quotation marks.
//
// What a screen reader says begins with the name on the tab, written as it is
// there, so that whoever steers by voice finds it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TabNamesMessages } from './tab-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:tab-names.fr',
  {
    // ── The pages, as their tabs show them ──
    home: 'Accueil',
    path: 'Parcours',
    progress: 'Progrès',
    'voice-history': 'Écoute-toi',
    singing: 'Chant',
    piano: 'Piano',
    guitar: 'Guitare',
    exercises: 'Exercices',
    challenges: 'Défis',
    'ear-lab': 'Ear Lab',
    karaoke: 'Karaoke',
    jam: 'Jam',
    community: 'Communauté',
    leaderboard: 'Classement',
    'studio-night': 'Studio',
    compose: 'Composition',
    analysis: 'Analyse',
    settings: 'Réglages',

    // ── The same pages, to a screen reader ──
    full: select({
      path: 'Parcours guidé «\u00a0Ascension\u00a0»',
      progress: 'Progrès à l’entraînement',
      'voice-history': 'Écoute-toi\u00a0: tes enregistrements',
      singing: 'Chant\u00a0: entraînement',
      piano: 'Piano avec des notes qui tombent',
      guitar: 'Guitare\u00a0: entraînement',
      exercises: 'Exercices de chant',
      jam: 'Jam\u00a0: chanter et jouer ensemble',
      'studio-night': 'Studio\u00a0: tes projets audio',
      compose: 'Composition de mélodies',
      analysis: 'Analyse de la voix',
    }),

    // ── The four groups of the row at the top ──
    group: select({
      you: 'Toi',
      practice: 'S’entraîner',
      play: 'S’amuser',
      create: 'Créer',
      studio: 'Studio',
    }),
  } satisfies Translation<TabNamesMessages>,
  { sameAsEnglish: ['piano', 'ear-lab', 'karaoke', 'jam', 'studio-night'] },
)
