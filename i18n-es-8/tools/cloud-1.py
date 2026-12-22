"""cloud-1.py <worktree>: the Spanish of Mercury Pitch Cloud's offer, songs, rows and free runs (four catalogs)."""
import sys
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
R = sys.argv[1] + '/'

W(R + 'src/features/karaoke-room/cloud-offer.cloud.messages.es.ts',
  "Mercury Pitch Cloud's offer, and the sheet once it is bought",
  ['',
   'Nobody is given a gender: the singer has the subscription (`Ya tienes la',
   "suscripción`). A run of one of Merc's rooms is a `ronda`. The words of the",
   "stores' own buttons are the App Store's: `Restaurar compras`.",
   '',
   'The lines marked MONEY say what the English says, no more and no less.'],
  'CloudOfferMessages', 'cloud-offer.cloud', 'i18n:cloud-offer', '''\
  // ── The top of the sheet ──
  notNow: 'Ahora no',
  title: 'Canta tus canciones',
  roomTitle: 'Sigue cantando con Merc',
  roomRuns: select({
    one: 'Ya has usado tu ronda gratis de {room}.',
    more: 'Ya has usado tus rondas gratis de {room}.',
  }),
  roomWarmUp: 'Ya has usado tu calentamiento gratis.',
  // MONEY.
  roomOpens:
    'Todas las salas de Merc, todas las veces que quieras, y tus propias canciones para cantar.',

  // ── The three steps, numbered on screen ──
  pickFromFiles: 'Elige una canción de Archivos',
  pickFromDevice: select({
    phone: 'Elige una canción de tu teléfono',
    iPad: 'Elige una canción de tu iPad',
    tablet: 'Elige una canción de tu tableta',
  }),
  pickDetail: 'MP3, M4A, WAV o FLAC, de hasta 12 minutos',
  split: 'Nuestros servidores separan la voz',
  splitDetail: 'Déjala como guía, a bajo volumen, o apágala',
  sing: select({
    phone: 'Cántala en este teléfono',
    iPad: 'Cántala en este iPad',
    tablet: 'Cántala en esta tableta',
  }),
  singDetail: 'Se guarda aquí. Suena sin conexión.',

  // ── The plan, and its price ──
  // MONEY.
  staysFree:
    'La sala de canto, las pruebas de la sala Ear Lab y las canciones de ejemplo son gratis sin suscripción.',
  // MONEY.
  carryOver: @@Las canciones que no uses se acumulan, hasta\\u00a0{n}|Las canciones que no uses se acumulan, hasta\\u00a0{n}|Las canciones que no uses se acumulan, hasta\\u00a0{n}@@,
  // MONEY.
  perMonth: 'al mes',
  askingPrice: 'Consultando el precio en la tienda',
  retry: 'Reintentar',

  // ── The line over the Subscribe button ──
  waiting: select({
    store: 'Esperando la confirmación de la tienda…',
    appStore: 'Esperando la confirmación del App Store…',
    googlePlay: 'Esperando la confirmación de Google Play…',
  }),
  stillWaiting: select({
    store:
      'La tienda aún no ha contestado. Con una conexión lenta tarda más; tus canciones llegan en cuanto lo confirme.',
    appStore:
      'El App Store aún no ha contestado. Con una conexión lenta tarda más; tus canciones llegan en cuanto lo confirme.',
    googlePlay:
      'Google Play aún no ha contestado. Con una conexión lenta tarda más; tus canciones llegan en cuanto lo confirme.',
  }),
  notAvailable: 'Las suscripciones aún no están disponibles.',
  priceFailed:
    'No se ha podido cargar el precio. Comprueba la conexión y vuelve a intentarlo.',
  offline:
    'No hay conexión. Conéctate a internet y vuelve a intentarlo.',
  heldElsewhere:
    'Ya tienes la suscripción, en otra cuenta. Toca «Restaurar compras» para traerla aquí.',
  pending:
    'La compra espera autorización. Las canciones llegan en cuanto se autorice.',
  purchaseFailed:
    'La tienda no ha podido completar la compra. Vuelve a intentarlo en un momento.',

  // ── The buttons, and the small print ──
  subscribe: 'Suscribirse',
  subscribing: 'Procesando la suscripción…',
  // MONEY.
  freeAccount:
    'Crea una cuenta y confirma tu correo para tener 1 canción gratis al mes',
  // MONEY.
  terms:
    'Se renueva cada mes hasta que la canceles. Puedes cancelarla cuando quieras en Ajustes.',
  restorePurchase: 'Restaurar compras',
  restoring: 'Restaurando…',
  termsLink: 'Términos',
  privacyLink: 'Privacidad',

  // ── Once it is bought ──
  subscribed: 'Ya tienes la suscripción',
  close: 'Cerrar',
  // MONEY.
  songsHere: @@Tienes {n} canción al mes.|Tienes {n} de canciones al mes.|Tienes {n} canciones al mes.@@,
  songsComing: 'Tus canciones están en camino. Llegan en un momento.',
  songsLate: 'Tus canciones llegan en unos minutos.',
  keepWithAccount: select({
    phone:
      'Guárdalas con una cuenta: así la suscripción y las canciones te siguen a un teléfono nuevo.',
    iPad: 'Guárdalas con una cuenta: así la suscripción y las canciones te siguen a un iPad nuevo.',
    tablet:
      'Guárdalas con una cuenta: así la suscripción y las canciones te siguen a una tableta nueva.',
  }),
  signIn: 'Iniciar sesión',
  later: 'Más tarde',
  done: 'Hecho',
''')

