// ============================================================
// A song being read for the Ear Lab, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A song is `analysée`, and each step is a noun that follows `Analyse :`. A
// landing is a `note longue`, a root motion a `mouvement de fondamentale`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongReadingMessages } from './song-reading.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-song-reading.fr',
  {
    // ── What the reading is doing now ──
    step: select({
      vocal: 'chargement de la voix d’origine',
      instrumental: 'chargement de la musique',
      bass: 'chargement de la basse',
      stems: 'chargement des pistes',
      notes: 'écoute de la voix d’origine',
      chords: 'recherche des accords',
    }),

    // ── What it found, counted ──
    landings: plural({
      one: '{n} note longue',
      many: '{n} de notes longues',
      other: '{n} notes longues',
    }),
    phrases: plural({
      one: '{n} phrase',
      many: '{n} de phrases',
      other: '{n} phrases',
    }),
    rootMotions: plural({
      one: '{n} mouvement de fondamentale',
      many: '{n} de mouvements de fondamentale',
      other: '{n} mouvements de fondamentale',
    }),

    // ── Why it could not be read ──
    noStems:
      'La voix et la musique de cette chanson ne sont pas encore séparées.',
    unreachable:
      'La chanson n’a pas pu être chargée. Vérifie ta connexion, puis rouvre cette\u00a0page.',
    unreadable: 'La chanson n’a pas pu être\u00a0analysée.',

    // ── The song ──
    unnamed: 'Chanson {id}',
  } satisfies Translation<SongReadingMessages>,
  { sameAsEnglish: ['phrases'] },
)
