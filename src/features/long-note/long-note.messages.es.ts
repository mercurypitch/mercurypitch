// ============================================================
// Long note, in Spanish (es-ES): the room, its picker and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// "The top" of the lantern is `hasta arriba`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMessages } from './long-note.messages'

export const MESSAGES = registerCatalog('i18n:long-note.es', {
  // ── The mic, by its name to a screen reader ──
  startAny: 'Empezar: canta cualquier nota cómoda',
  startHold: 'Empezar: mantén el {note}',
  holdListening: 'Escuchando. Toca para terminar',

  // ── The note: its tag on the stage and the picker ──
  hear: 'Escuchar {note}',
  hearAfterDemo: 'Escucha {note} después de la demo.',
  hearAfterTake:
    'Escucha {note} después de la toma: el micrófono está abierto.',
  noteToHold: 'La nota que vas a mantener',
  noteLower: 'Una nota más grave',
  noteHigher: 'Una nota más aguda',
  anyEasy: 'Cualquier nota cómoda',

  // ── The result ──
  steadiness: 'Estabilidad {steadiness}',
  pickAnother: 'Elegir otra nota',

  // ── What a screen reader hears at the result, from the room's one live region ──
  secondsSaid: plural({
    one: '{n} segundo.',
    many: '{n} de segundos.',
    other: '{n} segundos.',
  }),
  steadinessSaid: 'Estabilidad {steadiness}.',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Más margen alrededor de la nota. Con un temblor o un vibrato natural, el farol también se llena hasta arriba.',
  levelSinger:
    'Con un vibrato ligero, el farol se llena hasta arriba. Con uno más amplio, solo en parte.',
  levelProfessional:
    'Menos margen alrededor de la nota. Solo una nota casi sin vibrato llena el farol hasta arriba.',
} satisfies Translation<LongNoteMessages>)
