// ============================================================
// Leap, in French (fr-FR): the room, the leap's names, its lamp and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Every size is feminine, so a leap has one article, `une`. Of two numbers
// the total picks the plural form, so the noun comes first, with a colon.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMessages } from './leap.messages'

export const MESSAGES = registerCatalog('i18n:leap.fr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Commencer\u00a0: écoute la note de Merc, puis saute',
  listen: 'Écoute Merc. Appuie pour arrêter',
  nextLeap: 'Le saut suivant arrive. Appuie pour arrêter',

  // ── The chip over the stage ──
  leapOf: plural({
    one: 'Saut {index} sur\u00a0{n}',
    many: 'Saut {index} sur\u00a0{n}',
    other: 'Saut {index} sur\u00a0{n}',
  }),
  landedOn: 'Réussi\u00a0: {note}',
  itWas: 'C’était un\u00a0{note}',

  // ── A leap's name ──
  size: select({
    'minor-third': 'tierce mineure',
    'major-third': 'tierce majeure',
    fourth: 'quarte',
    fifth: 'quinte',
    'minor-sixth': 'sixte mineure',
    sixth: 'sixte',
    'major-sixth': 'sixte majeure',
    octave: 'octave',
  }),
  leap: select({
    'up-a': 'Une {size} plus\u00a0haut',
    'up-an': 'Une {size} plus\u00a0haut',
    'down-a': 'Une {size} plus\u00a0bas',
    'down-an': 'Une {size} plus\u00a0bas',
  }),
  leapInLine: select({
    'up-a': 'une {size} plus\u00a0haut',
    'up-an': 'une {size} plus\u00a0haut',
    'down-a': 'une {size} plus\u00a0bas',
    'down-an': 'une {size} plus\u00a0bas',
  }),

  // ── The songs that open on a leap, by its size ──
  // The composer has to be named: Mendelssohn's wedding march is as well
  // known, and does not open on a fourth.
  songTitle: select({
    fourth: 'Marche nuptiale de\u00a0Wagner',
    fifth: 'Ah\u00a0! vous dirai-\u2060je,\u00a0maman',
    sixth: 'My Bonnie',
  }),
  // Each with its own quotation marks, the first with its article: Merc's
  // lines set them last, as the object of a verb.
  songShort: select({
    fourth: 'la «\u00a0Marche nuptiale\u00a0» de\u00a0Wagner',
    fifth: '«\u00a0Ah\u00a0! vous dirai-\u2060je,\u00a0maman\u00a0»',
    sixth: '«\u00a0My\u00a0Bonnie\u00a0»',
  }),

  // ── The leap's lamp, under the chip ──
  lampSaid: 'Le saut\u00a0: {leap}, {state}',
  lampState: select({
    toCome: 'à chanter',
    landed: 'réussi',
    missed: 'manqué',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'À toi. Chante la note de Merc, puis saute {leap}.',
  landedLine: plural({
    one: 'Sauts réussis\u00a0: {landed} sur {n}',
    many: 'Sauts réussis\u00a0: {landed} sur {n}',
    other: 'Sauts réussis\u00a0: {landed} sur {n}',
  }),

  hearAgain: 'Réécouter Merc',

  // ── The result ──
  landedOf: plural({
    one: '{landed} sur {n}',
    many: '{landed} sur {n}',
    other: '{landed} sur {n}',
  }),
  detail: 'Réussis en {seconds}\u00a0s en\u00a0moyenne',
  landedAt: 'Sauts réussis, niveau\u00a0{level}',
  byLeap: 'Par saut',
  tapToHear: 'Appuie pour l’écouter',
  rowCount: plural({
    one: '{landed} sur {n}',
    many: '{landed} sur {n}',
    other: '{landed} sur {n}',
  }),
  rowSaid: plural({
    one: '{leap}, sauts réussis\u00a0: {landed} sur {n}. Réécouter',
    many: '{leap}, sauts réussis\u00a0: {landed} sur {n}. Réécouter',
    other: '{leap}, sauts réussis\u00a0: {landed} sur {n}. Réécouter',
  }),
  rowSaidSong: plural({
    one: '{leap}, {song}, sauts réussis\u00a0: {landed} sur {n}. Réécouter',
    many: '{leap}, {song}, sauts réussis\u00a0: {landed} sur {n}. Réécouter',
    other: '{leap}, {song}, sauts réussis\u00a0: {landed} sur {n}. Réécouter',
  }),

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Quartes et quintes vers le haut. Merc chante les deux notes et nomme la chanson, puis tu les\u00a0reprends.',
  levelSinger:
    'Quartes, quintes et sixtes vers le haut. Merc chante sa note et nomme la chanson. À toi de trouver le\u00a0saut.',
  levelProfessional:
    'De la tierce à l’octave, vers le haut et vers le bas. Merc ne nomme que l’intervalle, et il y a moins de marge autour de la\u00a0note.',
} satisfies Translation<LeapMessages>)
