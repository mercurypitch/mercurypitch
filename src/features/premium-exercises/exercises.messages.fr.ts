// ============================================================
// The way in to Merc's exercises, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `legend` is the Legend room's name, the same in every language.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ExercisesMessages } from './exercises.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercises.fr',
  {
    // ── The picker ──
    exercises: 'Exercices',
    close: 'Fermer',
    pitch: 'Justesse',
    warmUps: 'Échauffements',
    ear: 'Oreille',
    legend: 'Legend',
    mercFirst: 'Merc chante en premier',

    // ── Each exercise, one line about it under its name ──
    longNoteLine: 'Tiens une note et remplis la lanterne de\u00a0lumière.',
    echoLine: 'Merc chante une phrase. Reprends-la et allume les\u00a0étoiles.',
    warmUpLine: 'Cinq étapes, environ quatre minutes, puis une\u00a0chanson.',
    lipRollLine:
      'Fais vibrer tes lèvres sur trois vagues et illumine la\u00a0baie.',
    ngSlidesLine:
      'Fredonne cinq sirènes sur «\u00a0ng\u00a0»\u00a0: monte d’une quinte, redescends et illumine\u00a0le\u00a0pont.',
    homeNoteLine:
      'Le groupe joue une intro. Chante la note où tu te sens à la\u00a0maison.',
    // `Le chant` is the voice on the recording, and `sa` is that voice's:
    // the first note sung, not the song's.
    firstNoteLine:
      'Une chanson s’arrête à l’entrée du chant. Entre sur sa première\u00a0note.',
    leapLine:
      'Merc chante une note et nomme un saut. Reprends sa note, puis\u00a0saute.',
    harmonyLine:
      'Merc chante une courte phrase. Chante-la une tierce au-\u2060dessus de\u00a0lui.',

    // ── A best, under a card's line and on the Sing screen's pill ──
    bestOf: plural({
      one: 'Record\u00a0: {best} sur\u00a0{n}',
      many: 'Record\u00a0: {best} sur\u00a0{n}',
      other: 'Record\u00a0: {best} sur\u00a0{n}',
    }),
    // The percent alone, as in the room: with `de lumière` after it the line
    // is 143 px wide, and the Sing screen's pill holds 132 on a phone 320 px
    // wide.
    bestLit: 'Record\u00a0: {lit}\u00a0%',
    bestOnNote: '{best} sur\u00a0{note}',
    // Said of the voice: `échauffé` alone would be a man.
    warmedUpToday: 'Voix échauffée',

    // ── The Sing screen's pill, to a screen reader ──
    openLast: 'Ouvrir ton dernier exercice',
    allExercises: 'Tous les exercices',

    // ── The Ear Lab ──
    earRooms: 'Salles pour l’oreille',
    withMerc: 'Avec Merc',
  } satisfies Translation<ExercisesMessages>,
  { sameAsEnglish: ['legend'] },
)
