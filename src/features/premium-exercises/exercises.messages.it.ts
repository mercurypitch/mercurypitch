// ============================================================
// The way in to Merc's exercises, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The lines are the store listing's where it has them. `legend` is the
// Legend room's name, the same in every language.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ExercisesMessages } from './exercises.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercises.it',
  {
    // ── The picker ──
    exercises: 'Esercizi',
    close: 'Chiudi',
    pitch: 'Intonazione',
    warmUps: 'Riscaldamento',
    ear: 'Orecchio',
    legend: 'Legend',
    mercFirst: 'Merc canta per\u00a0primo',

    // ── Each exercise, one line about it under its name ──
    longNoteLine: 'Tieni una nota e riempi di luce la\u00a0lanterna.',
    echoLine:
      'Merc canta una frase. Ripetila cantando e accendi le\u00a0stelle.',
    warmUpLine: 'Cinque tappe, circa quattro minuti, poi una\u00a0canzone.',
    lipRollLine: 'Fai vibrare le labbra su tre onde e illumina la\u00a0baia.',
    ngSlidesLine:
      'Canticchia cinque sirene su “ng”: sali di una quinta, torna giù e illumina il\u00a0ponte.',
    homeNoteLine:
      'La band suona un’introduzione. Canta la nota che sa di\u00a0casa.',
    // The song stops there, so `la prima nota` can only be the voice's:
    // `la sua prima nota` would be the song's.
    firstNoteLine:
      'Una canzone si ferma dove inizia il canto. Entra sulla prima\u00a0nota.',
    leapLine:
      'Merc canta una nota e nomina un salto. Canta la sua nota, poi\u00a0salta.',
    harmonyLine:
      'Merc canta una frase breve. Cantala una terza sopra di\u00a0lui.',

    // ── A best, under a card's line and on the Sing screen's pill ──
    bestOf: plural({
      one: 'Record:\u00a0{best}\u00a0su\u00a0{n}',
      many: 'Record:\u00a0{best}\u00a0su\u00a0{n}',
      other: 'Record:\u00a0{best}\u00a0su\u00a0{n}',
    }),
    bestLit: 'Record: {lit}%\u00a0di\u00a0luce',
    bestOnNote: '{best}\u00a0su\u00a0{note}',
    // Said of the voice, so it gives the singer no gender.
    warmedUpToday: 'Voce scaldata',

    // ── The Sing screen's pill, to a screen reader ──
    openLast: 'Apri il mio ultimo esercizio',
    allExercises: 'Tutti gli esercizi',

    // ── The Ear Lab ──
    earRooms: 'Stanze per l’orecchio',
    withMerc: 'Con Merc',
  } satisfies Translation<ExercisesMessages>,
  { sameAsEnglish: ['legend'] },
)
