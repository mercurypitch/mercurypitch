// ============================================================
// Why a song did not cross, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// Both devices read many of these, so a line names "el dispositivo que recibe la
// canción" or "el que la envía" where the English says "this device".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncReasonMessages } from './sync-reason.messages'

export const MESSAGES = registerCatalog('i18n:sync-reason.es', {
  // ── The song was on its way, or about to be ──
  stoppedAnswering:
    'El otro dispositivo ha dejado de responder. Comprueba que no está en reposo y que sigue en la misma red wifi, y vuelve a intentarlo.',
  stoppedSending:
    'El envío se ha parado. Comprueba que ninguno de los dos dispositivos está en reposo y que siguen en la misma red.',
  connectionClosed: 'Se ha cerrado la conexión con el otro dispositivo.',
  closedBeforeOffer:
    'La conexión con el otro dispositivo se ha cerrado antes de poder ofrecer la canción.',
  partNotHere: 'Esa parte no está en el paquete de la canción.',
  partNeverPacked:
    'El otro dispositivo ha pedido una parte que no está en este paquete.',
  partNotIntact: select({
    'stem:vocal': 'La pista de voz ha llegado dañada.',
    'stem:instrumental': 'La pista instrumental ha llegado dañada.',
    prep: 'La letra y las notas han llegado dañadas.',
  }),
  sentTooMuch: 'Ha llegado más de lo que se había anunciado.',
  transferUnfinished: 'El envío no se ha completado.',
  importUnfinished: 'La importación no se ha completado.',
  notAccepted: 'El otro dispositivo no ha aceptado la canción.',

  // ── The song never left the sending device ──
  notConnected: 'Ya no hay conexión con el otro dispositivo.',
  relayed:
    'Estos dispositivos solo han podido conectarse a través de un servidor intermedio, y las canciones son demasiado grandes para enviarlas así. Conecta los dos a la misma red wifi y vuelve a intentarlo.',
  routeUnknown:
    'No se ha podido confirmar una conexión directa entre estos dispositivos, así que la canción no se ha enviado. Espera un momento y vuelve a tocar «Enviar».',
  noRoomThereRoughly:
    'En {device} quedan unos {free} libres y esta canción necesita unos {needs}. Libera espacio allí y vuelve a intentarlo.',
  noRoomThereRoughlyUnnamed:
    'En ese dispositivo quedan unos {free} libres y esta canción necesita unos {needs}. Libera espacio allí y vuelve a intentarlo.',
  noRoomThere:
    'En {device} quedan unos {free} libres y esta canción necesita {needs}.',
  noRoomThereUnnamed:
    'En ese dispositivo quedan unos {free} libres y esta canción necesita {needs}.',
  droppedWhilePacking:
    'La conexión con el otro dispositivo se ha cortado mientras se empaquetaba la canción.',
  closedBeforeSent:
    'La conexión se ha cerrado antes de poder enviar la canción.',
  notPacked: 'No se ha podido empaquetar la canción.',
  notOnDevice: 'Esa canción no está en el dispositivo que la envía.',
  notSeparated: 'La voz y la música de esa canción aún no están separadas.',
  noHash:
    'A esa canción le falta su huella digital, así que otros dispositivos no pueden reconocerla.',
  noStems: 'Esa canción no tiene pistas guardadas que enviar.',
  cannotEncode:
    'El dispositivo que envía la canción no puede codificar audio, así que no se puede compartir.',
  packingStopped: 'Se ha dejado de empaquetar la canción.',
  nothingEncoded: 'La codificación del audio no ha dado ningún resultado.',

  // ── The receiving device ──
  stoppedPreparing: 'El otro dispositivo ha dejado de preparar esa canción.',
  stoppedBeforeReady:
    'El otro dispositivo ha parado antes de que la canción estuviera lista.',
  unreadable:
    'El dispositivo que recibe no ha podido leer la canción. Puede que necesite actualizar la app.',
  busy: 'El otro dispositivo sigue ocupado con la canción anterior.',
  noRoomHere:
    'En el dispositivo que recibe quedan unos {free} libres para la app (de {quota}), y la canción necesita {needs}.',
  noRoomForPart: select({
    'stem:vocal':
      'En el dispositivo que recibe no cabe la pista de voz. Permite {quota} para la app, y {used} ya están en uso. Libera espacio o elimina una canción que ya no necesites, y vuelve a intentarlo.',
    'stem:instrumental':
      'En el dispositivo que recibe no cabe la pista instrumental. Permite {quota} para la app, y {used} ya están en uso. Libera espacio o elimina una canción que ya no necesites, y vuelve a intentarlo.',
  }),
  noRoomForPartUnsized: select({
    'stem:vocal':
      'En el dispositivo que recibe no cabe la pista de voz. Libera espacio o elimina una canción que ya no necesites, y vuelve a intentarlo.',
    'stem:instrumental':
      'En el dispositivo que recibe no cabe la pista instrumental. Libera espacio o elimina una canción que ya no necesites, y vuelve a intentarlo.',
  }),
  partNotSaved: select({
    'stem:vocal':
      'No se ha podido guardar la pista de voz en el dispositivo que recibe ({detail}).',
    'stem:instrumental':
      'No se ha podido guardar la pista instrumental en el dispositivo que recibe ({detail}).',
  }),
  partNotSavedUnsaid: select({
    'stem:vocal':
      'No se ha podido guardar la pista de voz en el dispositivo que recibe.',
    'stem:instrumental':
      'No se ha podido guardar la pista instrumental en el dispositivo que recibe.',
  }),
  noAudio: 'El paquete no traía ningún audio que se pueda guardar.',
  notReadableBack:
    'La canción se ha guardado, pero no se ha podido volver a leer en el dispositivo que recibe.',
  notRecorded: 'No se han podido guardar los datos de la canción recibida.',
  notRolledBack:
    'La importación no se ha completado, y parte de lo que se guardó no se ha podido borrar.',
  ranOutThere:
    'El otro dispositivo se ha quedado sin espacio para esta canción. Libera espacio allí y vuelve a intentarlo.',
  notSavedThere:
    'El otro dispositivo no ha podido guardar esta canción. En su pantalla dice por qué.',

  // ── The two devices, whatever the song ──
  left: 'El otro dispositivo ha salido de la sesión.',
  sessionClosed: 'La sesión de sincronización se ha cerrado.',
  sessionEnded: 'La sesión de sincronización ha terminado.',
  linkLost: 'Se ha perdido la conexión entre los dispositivos.',
  couldNotOpen:
    'No se ha podido abrir una sesión de sincronización. Comprueba la conexión y vuelve a intentarlo.',
  notACode: 'Eso no parece un código de sincronización.',
  noAnswer:
    'No hay respuesta para ese código. Compruébalo en el otro dispositivo y vuelve a intentarlo.',
  nobodyJoined:
    'Ningún dispositivo se ha conectado con ese código. Comprueba el código en el otro dispositivo y que los dos están en la misma red wifi, y vuelve a intentarlo.',
  notBack:
    'El otro dispositivo no ha vuelto. Puede volver a entrar con el mismo código.',
  songGone: 'Esa canción ya no está en este dispositivo.',
  restPeerGone:
    'El otro dispositivo ha salido de la sesión, así que las canciones en espera no se han enviado.',
  restLinkDead:
    'La conexión con el otro dispositivo no funciona, así que las canciones en espera no se han enviado.',
  restPeerBusy:
    'El otro dispositivo sigue ocupado con una canción anterior, así que las demás no se han enviado.',
  idleStopped:
    'La sesión de sincronización se ha cerrado tras 10 minutos sin actividad.',
} satisfies Translation<SyncReasonMessages>)
