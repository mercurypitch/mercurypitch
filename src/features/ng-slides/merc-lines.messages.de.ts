// ============================================================
// Merc's lines in Ng slides, in German (de-DE)
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The words and
// the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-merc.de', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introSing: 'Summ „ng“, wie am Ende von „sing“. Gleite nach oben und zurück.',
  introFollow: 'Summ „ng“ und folge dem Bogen auf und ab.',
  routineSlide: 'Summ „ng“ und gleite über den Bogen.',
  anyBuild: 'Summ zuerst einen bequemen Ton. Darauf baue ich die Sirenen auf.',
  foundStart: 'Ich habe ihn. Die erste Sirene beginnt auf {note}.',

  // ── Before the first slide: the first note plays, then the arch rolls in ──
  listenReach: 'Hier ist {note}. Summ den Ton, sobald der Bogen bei mir ist.',
  listenStart:
    'Das ist {note}. Fang an zu summen, sobald der Bogen bei mir ist.',

  // ── Between slides: about the slide just sung ──
  onKeep: 'Auf der Linie. Gleite weiter.',
  behind: 'Etwas hinterher. Fang die Sirene früher an.',
  ahead: 'Vor der Linie. Gleite langsamer.',
  topFlat: '{top} nicht erreicht. Geh noch etwas höher.',
  topSharp: 'Über {top} hinaus. Kehr früher um.',
  jump: 'Bei {note} sprang der Ton. Gleite langsam durch diese Stelle.',
  break: 'Das Summen brach ab. Halte es bis zum Ende der Sirene.',
  breath: 'Atme. Die nächste Sirene beginnt auf {note}.',
  silent:
    'Da habe ich kein Summen gehört. Die nächste Sirene beginnt auf {note}.',
  cleanSmooth: 'Eine fließende Sirene.',
  cleanJumps: 'Kein Sprung in dieser Sirene.',

  // ── At the result: about the whole run ──
  resultClean: 'Fünf Sirenen, keine Sprünge.',
  resultFlip:
    'Bei {note} springt der Ton jedes Mal. Geh langsamer durch diese Stelle.',
  resultTops: 'Die Gipfel waren zu tief. Geh ganz bis zum höchsten Ton.',
  resultLate: 'Du warst hinter der Linie. Fang jede Sirene etwas früher an.',
  result: '{pct} der Zeit auf der Linie.',
  newBest: 'Neuer Bestwert: {pct} der Zeit auf der Linie.',
  again: 'Dieselben Sirenen, ein neuer Atemzug.',

  // ── The mic closed by itself ──
  restOff:
    'Eine Minute lang kein Summen, deshalb ist das Mikrofon aus. Tippe darauf, um noch mal anzufangen.',
  leftStopped:
    'Die Runde brach ab, als du die App verlassen hast. Tippe auf das Mikrofon, um noch mal anzufangen.',
} satisfies Translation<NgSlidesMercMessages>)