W(R + 'src/features/karaoke-room/karaoke-songs.cloud.messages.es.ts',
  "The month's songs: how many are left, and when the next ones come",
  ['',
   'What is counted are `canciones`, so every form agrees with them. It is the',
   'subscription that is active or renewed, never the singer: `Suscripción activa`.',
   '',
   'The lines marked MONEY say what the English says, no more and no less.'],
  'KaraokeSongsMessages', 'karaoke-songs.cloud', 'i18n:karaoke-songs-cloud', '''\
  // MONEY.
  perMonth: @@{n} canción al mes|{n} de canciones al mes|{n} canciones al mes@@,

  // ── On the import row, "Import a song" ──
  chipOfMonth: @@Queda {n} de {total} canciones|Quedan {n} de {total} canciones|Quedan {n} de {total} canciones@@,
  chip: @@Queda {n} canción|Quedan {n} de canciones|Quedan {n} canciones@@,
  // MONEY.
  chipFree: 'Tu canción gratis de este mes',
  importWithCloud: select({
    phone:
      'Cualquier canción de Archivos. Nuestro servidor separa la voz de la música, y la canción se queda en este teléfono. Forma parte de la suscripción.',
    iPad: 'Cualquier canción de Archivos. Nuestro servidor separa la voz de la música, y la canción se queda en este iPad. Forma parte de la suscripción.',
    tablet:
      'Cualquier canción de Archivos. Nuestro servidor separa la voz de la música, y la canción se queda en esta tableta. Forma parte de la suscripción.',
  }),
  importFiles:
    'Canciones de Archivos: MP3, M4A, WAV o FLAC, de hasta 12 minutos.',

  // ── The sheet that asks before a song is used ──
  // MONEY.
  usesOfMonth: @@Se usa {n} de tus {total} canciones de este mes.|Se usan {n} de tus {total} canciones de este mes.|Se usan {n} de tus {total} canciones de este mes.@@,
  uses: @@Se usa {n} de tus canciones.|Se usan {n} de tus canciones.|Se usan {n} de tus canciones.@@,
  leftAfter: @@Después queda {n}.|Después quedan {n}.|Después quedan {n}.@@,
  collectOne: select({
    phone:
      'Abre Mercury Pitch antes de que pase un día para guardarla en este teléfono.',
    iPad: 'Abre Mercury Pitch antes de que pase un día para guardarla en este iPad.',
    tablet:
      'Abre Mercury Pitch antes de que pase un día para guardarla en esta tableta.',
  }),
  collectMore: select({
    phone:
      'Abre Mercury Pitch antes de que pase un día para guardarlas en este teléfono.',
    iPad: 'Abre Mercury Pitch antes de que pase un día para guardarlas en este iPad.',
    tablet:
      'Abre Mercury Pitch antes de que pase un día para guardarlas en esta tableta.',
  }),

  // ── A row that says how many are left ──
  rowOfMonth: 'Canciones este mes',
  rowOfMonthLeft: @@Queda {n} de {total}|Quedan {n} de {total}|Quedan {n} de {total}@@,
  row: 'Canciones',
  rowLeft: @@Queda {n}|Quedan {n}|Quedan {n}@@,
  rowNone: 'No queda ninguna',

  // ── When the next ones come ──
  // MONEY.
  usedUp: @@Ya has usado todas tus canciones de este mes. El mes que viene, {n} más.|Ya has usado todas tus canciones de este mes. El mes que viene, {n} más.|Ya has usado todas tus canciones de este mes. El mes que viene, {n} más.@@,
  usedUpUntil: @@Ya has usado todas tus canciones de este mes. El {day}, {n} más.|Ya has usado todas tus canciones de este mes. El {day}, {n} más.|Ya has usado todas tus canciones de este mes. El {day}, {n} más.@@,
  // MONEY.
  nextFree: 'Tu próxima canción gratis llega el {day}.',
  // MONEY.
  confirmEmail: 'Confirma tu correo para tener 1 canción gratis al mes.',

  // ── How the subscription stands, in Settings ──
  notSubscribed: 'Sin suscripción',
  subscribed: 'Suscripción activa',
  renews: 'Activa, se renueva el {day}',

  // ── What the store answered to "Restore purchase" ──
  restored: 'Se ha restaurado tu suscripción a Mercury Pitch Cloud.',
  nothingToRestore:
    'No se ha encontrado ninguna suscripción a Mercury Pitch Cloud que restaurar.',
  purchasesUnavailable: 'Las compras aún no están disponibles.',
  restoreFailed:
    'La tienda no ha podido restaurar las compras. Vuelve a intentarlo en un momento.',
  carried:
    'Tu suscripción a Mercury Pitch Cloud ya está en esta cuenta.',
''')

