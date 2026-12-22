// ============================================================
// The way in to Merc's exercises, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ExercisesMessages } from './exercises.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercises.es',
  {
    // ── The picker ──
    exercises: 'Ejercicios',
    close: 'Cerrar',
    pitch: 'Tono',
    warmUps: 'Calentamientos',
    ear: 'Oído',
    legend: 'Legend',
    mercFirst: 'Merc canta primero',

    // ── Each exercise, one line about it under its name ──
    longNoteLine: 'Mantén una nota y llena de luz el farol.',
    echoLine: 'Merc canta una frase. Repítela y enciende las estrellas.',
    warmUpLine: 'Cinco paradas, unos cuatro minutos y luego una canción.',
    lipRollLine: 'Haz vibrar los labios sobre tres olas e ilumina la bahía.',
    ngSlidesLine:
      'Canta cinco sirenas con ng que suben una quinta y vuelven, e ilumina el puente.',
    homeNoteLine:
      'La banda toca una introducción. Canta la nota que suena a casa.',
    firstNoteLine:
      'Una canción suena hasta donde entra la voz. Entra en su primera nota.',
    leapLine:
      'Merc canta una nota y nombra un salto. Canta su nota y luego salta.',
    harmonyLine:
      'Merc canta una frase corta. Cántala una tercera por encima de él.',

    // ── A best, under a card's line and on the Sing screen's pill ──
    bestOf: plural({
      one: 'Mejor: {best} de {n}',
      many: 'Mejor: {best} de {n}',
      other: 'Mejor: {best} de {n}',
    }),
    // A no-break space before the percent sign.
    bestLit: 'Mejor: {lit}\u00a0% iluminado',
    bestOnNote: '{best} en {note}',
    warmedUpToday: 'Ya has calentado',

    // ── The Sing screen's pill, to a screen reader ──
    openLast: 'Abrir tu último ejercicio',
    allExercises: 'Todos los ejercicios',

    // ── The Ear Lab ──
    earRooms: 'Salas de oído',
    withMerc: 'Con Merc',
  } satisfies Translation<ExercisesMessages>,
  { sameAsEnglish: ['legend'] },
)
