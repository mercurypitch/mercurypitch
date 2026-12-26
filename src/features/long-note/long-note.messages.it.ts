// ============================================================
// Long note, in Italian (it-IT): the room, its picker and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMessages } from './long-note.messages'

export const MESSAGES = registerCatalog('i18n:long-note.it', {
  // ── The mic, by its name to a screen reader ──
  startAny: 'Inizia: canta una nota comoda',
  startHold: 'Inizia: tieni {note}',
  holdListening: 'Microfono acceso. Tocca per finire',

  // ── The note: its tag on the stage and the picker ──
  hear: 'Ascolta {note}',
  hearAfterDemo: 'Potrai sentire {note} dopo la\u00a0demo.',
  hearAfterTake:
    'Potrai sentire {note} dopo l’esecuzione: il microfono\u00a0ascolta.',
  noteToHold: 'La nota da tenere',
  noteLower: 'Una nota più grave',
  noteHigher: 'Una nota più acuta',
  anyEasy: 'Una nota comoda',

  // ── The result ──
  steadiness: 'Stabilità {steadiness}',
  pickAnother: 'Scegli un’altra nota',

  // ── What a screen reader hears at the result, from the room's one live region ──
  secondsSaid: plural({
    one: '{n}\u00a0secondo.',
    many: '{n}\u00a0di secondi.',
    other: '{n}\u00a0secondi.',
  }),
  steadinessSaid: 'Stabilità {steadiness}.',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Più margine intorno alla nota. La lanterna si riempie fino in cima anche se la voce oscilla o ha un vibrato\u00a0naturale.',
  levelSinger:
    'Con un vibrato leggero la lanterna si riempie fino in cima. Con uno più ampio, la cima si riempie solo\u00a0in\u00a0parte.',
  levelProfessional:
    'Meno margine intorno alla nota. La lanterna si riempie fino in cima solo con una nota quasi senza\u00a0vibrato.',
} satisfies Translation<LongNoteMessages>)