W(R + 'apps/mercurypitch/src/shell/settings/cloud-group.cloud.messages.es.ts',
  "Mercury Pitch Cloud in Settings, and on the Delete account screen",
  ['',
   "The lines marked LEGAL are read by the owner before the language ships."],
  'CloudGroupMessages', 'cloud-group.cloud', 'i18n:cloud-group', '''\
  // ── Rows in Settings ──
  seePlan: 'Ver el plan',
  manage: 'Gestionar suscripción',
  manageFailed:
    'No se ha podido abrir la página de la suscripción. Vuelve a intentarlo en un momento.',

  // ── On the Delete account screen ──
  // LEGAL.
  deleteTitle: 'Si tienes suscripción a Mercury Pitch Cloud',
  deleteLabel: 'Eliminar tu cuenta no la cancela',
  deleteLine:
    'La cobran Apple o Google, y seguirán cobrándola hasta que la canceles con ellos, así que cancélala antes de eliminar tu cuenta.',
''')

W(R + 'src/lib/free-taste.cloud.messages.es.ts',
  "The free runs of Merc's rooms",
  ['',
   'A run is a `ronda`. On an Ear Lab card what is left has no room for the word:',
   '"3 rondas gratis" has just said it, and `gratis` serves any number.'],
  'FreeTasteMessages', 'free-taste.cloud', 'i18n:free-taste-cloud', '''\
  runs: @@{n} ronda gratis|{n} de rondas gratis|{n} rondas gratis@@,
  runsLeft: @@Queda {n} gratis|Quedan {n} gratis|Quedan {n} gratis@@,
  runsUsed: 'Rondas gratis usadas',

  // The Warm-up's card.
  warmUp: 'Tu calentamiento gratis',
  warmUpUsed: 'Calentamiento gratis usado',
''')
print('four catalogs written')
