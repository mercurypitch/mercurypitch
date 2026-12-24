// ============================================================
// Merc's lines in Lip roll, in German (de-DE)
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The words and
// the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-merc.de', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introRoll:
    'Lass die Lippen flattern, brrr, und folge der Welle nach oben und zurück.',
  introFollow: 'Erst flattern die Lippen, dann folgst du der Welle auf und ab.',
  routineRoll: 'Lass die Lippen flattern, brrr, und folge der Welle.',
  anySet: 'Sing zuerst einen bequemen Ton. Danach richte ich die Wellen aus.',
  foundStart: 'Ich habe ihn. Die erste Welle beginnt auf {note}.',

  // ── Before the first wave: the first note plays, then the wave rolls in ──
  listenReach:
    'Hier ist {note}. Lass die Lippen flattern, sobald die Welle bei mir ist.',
  listenRide:
    'Das ist {note}. Lass die Lippen darauf flattern, dann folge der Welle nach oben.',

  // ── Between waves: about the wave just sung ──
  onAir: 'Auf der Welle. Lass den Atem weiterfließen.',
  cleanLit: 'Die ganze Welle leuchtet.',
  cleanBreaks: 'Nach oben und zurück, ohne Lücken.',
  behind: 'Hinter der Welle. Geh früher nach oben.',
  ahead: 'Vor der Welle. Mach langsamer.',
  shortTop: '{top} nicht erreicht. Folge der Welle bis ganz nach oben.',
  pastTop: 'Über {top} hinaus. Kehr früher um.',
  jump: 'Ein Sprung bei {note}. Geh langsam durch diese Stelle.',
  break: 'Der Ton brach bei {note} ab. Lass den Atem dort weiterfließen.',
  breath: 'Atme. Die nächste Welle beginnt auf {note}.',
  tipCheeks:
    'Da habe ich nichts gehört. Lippen locker, und wenn sie nicht flattern, drück leicht einen Finger auf jede Wange.',

  // ── At the result: about the whole run ──
  resultClean: 'Drei Wellen, keine Lücken.',
  resultFlip:
    'Bei {note} springt der Ton jedes Mal. Geh langsamer durch diese Stelle.',
  resultBreaks:
    'Der Ton bricht bei {note} ab. Atme tiefer ein und lass den Atem weiterfließen.',
  tipOo:
    'Wenn die Lippen nicht flattern, geht auch „uuu“. Ich folge der Tonhöhe.',
  resultShort:
    'Bis zu den Gipfeln fehlte noch etwas. Folge jeder Welle bis ganz nach oben.',
  result: '{pct} der Zeit auf der Welle.',
  newBest: 'Neuer Bestwert: {pct} der Zeit auf der Welle.',
  again: 'Dieselben Wellen, ein neuer Atemzug.',

  // ── The mic closed by itself ──
  restOff:
    'Eine Minute lang kein Ton, deshalb ist das Mikrofon aus. Tippe darauf, um noch mal anzufangen.',
  leftStopped:
    'Die Runde brach ab, als du die App verlassen hast. Tippe auf das Mikrofon, um noch mal anzufangen.',
} satisfies Translation<LipRollMercMessages>)
