"""cloud-2.py <worktree>: the Spanish of a song's import, its queue and Play's review access (three catalogs, all Cloud's)."""
import sys
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
R = sys.argv[1] + '/src/features/karaoke-room/'

W(R + 'karaoke-import.cloud.messages.es.ts',
  'Import a song: the button, and the sheet that asks first',
  ['',
   'A song is imported (`importar`) and separated (`separar`), as everywhere. The',
   "studio's guide quotes two of these buttons, `Importar una canción` and",
   '`Separar`. Mercury Pitch is left `en pantalla`: the name has no gender to',
   'agree with, and an app left for another one may stop sending too. A line',
   'marked MONEY promises what its English does.'],
  'SongImportMessages', 'karaoke-import.cloud', 'i18n:karaoke-import-cloud', '''\
  // ── The row at the head of the room's songs ──
  importSong: 'Importar una canción',

  // ── The sheet that asks before a song is sent ──
  separateOne: '¿Separar esta canción?',
  separateMore: @@¿Separar {n} canción?|¿Separar {n} de canciones?|¿Separar {n} canciones?@@,
  sends: select({
    one: 'Esta canción se envía a nuestro servidor, que separa la voz de la música.',
    more: 'Estas canciones se envían a nuestro servidor, que separa la voz de la música.',
  }),
  keepOpenOne: select({
    halfMinute:
      'Deja Mercury Pitch en pantalla mientras se envía, cerca de medio minuto.',
    minute:
      'Deja Mercury Pitch en pantalla mientras se envía, cerca de un minuto.',
  }),
  keepOpenMore: select({
    halfMinute:
      'Deja Mercury Pitch en pantalla mientras se envían, cerca de medio minuto.',
    minute:
      'Deja Mercury Pitch en pantalla mientras se envían, cerca de un minuto.',
  }),
  keepOpenMinutes: @@Deja Mercury Pitch en pantalla mientras se envían, cerca de {n} minuto.|Deja Mercury Pitch en pantalla mientras se envían, cerca de {n} de minutos.|Deja Mercury Pitch en pantalla mientras se envían, cerca de {n} minutos.@@,
  carriesOn: 'La separación sigue aunque salgas.',
  leftOut: 'Se queda fuera: {title}. {why}.',
  noneLeft: 'No te quedan canciones para ella',
  separate: 'Separar',
  cancel: 'Cancelar',

  // ── The sheet for a month whose songs are used ──
  usedUp: 'No te quedan canciones este mes',
  // MONEY.
  stillPlay: select({
    phone:
      'Las canciones que has importado se quedan en este teléfono y puedes seguir cantándolas.',
    iPad: 'Las canciones que has importado se quedan en este iPad y puedes seguir cantándolas.',
    tablet:
      'Las canciones que has importado se quedan en esta tableta y puedes seguir cantándolas.',
  }),
  ok: 'Entendido',
''')

W(R + 'karaoke-queue.cloud.messages.es.ts',
  'Songs on their way in: why one is refused, what each waits for, and what\n// can be done about it',
  ['',
   'All of it is said of `la canción`. "Nothing was used" is one sentence in every',
   'place: `No se ha usado ninguna canción.` The studio of the English is the',
   'server here, `nuestro servidor`, so nobody takes it for the Karaoke studio;',
   'what the app does on its own begins with `se`. A line marked MONEY promises',
   'what its English does.'],
  'KaraokeQueueMessages', 'karaoke-queue.cloud', 'i18n:karaoke-queue-cloud', '''\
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
    'Se pueden separar canciones de hasta 50\\u00a0MB, y {title} ocupa {mb}\\u00a0MB. No se ha usado ninguna canción.',
  tooLong: 'Esta canción es demasiado larga',
  tooLongText:
    'Se pueden separar canciones de hasta 12 minutos, y {title} dura {length}. No se ha usado ninguna canción.',
  noRoom: select({
    phone: 'No hay espacio suficiente en este teléfono',
    iPad: 'No hay espacio suficiente en este iPad',
    tablet: 'No hay espacio suficiente en esta tableta',
  }),
  noRoomText:
    'Libera unos {mb}\\u00a0MB y vuelve a intentarlo. No se ha usado ninguna canción.',
  noRoomForCopyText:
    'Libera algo de espacio y vuelve a intentarlo. No se ha usado ninguna canción.',
  onItsWay: '{title} ya está en camino',
  onItsWayText:
    'Aparece entre tus canciones en cuanto se puede cantar. No se ha usado ninguna canción.',
  alreadyYours: '{title} ya está entre tus canciones',
  alreadyYoursText: 'No se ha usado ninguna canción.',
  queueFull: 'La cola está llena',
  queueFullText:
    'Como máximo esperan 15 canciones a la vez. Importa esta cuando termine alguna. No se ha usado ninguna canción.',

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
  waitingSongs: 'Esperando tus próximas canciones',
  waitingSubscribe: 'En espera: suscríbete para seguir',
  sending: 'Enviando · {percent}',
  sendingAgain: 'Enviando otra vez · {percent}',
  sendingAgainClosed:
    'Enviando otra vez · {percent}. La app se cerró antes de terminar.',
  busy: 'Nuestro servidor está ocupado. Se vuelve a intentar en un minuto.',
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
  expired: select({
    phone:
      'Esta canción caducó en nuestro servidor antes de llegar a tu teléfono.',
    iPad: 'Esta canción caducó en nuestro servidor antes de llegar a tu iPad.',
    tablet:
      'Esta canción caducó en nuestro servidor antes de llegar a tu tableta.',
  }),
  storageFull: select({
    phone:
      'No hay espacio suficiente en este teléfono. Libera unos 20\\u00a0MB.',
    iPad: 'No hay espacio suficiente en este iPad. Libera unos 20\\u00a0MB.',
    tablet:
      'No hay espacio suficiente en esta tableta. Libera unos 20\\u00a0MB.',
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
''')

W(R + 'review-access.cloud.messages.es.ts',
  "Google Play's review access: a code that gives a few songs",
  ['',
   'Hardly anybody has a use for it, so it says plainly whom it is for:',
   '`quienes revisan la app`, which has no gender. App review is `la revisión de',
   'la app`.'],
  'ReviewAccessMessages', 'review-access.cloud', 'i18n:review-access-cloud', '''\
  // ── In Settings, Karaoke ──
  group: 'Revisión de la app',
  row: 'Acceso para la revisión',
  rowNote: 'Para quienes revisan la app en Google Play',
  code: 'Código de revisión',
  redeem: 'Canjear',
  checking: 'Comprobando…',

  // ── What the server answered ──
  granted: @@Ya tienes {n} canción.|Ya tienes {n} de canciones.|Ya tienes {n} canciones.@@,
  already: 'Esta cuenta ya tiene sus canciones de revisión.',
  wrongCode: 'Ese código no es correcto.',
  tooManyTries: 'Demasiados intentos. Vuelve a intentarlo dentro de una hora.',
  usedUp: 'El acceso para la revisión ya está agotado.',
  notAvailable: 'El acceso para la revisión aún no está disponible.',
  notChecked: 'No se ha podido comprobar el código. Vuelve a intentarlo.',
  noAnswer: 'No se ha podido conectar con el servidor. Vuelve a intentarlo.',
''')
