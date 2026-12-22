// ============================================================
// Merc's lines in Echo, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `la frase` and `la nota` are feminine, a note's name masculine
// (`un {sung}`).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EchoMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:echo-merc.es', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introFirst: 'Primero la canto yo. Luego la repites tú.',
  introListen: 'Escucha mi frase y luego cántamela tú.',
  anyEasy: 'Primero canta cualquier nota cómoda. Mis frases empezarán ahí.',
  anyStart: 'Empieza en una nota cómoda. Haré mis frases a partir de ella.',
  foundFirst: 'La tengo: {note}. Aquí va la primera frase.',
  foundFrom: 'Es un {note}. Aquí va mi primera frase.',

  // ── While a phrase is sung back ──
  earlyLast: 'Espera a mi última nota y luego canta.',
  earlyFinish: 'Déjame terminar y luego repítela.',
  flatLift: select({
    '1': 'La primera nota se ha quedado por debajo. Súbela un poco.',
    '2': 'La segunda nota se ha quedado por debajo. Súbela un poco.',
    '3': 'La tercera nota se ha quedado por debajo. Súbela un poco.',
    '4': 'La cuarta nota se ha quedado por debajo. Súbela un poco.',
    '5': 'La quinta nota se ha quedado por debajo. Súbela un poco.',
    '6': 'La sexta nota se ha quedado por debajo. Súbela un poco.',
    other: 'La nota número {nth} se ha quedado por debajo. Súbela un poco.',
  }),
  flatUp: select({
    '1': 'La primera nota ha quedado un pelo por debajo. Cántala más aguda.',
    '2': 'La segunda nota ha quedado un pelo por debajo. Cántala más aguda.',
    '3': 'La tercera nota ha quedado un pelo por debajo. Cántala más aguda.',
    '4': 'La cuarta nota ha quedado un pelo por debajo. Cántala más aguda.',
    '5': 'La quinta nota ha quedado un pelo por debajo. Cántala más aguda.',
    '6': 'La sexta nota ha quedado un pelo por debajo. Cántala más aguda.',
    other:
      'La nota número {nth} ha quedado un pelo por debajo. Cántala más aguda.',
  }),
  sharpEase: select({
    '1': 'La primera nota se ha ido por encima. Bájala poco a poco.',
    '2': 'La segunda nota se ha ido por encima. Bájala poco a poco.',
    '3': 'La tercera nota se ha ido por encima. Bájala poco a poco.',
    '4': 'La cuarta nota se ha ido por encima. Bájala poco a poco.',
    '5': 'La quinta nota se ha ido por encima. Bájala poco a poco.',
    '6': 'La sexta nota se ha ido por encima. Bájala poco a poco.',
    other: 'La nota número {nth} se ha ido por encima. Bájala poco a poco.',
  }),
  sharpDown: select({
    '1': 'La primera nota ha quedado un pelo por encima. Baja un poco.',
    '2': 'La segunda nota ha quedado un pelo por encima. Baja un poco.',
    '3': 'La tercera nota ha quedado un pelo por encima. Baja un poco.',
    '4': 'La cuarta nota ha quedado un pelo por encima. Baja un poco.',
    '5': 'La quinta nota ha quedado un pelo por encima. Baja un poco.',
    '6': 'La sexta nota ha quedado un pelo por encima. Baja un poco.',
    other: 'La nota número {nth} ha quedado un pelo por encima. Baja un poco.',
  }),
  otherWas: 'Has cantado un {sung}. Esa nota era un {target}.',
  otherLanded: 'Eso era un {sung}. Yo he cantado un {target}.',
  slidLand: 'Llega a cada nota antes de pasar a la siguiente.',
  slidStay: 'Quédate un momento en cada nota y luego pasa a la siguiente.',
  silentAfter: 'No te he oído. Repítela después de mi última nota.',
  silentTurn:
    'No me ha llegado nada. Cuando acabe mi última nota, es tu turno.',

  // ── After each phrase ──
  allCount: plural({
    one: '{n} nota. Siguiente frase.',
    many: '{n} de notas. Siguiente frase.',
    other: 'Las {n} notas. Siguiente frase.',
  }),
  allPitch: 'Todas afinadas. Aquí va la siguiente.',
  someNext: plural({
    one: '{landed} de {n}. Vamos con la siguiente.',
    many: '{landed} de {n}. Vamos con la siguiente.',
    other: '{landed} de {n}. Vamos con la siguiente.',
  }),
  someOn: plural({
    one: '{landed} de {n} afinada. Siguiente frase.',
    many: '{landed} de {n} afinadas. Siguiente frase.',
    other: '{landed} de {n} afinadas. Siguiente frase.',
  }),
  replayOnce: 'Una vez más. Escucha.',
  replayAgain: 'Aquí la tienes otra vez.',

  // ── At the result: the run's `{n}` notes ──
  resultAll: plural({
    one: '{n} nota afinada.',
    many: '{n} de notas afinadas.',
    other: 'Las {n} notas, afinadas.',
  }),
  resultEvery: plural({
    one: 'Todas las notas afinadas: {n} de {n}.',
    many: 'Todas las notas afinadas: {n} de {n}.',
    other: 'Todas las notas afinadas: {n} de {n}.',
  }),
  leapsFlat:
    'Tus saltos hacia arriba se han quedado por debajo. Cántalos más agudos.',
  stepsSharp:
    'Al bajar, las notas se han quedado por encima. Déjalas caer un poco más.',
  endsSlipped:
    'Las últimas notas se han escapado. Mantén un momento el final de cada frase.',
  resultOn: plural({
    one: '{landed} de {n} afinada.',
    many: '{landed} de {n} afinadas.',
    other: '{landed} de {n} afinadas.',
  }),
  resultStars: plural({
    one: '{landed} de {n} estrella encendida.',
    many: '{landed} de {n} de estrellas encendidas.',
    other: '{landed} de {n} estrellas encendidas.',
  }),
  bestLevel: plural({
    one: 'Nueva mejor marca en {level}: {landed} de {n}.',
    many: 'Nueva mejor marca en {level}: {landed} de {n}.',
    other: 'Nueva mejor marca en {level}: {landed} de {n}.',
  }),
  againNew: 'Frases nuevas, el mismo nivel.',
  againFresh: 'Otras frases. El mismo nivel.',

  // ── At rest ──
  restOff:
    'Un minuto sin oír tu voz, así que el micrófono está desactivado. Tócalo para cantar.',
  leftStopped:
    'Esa ronda se ha parado al salir de la app. Toca el micrófono para empezar otra vez.',
} satisfies Translation<EchoMercMessages>)
