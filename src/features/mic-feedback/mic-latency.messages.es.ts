// ============================================================
// The microphone's latency, in Spanish (es-ES): the wizard that measures it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). A
// run of the wizard is `medición`: `ronda` is a go at an exercise. The iPhone
// writes `Duplicar Pantalla` for Screen Mirroring.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicLatencyMessages } from './mic-latency.messages'

export const MESSAGES = registerCatalog('i18n:mic-latency.es', {
  group: 'Calibración de la latencia del micrófono',
  title: 'Latencia del micrófono',
  close: 'Cerrar la calibración de la latencia',

  // ── Before a run ──
  intro: plural({
    one: 'Tu dispositivo tarda un momento en reproducir un sonido y otro en captarlo. Por ese desfase, una nota que cantas llega tarde respecto a la referencia, y la puntuación te echa la culpa a ti. Esto reproduce {n} clic por los altavoces, espera a oírlo de vuelta y mide el desfase.',
    many: 'Tu dispositivo tarda un momento en reproducir un sonido y otro en captarlo. Por ese desfase, una nota que cantas llega tarde respecto a la referencia, y la puntuación te echa la culpa a ti. Esto reproduce {n} de clics por los altavoces, espera a oírlos de vuelta y mide el desfase.',
    other:
      'Tu dispositivo tarda un momento en reproducir un sonido y otro en captarlo. Por ese desfase, una nota que cantas llega tarde respecto a la referencia, y la puntuación te echa la culpa a ti. Esto reproduce {n} clics por los altavoces, espera a oírlos de vuelta y mide el desfase.',
  }),
  speakers:
    'Usa altavoces, no auriculares: el micrófono tiene que oír los clics. Pon un volumen moderado y guarda silencio los pocos segundos que dura.',
  tvNote:
    'En un televisor, acerca el teléfono al altavoz del televisor y desactiva su volumen automático, si lo tiene: puede tapar los clics.',
  current: 'Ahora está en {latency} para esta entrada.',
  currentOnRoute: 'Ahora está en {latency} para esta entrada por {route}.',
  currentNotOnRoute:
    'Ahora está en {latency} para esta entrada, sin medir aún por {route}. Si la mides ahora, el valor nuevo solo se guarda para {route}.',
  start: 'Empezar',
  clear: 'Borrar compensación',

  // ── During a run ──
  listening: 'Escuchando. Guarda silencio.',

  // ── After a run ──
  roundTrip: '{latency} de ida y vuelta',
  matched: plural({
    one: 'Coincide {hits} de {n} clic, con una dispersión de {spread}\u00a0ms. Una dispersión amplia significa que había ruido y que vale la pena repetir la medición.',
    many: 'Coinciden {hits} de {n} de clics, con una dispersión de {spread}\u00a0ms. Una dispersión amplia significa que había ruido y que vale la pena repetir la medición.',
    other:
      'Coinciden {hits} de {n} clics, con una dispersión de {spread}\u00a0ms. Una dispersión amplia significa que había ruido y que vale la pena repetir la medición.',
  }),
  matchedNoSpread: plural({
    one: 'Coincide {hits} de {n} clic. Una dispersión amplia significa que había ruido y que vale la pena repetir la medición.',
    many: 'Coinciden {hits} de {n} de clics. Una dispersión amplia significa que había ruido y que vale la pena repetir la medición.',
    other:
      'Coinciden {hits} de {n} clics. Una dispersión amplia significa que había ruido y que vale la pena repetir la medición.',
  }),
  useThis: 'Usar este valor',
  measureAgain: 'Medir otra vez',
  tryAgain: 'Reintentar',

  // ── A run that went wrong ──
  nothingRecorded:
    'No se ha grabado nada. Comprueba el micrófono y vuelve a intentarlo.',
  noMicrophone:
    'No se ha podido abrir el micrófono. Permite el acceso al micrófono y vuelve a intentarlo.',
  moved:
    'El sonido ha pasado a otra salida desde esa medición. Repítela donde vayas a cantar.',
  notHeard:
    'Los clics no han vuelto. Usa altavoces en lugar de auriculares, sube el volumen y comprueba que el micrófono no esté silenciado.',
  tooFewHits:
    'Solo se han distinguido unos pocos clics entre el ruido. Con menos ruido alrededor, o un poco más de volumen, debería bastar.',
  outOfRange:
    'Los valores no coinciden entre sí: seguramente se ha tomado otro ruido por un clic. Vale la pena repetir la medición.',
  noNumber: 'La medición no ha dado un valor que se pueda usar.',
  notHeardTv:
    'Los clics no han vuelto. Comprueba que el sonido sale por el televisor con el volumen alto, acerca el teléfono a su altavoz y vuelve a intentarlo.',
  notHeardSpeaker:
    'Los clics no han vuelto. Comprueba que el sonido sale por el altavoz con el volumen alto y vuelve a intentarlo.',
  tooFewHitsTv:
    'Solo han vuelto con claridad unos pocos clics del televisor. Acerca el teléfono a su altavoz, desactiva su volumen automático (suele llamarse Auto Volume o AI Sound) y vuelve a intentarlo.',
  tooFewHitsSpeaker:
    'Solo han vuelto con claridad unos pocos clics del altavoz. Acércale el teléfono, sube un poco el volumen y vuelve a intentarlo.',
  theTv: 'El televisor',
  theSpeaker: 'El altavoz',
  tooLate: select({
    airplay:
      '{from} reproduce el sonido unos {seconds}\u00a0s después de que el teléfono lo envíe, demasiado tarde para cantar a la vez, así que no se ha guardado ningún valor. Si al televisor solo va el sonido, usa mejor Duplicar Pantalla, que envía la imagen con el sonido, y mucho antes.',
    hdmi: '{from} reproduce el sonido unos {seconds}\u00a0s después de que el teléfono lo envíe, demasiado tarde para cantar a la vez, así que no se ha guardado ningún valor. Activa el modo de juego del televisor, si lo tiene, y vuelve a intentarlo.',
    bluetooth:
      '{from} reproduce el sonido unos {seconds}\u00a0s después de que el teléfono lo envíe, demasiado tarde para cantar a la vez, así que no se ha guardado ningún valor. Usa mejor el altavoz del teléfono, o uno con cable.',
  }),

  // ── Notices, once the panel closes ──
  set: 'Latencia del micrófono fijada en {number}\u00a0ms para esta entrada.',
  setOnRoute:
    'Latencia del micrófono fijada en {number}\u00a0ms para esta entrada por {route}.',
  cleared: 'Se ha borrado la compensación de latencia del micrófono.',
  clearedOnRoute:
    'Se ha borrado la compensación de latencia del micrófono para {route}.',
} satisfies Translation<MicLatencyMessages>)
