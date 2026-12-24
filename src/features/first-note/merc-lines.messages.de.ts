// ============================================================
// Merc in First note, in German (de-DE): his subtitles
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The words and
// the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:first-note-merc.de', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introStop:
    'Ich spiele einen Song und stoppe die Band, wo der Gesang einsetzt. Sing seinen ersten Ton.',
  introEntry:
    'Wenn die Band stoppt, setz auf dem ersten Ton ein, egal in welcher Oktave. Dann erscheint die Linie.',
  introLine:
    'Wenn die Band stoppt, sing den ersten Ton. Die Linie zeigt dir, wo er liegt.',

  // ── After an entry (shown only) ──
  onStraight: 'Genau auf dem Ton. Jetzt setzt der Gesang ein, mit dir.',
  onEar: 'Du hast auf dem Ton eingesetzt. Hör, wie der Gesang dazukommt.',
  foundThere: 'Da ist er. Jetzt setzt der Gesang mit dir ein.',
  foundStart: 'Gefunden. Hör, wie die Phrase beginnt.',
  missedWas: 'Es war {note}. Hör dir den Ton an, dann den Einsatz des Gesangs.',
  missedListen:
    'Diesmal nicht. Es war {note}. Hör zu, wie der Gesang darauf einsetzt.',
  silentSing:
    'Ich habe dich nicht gehört. Wenn die Band stoppt, sing. Es war {note}.',
  songFailed:
    'Der Song ließ sich gerade nicht abspielen. Tippe auf das Mikrofon, um es noch mal zu versuchen.',

  // ── At the result (said aloud) ──
  allOn: 'Jeder Einsatz auf dem Ton. Du hörst, wo ein Song dich haben will.',
  mostBar:
    'Eine gute Runde. Im letzten Takt der Band steckt oft der Ton des Gesangs.',
  someHum: 'Summ zur Band mit, dann setz ein, wo sie stoppt.',
  noneLearning:
    'Auf einem Ton einzusetzen braucht Übung. Auf dem Level „Einstieg“ siehst du die Linie von Anfang an.',
  bestNew: 'Ein neuer Bestwert auf diesem Level.',
  silentRun:
    'In dieser Runde habe ich keine Stimme gehört. Tippe auf das Mikrofon, sobald du so weit bist.',
} satisfies Translation<FirstNoteMercMessages>)
