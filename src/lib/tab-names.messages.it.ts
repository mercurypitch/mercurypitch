// ============================================================
// The names of the website's pages, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Its section 4.11 has each name in the sentences it stands in: a button
// takes the bare name (`Apri Sfide`), and a sentence says `la pagina` before
// it (`nella pagina Sfide`), without quotation marks.
//
// What a screen reader says has the name on the tab in it, written as it is
// there, so that whoever steers by voice finds it. `La tua voce` is the end of
// that page's full name, `Ascolta la tua voce`, which is too long for a tab.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TabNamesMessages } from './tab-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:tab-names.it',
  {
    // ── The pages, as their tabs show them ──
    home: 'Home',
    path: 'Percorso',
    progress: 'Progressi',
    'voice-history': 'La tua voce',
    singing: 'Canto',
    piano: 'Piano',
    guitar: 'Chitarra',
    exercises: 'Esercizi',
    challenges: 'Sfide',
    'ear-lab': 'Ear Lab',
    karaoke: 'Karaoke',
    jam: 'Jam',
    community: 'Community',
    leaderboard: 'Classifica',
    'studio-night': 'Studio',
    compose: 'Composizione',
    analysis: 'Analisi',
    settings: 'Impostazioni',

    // ── The same pages, to a screen reader ──
    full: select({
      path: 'Percorso guidato “Ascesa”',
      progress: 'Progressi nell’allenamento',
      'voice-history': 'Ascolta la tua voce: le tue registrazioni',
      singing: 'Canto: allenamento',
      piano: 'Piano con le note che cadono',
      guitar: 'Chitarra: allenamento',
      exercises: 'Esercizi di canto',
      jam: 'Jam: cantare e suonare insieme',
      'studio-night': 'Studio: i tuoi progetti audio',
      compose: 'Composizione di melodie',
      analysis: 'Analisi della voce',
    }),

    // ── The four groups of the row at the top ──
    group: select({
      you: 'Tu',
      practice: 'Allenamento',
      play: 'Divertimento',
      create: 'Creatività',
      studio: 'Studio',
    }),
  } satisfies Translation<TabNamesMessages>,
  {
    sameAsEnglish: [
      'home',
      'piano',
      'ear-lab',
      'karaoke',
      'jam',
      'community',
      'studio-night',
    ],
  },
)
