"""karaoke-3.py <worktree>: the Spanish of the Karaoke studio (five catalogs)."""
import sys
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
R = sys.argv[1] + '/'

W(R + 'src/components/karaoke-studio.messages.es.ts',
  "The Karaoke studio: the bar, the options, the songs and their groups",
  ['',
   'A set of songs is a `grupo`. A stem is a `pista`, as in the Karaoke room: the',
   "singer's own is `la voz`, the music without it `la instrumental`. What the",
   'singer brought in is `importado`.'],
  'KaraokeStudioMessages', 'karaoke-studio', 'i18n:karaoke-studio', '''\
  // ── The bar at the top ──
  group: 'Grupo',
  allSongs: 'Todas las canciones',
  groupShown: 'Grupo: {group}',

  // ── The options ──
  options: 'Opciones del estudio',
  view: 'Vista',
  show: 'Mostrar',
  viewSing: 'Cantar',
  viewSongs: 'Canciones',
  more: 'Más',
  guide: 'Guía',
  settings: 'Ajustes',

  // ── The songs ──
  yourSongs: 'Tus canciones',
  collapse: 'Plegar',
  expand: 'Desplegar',
  noSongs: 'Aún no hay canciones',
  searchHint: 'Buscar canciones por nombre…',
  found: @@{n} encontrada|{n} encontradas|{n} encontradas@@,
  clearSearch: 'Borrar la búsqueda',
  cannotSing:
    'A esta canción le falta la voz o la música, así que la sala no puede reproducirla.',

  // ── Deleting every song ──
  deleteAllTip: 'Eliminar todas las canciones',
  deleteAllTitle: '¿Eliminar todas las canciones?',
  deleteAllText: select({
    phone:
      'Todo lo que has importado se elimina de este teléfono. Las canciones de ejemplo se quedan en la sala Karaoke. No se puede deshacer.',
    iPad: 'Todo lo que has importado se elimina de este iPad. Las canciones de ejemplo se quedan en la sala Karaoke. No se puede deshacer.',
    tablet:
      'Todo lo que has importado se elimina de esta tableta. Las canciones de ejemplo se quedan en la sala Karaoke. No se puede deshacer.',
  }),
  cancel: 'Cancelar',
  deleteAll: 'Eliminar todas',
  allDeleted: 'Canciones eliminadas',

  // ── The groups ──
  all: 'Todas',
  newGroup: 'Crear un grupo',
  // "Nombre del grupo" is wider than the field.
  groupName: 'Nombre',
  rename: 'Cambiar nombre',
  deleteGroupAndSongs: 'Eliminar grupo y canciones',

  // ── Deleting a group ──
  deleteGroup: 'Eliminar grupo',
  deleteGroupTitle: '¿Eliminar «{group}»?',
  emptyGroupGoes: 'El grupo está vacío y se eliminará.',
  groupSongsGo: @@Se eliminará para siempre {n} canción, con sus pistas guardadas.|Se eliminarán para siempre {n} de canciones, con sus pistas guardadas.|Se eliminarán para siempre {n} canciones, con sus pistas guardadas.@@,
  cannotUndo: 'No se puede deshacer.',
  deletingGroup: 'Eliminando…',
  groupNotDeleted:
    'No se ha podido eliminar el grupo. Tus canciones siguen ahí.',

  // ── The songs on the other devices ──
  elsewhere: @@{n} canción en tus otros dispositivos|{n} de canciones en tus otros dispositivos|{n} canciones en tus otros dispositivos@@,
  elsewhereText: select({
    phone:
      'Su audio no está en este teléfono, así que solo suenan donde las separaste.',
    iPad: 'Su audio no está en este iPad, así que solo suenan donde las separaste.',
    tablet:
      'Su audio no está en esta tableta, así que solo suenan donde las separaste.',
  }),
  hasLyrics: 'letra',
  // Beside a size, on one line: the word for "synced" has no room there.
  standardCopy: 'copia de calidad estándar',
  highCopy: 'copia de alta calidad',
''')

