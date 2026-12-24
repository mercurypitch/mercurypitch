// ============================================================
// The sync dialog, in Spanish (es-ES): songs from one device to another
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Conexión con {device}` stands for "Connected", whose participle would
// have to agree with whatever the other device is called.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SyncDevicesMessages } from './sync-devices.messages'

export const MESSAGES = registerCatalog('i18n:sync-devices.es', {
  title: 'Sincronizar con otro dispositivo',
  disconnect: 'Desconectar',
  close: 'Cerrar',
  previewBuild:
    'Esta es una versión de prueba sin el servidor de salas, así que aquí los dispositivos no pueden encontrarse. La sincronización funciona en la app real, con los dos dispositivos en la misma red wifi.',

  // ── The two big buttons ──
  receiveName: 'Recibir canciones en este dispositivo',
  receiveLine:
    'Verás un código para escribirlo en el dispositivo que tiene las canciones.',
  sendName: 'Enviar canciones desde este dispositivo',
  sendLine:
    'Escribe el código que muestra el dispositivo que las va a recibir.',
  sameWifi: 'Los dos dispositivos tienen que estar en la misma red wifi.',

  // ── The receiving device ──
  waiting: 'Esperando a que escribas el código en tu otro dispositivo…',
  notOpen: 'La sesión de sincronización no está abierta.',
  opening: 'Abriendo una sesión de sincronización…',
  tryAgain: 'Reintentar',
  scanName: 'Escanea para enviar canciones a este dispositivo',
  scanHint: 'o escanea esto con tu teléfono',
  receiveHint:
    'En el dispositivo que tiene tus canciones, abre la sala Karaoke, toca el botón de sincronizar, elige «Enviar canciones» y escribe este código.',
  ownRoom: 'Este dispositivo tiene {free} libres para canciones.',
  ownRoomOf:
    'Este dispositivo tiene {free} libres para canciones (de los {quota} que permite el navegador).',
  ownRoomLow:
    'No es mucho: la mayoría de las canciones necesitan de 5 a 15\u00a0MB, y una larga, más.',

  // ── The sending device, before it is connected ──
  codeHint: 'Código del otro dispositivo',
  connect: 'Conectar',
  connecting: 'Conectando…',
  sendHint:
    'En el dispositivo que va a recibir las canciones, abre la sala Karaoke, toca el botón de sincronizar y elige «Recibir canciones». Ahí verás el código que tienes que escribir aquí.',
  connectingOther: 'Conectando con el otro dispositivo…',

  // ── Connected ──
  connected: 'Conexión con {device}',
  connectedFree: 'Conexión con {device}, {free} libres',
  anotherDevice: 'otro dispositivo',
  thatDevice: 'ese dispositivo',
  nearlyFull:
    'Ese dispositivo está casi lleno. Las canciones que no le caben están marcadas abajo.',
  allSongs: 'Todas las canciones',
  selectAll: 'Seleccionar todas',
  selectMissing: 'Seleccionar las que faltan',
  selectInGroup: '{select} en este grupo',

  // ── A song's row ──
  sendSong: 'Enviar {song}',
  thisSong: 'esta canción',
  untitled: 'Canción sin título',
  tooBig: ', unos {size}, demasiado grande para ese dispositivo',
  alreadyThere: ', ya está en ese dispositivo',
  gettingReady: ', preparándola para enviarla…',
  noAudio: ', su audio no está en este dispositivo, así que no se puede enviar',
  nothingToSend:
    'Aún no hay canciones que enviar. Las nuevas aparecen aquí cuando están listas.',
  send: 'Enviar',
  sendSongs: plural({
    one: 'Enviar {n} canción ({size})',
    many: 'Enviar {n} de canciones ({size})',
    other: 'Enviar {n} canciones ({size})',
  }),
  tooMuch:
    'Es más de lo que cabe en {device}. Desmarca algunas canciones y vuelve a intentarlo.',
  queued: plural({
    one: '{n} más en espera',
    many: '{n} más en espera',
    other: '{n} más en espera',
  }),
  stopAfter: 'Parar después de esta',

  // ── The songs sent and received ──
  clearFinished: 'Quitar las terminadas',
  packing: 'Empaquetando {pct}\u00a0%',
  preparing: 'Preparándose. Puede tardar un minuto',
  transferring: '{state} {pct}\u00a0%',
  sending: 'Enviando',
  receiving: 'Recibiendo',
  sent: 'Enviada',
  received: 'En tu biblioteca',
  alreadyOut: 'Ya estaba allí',
  alreadyIn: 'Ya estaba aquí',
  failed: 'Sin terminar',
  // The speed in brackets: the figures bring decimal commas of their own.
  numbers: '{size} en {time} ({speed})',
  closing:
    'Puedes cerrar esta ventana: el envío sigue, con un pequeño indicador en la esquina, y los dispositivos siguen conectados.',
} satisfies Translation<SyncDevicesMessages>)
