// ============================================================
// The Ear Lab room's settings, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The four steps of the visibility are the Sing room's words, for the same
// slider. A rating is an `índice`: `puntuación` is the score this text says
// the Ear Lab does without.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarRoomMessages } from './ear-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-room.es', {
  // ── The panel's head ──
  roomKicker: 'Sala',
  roomTitle: 'Elige la sala',
  close: 'Cerrar',
  roomNote:
    'La sala es solo visual. Nunca cambia un sonido ni una lectura, y tu elección se queda en este dispositivo.',

  // ── How much of the room shows ──
  glassName: 'Visibilidad de la sala',
  glassTitle: 'Cuánto se ve de la sala',
  glass: select({
    focused: 'Tenue',
    soft: 'Suave',
    clear: 'Clara',
    open: 'Abierta',
  }),
  glassValue: '{stop} · {percent} de visibilidad de la sala',

  // ── How loud the drills play ──
  volumeName: 'Volumen de las pruebas',
  volumeTitle: 'A qué volumen suenan las pruebas, además del volumen de la app',

  // ── The pace between trials ──
  pace: 'Entre preguntas',
  holdName: 'Pausa tras el veredicto',
  holdTitle:
    'Cuánto dura el veredicto antes de que suene la siguiente pregunta',
  paceNote:
    'Activado, la siguiente pregunta llega tras la pausa; desactivado, cada prueba se queda en su veredicto hasta «Siguiente». El interruptor de la barra de cada prueba es este mismo.',

  // ── The click The Grid plays ──
  gridClick: 'El clic de Cuadrícula',
  click: select({ wood: 'Madera', tick: 'Tic', soft: 'Suave' }),
  clickNote: select({
    wood: 'un golpe de madera redondo, cómodo con auriculares',
    tick: 'brillante y seco',
    soft: 'grave y delicado',
  }),
  clicksNote:
    'Todos los sonidos del banco de trabajo y los clics de Cuadrícula siguen el volumen de las pruebas, además del de la app. Al elegir un clic, suena una vez.',

  // ── Why there is no percent here ──
  rulersScore:
    'Las pruebas adaptativas mantienen a cualquiera cerca del 75\u00a0% de aciertos para siempre, así que una puntuación nunca puede mostrar progreso. La sala Ear Lab da umbrales que no dejan de bajar, en unidades reales (cents, milisegundos, notas), e índices que no dejan de subir frente a preguntas de dificultad fija.',
  rulersSeal:
    'La calibración vuelve a medirte con un protocolo sellado. Las marcas del cristal se ganan, no se estiman; la práctica solo dibuja la línea más tenue que hay encima.',
} satisfies Translation<EarRoomMessages>)
