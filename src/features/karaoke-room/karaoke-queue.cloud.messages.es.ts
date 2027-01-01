// ============================================================
// Songs on their way in: why one is refused, what each waits for, and what
// can be done about it, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// All of it is said of `la canción`. "Nothing was used" is one sentence in every
// place: `No se ha usado ninguna canción.` The studio of the English is the
// server here, `nuestro servidor`, so nobody takes it for the Karaoke studio;
// what the app does on its own begins with `se`. A line marked MONEY promises
// what its English does.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeQueueMessages } from './karaoke-queue.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-queue-cloud.es', {
  // ── Why a song cannot be sent ──
  // MONEY: each paragraph ends by saying that nothing was used.
  empty: 'Este archivo está vacío',
  emptyText:
    'Elige {title} otra vez en Archivos. No se ha usado ninguna canción.',
  notASong: 'Este archivo no se puede separar',
  notASongText:
    'Las canciones pueden ser MP3, M4A, WAV o FLAC, y {title} no lo es. No se ha usado ninguna canción.',
  tooBig: 'Esta canción es demasiado grande',
  tooBigText:
    'Se pueden separar canciones de hasta 50\u00a0MB, y {title} ocupa {mb}\u00a0MB. No se ha usado ninguna canción.',
  tooLong: 'Esta canción es demasiado larga',
  tooLongText:
    'Se pueden separar canciones de hasta 12 minutos, y {title} dura {length}. No se ha usado ninguna canción.',
  noRoom: select({
    phone: 'No hay espacio suficiente en este teléfono',
    iPad: 'No hay espacio suficiente en este iPad',
    tablet: 'No hay espacio suficiente en esta tableta',
  }),
  noRoomText:
    'Libera unos {mb}\u00a0MB y vuelve a intentarlo. No se ha usado ninguna canción.',
  noRoomForCopyText:
    'Libera algo de espacio y vuelve a intentarlo. No se ha usado ninguna canción.',
  onItsWay: '{title} ya está en camino',
  onItsWayText:
    'Aparecerá entre tus canciones en cuanto se pueda cantar. No se ha usado ninguna canción.',
  alreadyYours: '{title} ya está entre tus canciones',
  alreadyYoursText: 'No se ha usado ninguna canción.',
  queueFull: 'La cola está llena',
  queueFullText:
    'Pueden esperar hasta 15 canciones a la vez. Importa esta cuando termine alguna. No se ha usado ninguna canción.',

  // ── A row of the queue: how far its song has got ──
  // The studio's card says this one too.
  waitingTurn: 'Pendiente de envío',
  waitingNetwork: select({
    phone:
      'Esperando conexión. Se envía en cuanto el teléfono vuelva a tenerla.',
    iPad: 'Esperando conexión. Se envía en cuanto el iPad vuelva a tenerla.',
    tablet:
      'Esperando conexión. Se envía en cuanto la tableta vuelva a tenerla.',
  }),
  waitingSongs: 'Esperando a que vuelvas a tener canciones',
  waitingSubscribe: 'En espera: suscríbete para seguir',
  sending: 'Enviando · {percent}',
  sendingAgain: 'Enviando otra vez · {percent}',
  sendingAgainClosed:
    'Enviando otra vez · {percent}. La app se cerró antes de terminar.',
  busy: 'Nuestro servidor está ocupado. Se vuelve a intentar dentro de un minuto.',
  queued: 'Esperando turno en nuestro servidor',
  separating: 'Separando · {percent}',
  saving: select({
    phone: 'Guardando en este teléfono',
    iPad: 'Guardando en este iPad',
    tablet: 'Guardando en esta tableta',
  }),

  // ── A row whose song did not get there ──
  // MONEY.
  notSeparated: 'No se ha podido separar esta canción. No se te descuenta.',
  onlyPart: 'Nuestro servidor solo tiene una parte de esta canción.',
  expired: select({
    phone:
      'Esta canción caducó en nuestro servidor antes de llegar a tu teléfono.',
    iPad: 'Esta canción caducó en nuestro servidor antes de llegar a tu iPad.',
    tablet:
      'Esta canción caducó en nuestro servidor antes de llegar a tu tableta.',
  }),
  storageFull: select({
    phone:
      'No hay espacio suficiente en este teléfono. Libera unos 20\u00a0MB.',
    iPad: 'No hay espacio suficiente en este iPad. Libera unos 20\u00a0MB.',
    tablet:
      'No hay espacio suficiente en esta tableta. Libera unos 20\u00a0MB.',
  }),
  notSaved: select({
    phone: 'No se ha podido guardar la canción en este teléfono.',
    iPad: 'No se ha podido guardar la canción en este iPad.',
    tablet: 'No se ha podido guardar la canción en esta tableta.',
  }),
  // MONEY.
  notSent:
    'No se ha podido enviar esta canción. No se ha usado ninguna canción.',
  copyGone: select({
    phone:
      'La copia de esta canción ya no está en este teléfono. Elígela otra vez en Archivos.',
    iPad: 'La copia de esta canción ya no está en este iPad. Elígela otra vez en Archivos.',
    tablet:
      'La copia de esta canción ya no está en esta tableta. Elígela otra vez en Archivos.',
  }),

  // ── What can be done about it ──
  // MONEY.
  againUses: 'Separarla otra vez usa una canción.',
  againFree:
    'Nuestro servidor la guarda cerca de un día, y reintentarlo no usa ninguna canción.',
  separateAgain: 'Separar otra vez',
  askSupport: 'Pedir ayuda',
  tryAgain: 'Reintentar',
  subscribe: 'Suscribirse',
  remove: 'Quitar',

  // ── While a song is sent ──
  keepOpen: 'Deja Mercury Pitch en pantalla hasta que se envíe {title}.',

  // ── Once it is ready ──
  ready: '{title} ya se puede cantar.',
  open: 'Abrir',
  newSong: 'Nueva',

  // ── A song whose file has no name ──
  untitled: 'Canción sin título',
} satisfies Translation<KaraokeQueueMessages>)