W(R + 'src/lib/karaoke-song-card.messages.es.ts',
  "A song's card in the Karaoke studio",
  ['',
   'What is said of a song agrees with `la canción`: `Completada`, `Cancelada`. A',
   'stem is a `pista`, the voice `la voz`, the music without it `la instrumental`.',
   'To index a song, so that Mercury Sing can find it, is `analizar`.'],
  'KaraokeSongCardMessages', 'karaoke-song-card', 'i18n:karaoke-song-card', '''\
  // ── Where the song is from ──
  example: 'Ejemplo',
  yourSong: 'Tu canción',

  // ── How far the app has got with it ──
  waiting: 'Pendiente de envío',
  processing: 'Procesando… {percent}',
  finishing: 'Terminando… {percent}, sigue en marcha',
  saving: 'Guardando las pistas…',
  completed: 'Completada',
  failed: 'No se ha podido procesar',
  cancelled: 'Cancelada antes de terminar',
  interrupted: 'Interrumpida antes de terminar',
  notFinished: 'Sin terminar',
  deleteCard: 'Elimina esta tarjeta.',

  // ── When it came, and its size ──
  created: 'Creada',
  onDevice: 'En este dispositivo',
  stemsSize: 'Pistas {size}',
  originalSize: 'archivo original {size}',
  sizeUnknown: 'algunas partes sin medir',

  // ── Its group ──
  group: 'Grupo',
  noGroup: 'Sin grupo',
  chooseGroup: 'Asignar a un grupo',
  leaveGroup: 'Quitar del grupo',
  newGroup: 'Nombre del grupo nuevo',
  makeGroup: 'Crear y asignar',
  groupNotChanged: 'No se ha podido cambiar el grupo.',
  groupNotMade: 'No se ha podido crear y asignar el grupo.',
  groupNotLeft: 'No se ha podido quitar la canción de su grupo.',

  // ── Its stems ──
  stems: 'Pistas disponibles',
  vocal: 'Voz',
  instrumental: 'Inst.',
  midi: 'MIDI',
  pickStem: select({
    vocal: 'Elegir la voz para la mezcla',
    instrumental: 'Elegir la instrumental para la mezcla',
    'vocal-midi': 'Elegir el MIDI para la mezcla',
  }),
  dropStem: select({
    vocal: 'Quitar la voz de la mezcla',
    instrumental: 'Quitar la instrumental de la mezcla',
    'vocal-midi': 'Quitar el MIDI de la mezcla',
  }),
  mercurySing: 'Mercury Sing',
  indexed: 'Mercury Sing puede encontrar esta canción',
  indexAgain: 'Volver a analizar la canción para Mercury Sing',
  index: 'Analizar la canción para Mercury Sing',
  replaceStem: select({
    vocal: 'Cambiar la pista de voz',
    instrumental: 'Cambiar la pista instrumental',
  }),
  addStem: select({
    vocal: 'Añadir una pista de voz',
    instrumental: 'Añadir una pista instrumental',
  }),
  stemReplaced: select({
    vocal: 'Voz cambiada',
    instrumental: 'Instrumental cambiada',
  }),
  stemAdded: select({
    vocal: 'Voz añadida',
    instrumental: 'Instrumental añadida',
  }),
  stemFailed: select({
    vocal: 'No se ha podido actualizar la voz',
    instrumental: 'No se ha podido actualizar la instrumental',
  }),

  // ── What to do with it ──
  singInRoom: 'Cantar en la sala Karaoke',
  mix: 'Mezclar',
  retry: 'Reintentar',
  processAgain: 'Procesar otra vez',
  showMore: 'Ver más',
  showLess: 'Ver menos',

  // ── Deleting it ──
  deleteSong: 'Eliminar esta canción',
  deleteTitle: '¿Eliminar esta canción?',
  deleteText: select({
    phone:
      'Se elimina de este teléfono, con todo lo que se ha creado a partir de ella. No se puede deshacer.',
    iPad: 'Se elimina de este iPad, con todo lo que se ha creado a partir de ella. No se puede deshacer.',
    tablet:
      'Se elimina de esta tableta, con todo lo que se ha creado a partir de ella. No se puede deshacer.',
  }),
  cancel: 'Cancelar',
  delete: 'Eliminar',
  notFullyDeleted:
    'Esta canción no se ha eliminado del todo: puede volver a aparecer al abrir la app de nuevo. Elimínala otra vez.',
''', same=('midi', 'mercurySing'))

