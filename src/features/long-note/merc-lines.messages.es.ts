// ============================================================
// Merc's lines in Long note, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A note's name is masculine (`el A3`), and the note without its name is
// `la nota`, so "Mantenla" follows a bare name.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:long-note-merc.es', {
  // ── As the room opens, and after a take is stopped (said aloud) ──
  introBreathe: 'Respira y luego mantén tu nota.',
  introEasy: 'Mantén tu nota mientras te resulte cómoda.',
  introFills:
    'Mantén tu nota. El farol se llena de luz mientras sigues en ella.',
  anyEasy: 'Canta cualquier nota que te resulte cómoda. Yo la encuentro.',
  anyFollow: 'Empieza en una nota cómoda. Yo te sigo.',

  // ── While the mic listens for the note ──
  listenReady: 'Cuando quieras. Te escucho.',
  listenBreathe: 'Respira y luego canta un {note}.',

  // ── In the chip while the note is held ──
  lockHold: 'En {note}. Mantenla ahí.',
  lockRight: 'Justo en {note}.',
  foundHold: 'La tengo: {note}. Ahora mantenla.',
  foundThere: 'Es un {note}. Mantenlo ahí.',
  steadyKeep: 'Estable. Mantenla ahí.',
  steadyNice: 'Muy estable.',
  sharpTouch: 'Un poco por encima. Baja un pelo.',
  sharpEase: 'Por encima. Baja poco a poco.',
  flatTouch: 'Un poco por debajo. Sube un pelo.',
  flatLift: 'Por debajo. Sube un poco.',
  breakOff: 'Fuera de la nota. Vuelve al {note}.',
  fullKeepGoing: '12 segundos, medio lleno. Sigue hasta arriba.',
  fullHalfway: 'A la mitad. Sigue para llenarlo hasta arriba.',
  topSteady: 'Estable. Se va llenando hasta arriba.',
  topRising: 'Muy estable. Se va llenando hasta arriba.',
  topFilling: 'En la nota. Se va llenando hasta arriba.',
  topStay: 'Sigues en la nota. Se llena hasta arriba.',
  topSteadier: 'Para llegar arriba, una nota más estable.',
  topStill: 'En la nota. Más estable para llegar arriba.',
  brimLetGo: 'Lleno hasta arriba. Ya puedes soltarla.',
  brimGo: 'Lleno hasta el borde. Suelta cuando quieras.',

  // ── After the take ──
  bestNote: '¡Nueva mejor marca en {note}!',
  bestLongest: 'Es tu {note} más largo hasta ahora.',
  resultAgain: 'Bien mantenida. ¿Otra?',
  resultTwelve: 'Bien mantenida. 12 segundos en la nota llenan medio farol.',
  resultLonger:
    'Más de 12 segundos en {note}. Mantenla más tiempo para llegar arriba.',
  resultHoldLonger:
    'Mantén el {note} más tiempo y el farol se llenará hasta arriba.',
  resultSteadier:
    'Más de 12 segundos en {note}. Una nota más estable llena el farol hasta arriba.',
  resultStiller: 'Con un {note} más estable, la luz sube más.',
  resultBrimOn: 'Lleno hasta el borde en {note}.',
  resultTop: 'Has llenado el farol hasta arriba en {note}.',
  missedHear: 'Toca {note} para oírlo y prueba otra vez.',
  missedNever:
    'No has llegado del todo al {note}. Escúchalo y prueba otra vez.',
  againFresh: 'La misma nota. Respira de nuevo.',
  againTwo: 'Segunda ronda. Primero respira.',

  // ── At rest ──
  sleepWake: 'Canta un {note} para despertarme.',
  sleepAny: 'Canta cualquier nota para despertarme.',
  restQuiet:
    'Un minuto sin oír tu voz, así que el micrófono está desactivado. Tócalo para cantar.',
  restAgain:
    'Micrófono desactivado tras un minuto de silencio. Tócalo para volver a empezar.',
  leftStopped:
    'La nota se ha cortado al salir de la app. Toca el micrófono para empezar otra vez.',
} satisfies Translation<LongNoteMercMessages>)
