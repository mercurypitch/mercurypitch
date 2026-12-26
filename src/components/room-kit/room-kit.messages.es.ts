// ============================================================
// The room kit, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RoomKitMessages } from './room-kit.messages'

export const MESSAGES = registerCatalog('i18n:room-kit.es', {
  // ── The mic, by its name to a screen reader ──
  micWait: 'Espera tu turno. Toca para parar',
  micListening: 'Escuchando. Toca para parar',
  micResult: 'Ya viene tu resultado. Toca para parar',
  micOff: 'Micrófono desactivado',
  micOpening: 'Abriendo el micrófono',
  micSettle: 'Esperando tu nota. Toca para parar',

  // ── The chip over the stage ──
  yourTurn: 'Tu turno',

  // ── A result: the same again, or out of the room ──
  again: 'Otra vez',
  done: 'Hecho',

  // ── The mic would not open ──
  micFailed:
    'El micrófono no se ha abierto. Comprueba que no lo esté usando otra app y vuelve a intentarlo.',
  micRefused:
    'Merc necesita el micrófono para oírte. Permítelo en Ajustes y vuelve a intentarlo.',
  micRefusedSettings:
    'Merc necesita el micrófono para oírte. Permítelo en Ajustes.',
  openSettings: 'Abrir Ajustes',
  tryAgain: 'Reintentar',

  // ── The level: a pill in the bar, and the sheet it opens ──
  levelPill: 'Nivel: {level}',
  level: 'Nivel',
  levelLineApp: 'Tus otros ejercicios también usan este nivel.',
  levelLine:
    'Es el nivel de precisión de Ajustes, así que tus otros ejercicios también lo usan.',
  close: 'Cerrar',
  levels: 'Niveles',

  // ── A room as a stop of the Warm-up ──
  skipStop: 'Omitir parada',
  backToWarmUp: 'Volver al calentamiento',
  stopOf: plural({
    one: '{name} {index} de {n}',
    many: '{name} {index} de {n}',
    other: '{name} {index} de {n}',
  }),
} satisfies Translation<RoomKitMessages>)