W(R + 'src/lib/karaoke-studio.cloud.messages.es.ts',
  "A song's card that can be sent again",
  ['',
   'The original is the file the singer brought in: `el original`.'],
  'KaraokeStudioCloudMessages', 'karaoke-studio.cloud', 'i18n:karaoke-studio-cloud', '''\
  interrupted: 'Interrumpida. Inténtalo otra vez.',

  looking: 'Buscando el original',
  lookingText: 'Se guarda hasta que la canción esté lista.',
  kept: 'El original está guardado',
  keptText: 'Procésalo otra vez para terminar las pistas de karaoke.',
  gone: 'El original ya no está',
  goneText: 'Elimina esta tarjeta o vuelve a importar la canción.',
''')

W(R + 'src/components/karaoke-playlists.messages.es.ts',
  "The Karaoke playlists and their editor",
  ['',
   'A playlist is a `lista`, a set of songs in the library a `grupo`. Whoever sings',
   'an entry is its `cantante`, one word for every singer.'],
  'KaraokePlaylistsMessages', 'karaoke-playlists', 'i18n:karaoke-playlists', '''\
  // ── The list ──
  title: 'Listas de karaoke',
  add: 'Nueva',
  addTip: 'Crear otra lista',
  none: 'Aún no hay listas',
  noneText:
    'Crea una lista para poner en orden las canciones de una sesión de karaoke.',
  create: 'Crear lista',
  newName: 'Nueva lista',

  // ── One playlist's card ──
  songs: @@{n} canción|{n} de canciones|{n} canciones@@,
  startTip: 'Cantar la primera canción de esta lista en la sala Karaoke',
  edit: 'Editar canciones y grupos',
  rename: 'Cambiar nombre',
  delete: 'Eliminar lista',
  save: 'Guardar',
  cancel: 'Cancelar',

  // ── Deleting one ──
  deleteTitle: 'Eliminar lista',
  deleteText:
    '¿Eliminar {playlist}? Solo se elimina la lista. Tus canciones y grabaciones siguen en la biblioteca.',

  // ── The editor: what is in the playlist ──
  autoSave: 'Los cambios se guardan solos',
  inPlaylist: 'En la lista ({n})',
  detailed: 'Detallada',
  detailedTip: 'Mostrar los controles para reordenar',
  compact: 'Compacta',
  compactTip: 'Lista compacta (sin los controles para reordenar)',
  empty: 'Añade abajo grupos o canciones para montar la lista.',
  songTag: 'CANCIÓN',
  groupTag: 'GRUPO',
  unknownGroup: 'Grupo desconocido',
  moveUp: 'Subir',
  moveDown: 'Bajar',
  remove: 'Quitar',
  groupSinger: 'Cantante de todo el grupo…',
  singer: 'Cantante…',
  pickGroup:
    'Elige este grupo y después toca las canciones de abajo que quieras añadir',
  groupPicked:
    'Elegido. Las canciones de abajo que toques se añaden aquí. Toca el grupo otra vez para soltarlo.',

  // ── The editor: what can be added ──
  addTitle: 'Añadir canciones y grupos',
  dropdowns: 'Desplegables',
  dropdownsTip: 'Cambiar a listas desplegables',
  pills: 'Botones',
  pillsTip: 'Cambiar a botones',
  groupsHeading: 'Grupos',
  songsHeading: 'Canciones',
  // The English begins with "tip:", which has no room here.
  pickHint: 'toca un grupo de arriba para añadirle canciones',
  addingInto: 'se añaden a: {group}',
  noSongs: 'Aún no hay canciones disponibles.',
  addGroup: '+ Añadir un grupo…',
  addSong: '+ Añadir una canción…',
  groupNotUpdated: 'No se ha podido actualizar el grupo.',

  // ── Starting it ──
  start: 'Cantar la primera canción en Karaoke',
  songGone: 'Karaoke: canción no disponible, se pasa a la siguiente…',
''')

W(R + 'src/components/confirm-dialog.messages.es.ts',
  "The confirm dialog's own words",
  [],
  'ConfirmDialogMessages', 'confirm-dialog', 'i18n:confirm-dialog', '''\
  cancel: 'Cancelar',
  delete: 'Eliminar',
  typePhrase: 'Escribe {phrase} para confirmar',
''')
print('five catalogs written')
