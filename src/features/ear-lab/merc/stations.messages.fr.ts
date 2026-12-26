// ============================================================
// The six stations, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The station Wild asks about songs, and its name says so: `Chansons`. A
// rating comes `avec` a drill: the name may begin with a vowel, and `de Écho`
// would want `d’`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStationsMessages } from './stations.messages'

export const MESSAGES = registerCatalog('i18n:ear-stations.fr', {
  // ── A card's title and its cast ──
  wild: 'Chansons',
  cast: plural({
    one: '{lead} +{n}',
    many: '{lead} +{n}',
    other: '{lead} +{n}',
  }),
  fieldBook: 'Carnet',

  // ── Beside the number ──
  sealed: 'scellé',
  practice: 'exercice',
  settling: 'provisoire',
  fromDrill: 'avec {drill}',
  fromDrills: plural({
    one: 'avec {n} exercice',
    many: 'avec {n} d’exercices',
    other: 'avec {n} exercices',
  }),
  fromFieldBook: 'Carnet',

  // ── In the number's place, before there is one ──
  unmeasured: 'Aucun résultat',

  // ── Under the number: which way is better ──
  lowerIsFiner: 'plus\u00a0petit, plus\u00a0fin',
  higherIsStronger: 'plus\u00a0élevé, plus\u00a0sûr',
  ratedPerSong: 'une cote par chanson',

  // ── Wild, before it has a number ──
  // `Pas encore de chanson` is 156.3 px of the card's 144.
  noSongs: 'Aucune chanson',
  // The card has 20 characters, so the form for a million leaves its `de` out.
  songsRead: plural({
    one: '{n} analysée',
    many: '{n} analysées',
    other: '{n} analysées',
  }),

  // ── Where the number comes from, on its own ──
  drills: plural({
    one: '{n} exercice',
    many: '{n} d’exercices',
    other: '{n} exercices',
  }),
  theFieldBook: 'le carnet de terrain',
} satisfies Translation<EarStationsMessages>)
