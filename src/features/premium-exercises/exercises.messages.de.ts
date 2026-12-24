// ============================================================
// The way in to Merc's exercises, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ExercisesMessages } from './exercises.messages'

export const MESSAGES = registerCatalog(
  'i18n:exercises.de',
  {
    // ── The picker ──
    exercises: 'Übungen',
    close: 'Schließen',
    pitch: 'Tonhöhe',
    warmUps: 'Einsingen',
    ear: 'Gehör',
    legend: 'Legend',
    mercFirst: 'Merc singt es zuerst vor',

    // ── Each exercise, one line about it under its name ──
    longNoteLine: 'Halte einen Ton und fülle die Laterne mit Licht.',
    echoLine:
      'Merc singt eine Phrase vor. Sing sie nach und lass die Sterne leuchten.',
    warmUpLine: 'Fünf Stopps, etwa vier Minuten, dann ein Song.',
    lipRollLine:
      'Lass die Lippen über drei Wellen flattern und bring die Bucht zum Leuchten.',
    ngSlidesLine:
      'Summ fünf Sirenen auf „ng“, eine Quinte hinauf und zurück, und lass die Brücke leuchten.',
    homeNoteLine:
      'Die Band spielt ein Intro. Sing den Ton, der sich nach Zuhause anfühlt.',
    firstNoteLine:
      'Ein Song läuft, bis der Gesang einsetzt. Sing seinen ersten Ton.',
    leapLine:
      'Merc singt einen Ton und nennt einen Sprung. Sing seinen Ton, dann spring.',
    harmonyLine: 'Merc singt eine kurze Phrase. Sing sie eine Terz über ihm.',

    // ── A best, under a card's line and on the Sing screen's pill ──
    bestOf: plural({
      one: 'Bestwert {best} von {n}',
      other: 'Bestwert {best} von {n}',
    }),
    // The percent alone: with `leuchten` after it the line ends in "…" on the
    // Sing screen's pill on a phone 320 px wide.
    bestLit: 'Bestwert {lit}\u00a0%',
    bestOnNote: '{best} auf {note}',
    warmedUpToday: 'Eingesungen',

    // ── The Sing screen's pill, to a screen reader ──
    openLast: 'Deine letzte Übung öffnen',
    allExercises: 'Alle Übungen',

    // ── The Ear Lab ──
    earRooms: 'Räume fürs Gehör',
    withMerc: 'Mit Merc',
  } satisfies Translation<ExercisesMessages>,
  { sameAsEnglish: ['legend'] },
)
