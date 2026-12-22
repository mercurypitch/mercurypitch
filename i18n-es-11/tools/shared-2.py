"""shared-2.py <worktree>: the Spanish of shared part 2: two devices, the sync's session and reasons, the chip's line,
and the TV's stage (five catalogs). Written on the builder's modules before its hand-back: check every key against the
final English with i18n-es-10/tools/keys.py."""
import sys, os
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
L = sys.argv[1] + '/src/lib/sync/'
T = sys.argv[1] + '/src/lib/tv-stage/'
R = sys.argv[1] + '/src/stores/'
for d in (L, T, R): os.makedirs(d, exist_ok=True)

W(L + 'device-label.messages.es.ts',
  "The names of the other device",
  ['',
   'A name takes its article and no capital here, unlike the English: every line',
   'of ours has it inside a sentence ("Conexión con el iPhone").'],
  'SyncDeviceMessages', 'device-label', 'i18n:sync-device', '''\
  device: select({
    tv: 'el televisor',
    iphone: 'el iPhone',
    ipad: 'el iPad',
    'android-phone': 'el teléfono Android',
    'android-tablet': 'la tableta Android',
    computer: 'el ordenador',
    unknown: 'otro dispositivo',
  }),
''')

W(L + 'sync-reason.messages.es.ts',
  "Why a song did not cross",
  ['',
   'Both devices read many of these, so a line names "el dispositivo que recibe la',
   'canción" or "el que la envía" where the English says "this device".'],
  'SyncReasonMessages', 'sync-reason', 'i18n:sync-reason', '''\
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
  notSeparated:
    'La voz y la música de esa canción aún no están separadas.',
  noHash:
    'A esa canción le falta su huella digital, así que otros dispositivos no pueden reconocerla.',
  noStems: 'Esa canción no tiene pistas guardadas que enviar.',
  cannotEncode:
    'El dispositivo que envía la canción no puede codificar audio, así que no se puede compartir.',
  packingStopped: 'Se ha dejado de empaquetar la canción.',
  nothingEncoded:
    'La codificación del audio no ha dado ningún resultado.',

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
  notRecorded:
    'No se han podido guardar los datos de la canción recibida.',
  notRolledBack:
    'La importación no se ha completado, y parte de lo que se guardó no se ha podido borrar.',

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
''')

W(L + 'sync-session.messages.es.ts',
  "A sync session's notices",
  ['',
   'A reason is a sentence with its own capital, so a full stop comes before it',
   'where the English has a colon.'],
  'SyncSessionMessages', 'sync-session', 'i18n:sync-session', '''\
  reconnected: 'Vuelve a haber conexión con {device}.',
  peerLeft: 'El otro dispositivo ha salido de la sesión de sincronización.',
  sent: '«{title}» ya está en el otro dispositivo.',
  received: 'Ha llegado «{title}». Está en tu biblioteca.',
  notSent: '«{title}» no ha llegado al otro dispositivo. {why}',
  notReceived: '«{title}» no ha llegado bien. {why}',
  untitled: 'Canción sin título',
''')

W(R + 'sync-summary.messages.es.ts',
  "A sync session in one line",
  ['',
   'The chip has room for 40 characters, a device\'s name included ("la tableta',
   'Android"), so the line says `conexión` for the session and drops what the',
   'chip\'s own icon says.'],
  'SyncSummaryMessages', 'sync-summary', 'i18n:sync-summary', '''\
  moving: select({
    packing: 'Empaquetando «{title}»: {pct}\\u00a0%',
    sending: 'Enviando «{title}»: {pct}\\u00a0%',
    receiving: 'Recibiendo «{title}»: {pct}\\u00a0%',
  }),
  preparing: 'Preparando «{title}»',
  ready: 'Conexión lista con {device}',
  readyUnnamed: 'Conexión lista con otro dispositivo',
  waiting: 'Esperando al otro dispositivo',
  queued: @@{line} · {n} más en espera|{line} · {n} más en espera|{line} · {n} más en espera@@,
''')

W(T + 'tv-stage.messages.es.ts',
  "The TV's stage",
  [],
  'TvStageMessages', 'tv-stage', 'i18n:tv-stage', '''\
  paused: 'En pausa',
  ready: 'Todo listo para cantar',
  next: 'Siguiente verso',
  press: select({
    phone: 'Toca «Reproducir» en tu teléfono para empezar',
    iPad: 'Toca «Reproducir» en tu iPad para empezar',
    tablet: 'Toca «Reproducir» en tu tableta para empezar',
  }),
  choose: select({
    phone: 'Elige una canción en tu teléfono',
    iPad: 'Elige una canción en tu iPad',
    tablet: 'Elige una canción en tu tableta',
  }),
  sing: 'Canta para puntuar',
''')
