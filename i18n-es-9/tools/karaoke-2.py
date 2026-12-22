"""karaoke-2.py <worktree>: the Spanish of the Karaoke room, finding a song by singing and the guide (six catalogs)."""
import sys
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
R = sys.argv[1] + '/'

W(R + 'src/features/stem-mixer/lyrics-size.messages.es.ts',
  'How large the lyrics are: three sizes',
  ['',
   'Each is said of `el tamaño`, so it is masculine. `Medio`, as `Mediano` leaves',
   "no room for the row's label on a 320 px phone."],
  'LyricsSizeMessages', 'lyrics-size', 'i18n:lyrics-size', '''\
  name: select({ smaller: 'Pequeño', current: 'Medio', bigger: 'Grande' }),
''')

W(R + 'src/features/karaoke-room/karaoke-room.messages.es.ts',
  'The Karaoke room: its sheets, and what it says by itself',
  ['',
   'The room is `la sala Karaoke`, its stage `el escenario`, the gear `el engranaje`.',
   'A song leaves the phone with `Quitar`; what the app does on its own begins',
   'with `se`. AirPlay, `Centro de Control` and `Duplicar Pantalla` are as Apple',
   'writes them in Spain.'],
  'KaraokeRoomMessages', 'karaoke-room', 'i18n:karaoke-room', '''\
  // ── The options: the sheet behind the gear ──
  options: 'Opciones de Karaoke',
  lyrics: 'Letra',
  // The heading over it says whose size: "Tamaño de la letra" would break in
  // three beside the buttons.
  textSize: 'Tamaño',
  showNotes: 'Mostrar las notas sobre la letra',
  hasNotes: 'Esta canción ya tiene sus notas',
  readsNotes: 'Al activarlo, se sacan de la voz original',
  playing: 'Reproducción',
  playNext: 'Seguir con la siguiente canción',
  keyHint:
    'Adapta la canción a tu voz. Toca el número para volver a su tonalidad original.',
  musicLevelHint: 'Mientras cantas, se ajusta con el botón de la música',
  resetMusic: 'Restablecer la música al 100\\u00a0%',
  reset: 'Restablecer',
  besideGear: 'Junto al engranaje',
  besideGearHint: 'Una opción, a un toque',
  pinned: select({
    none: 'Nada',
    'lyrics-size': 'Tamaño de la letra',
    notes: 'Notas sobre la letra',
    'play-next': 'Seguir con la siguiente',
  }),
  textSizeShown: 'Tamaño de la letra: {size}',
  songsLeft: '{label}: {value}',
  manageSongs: 'Gestionar canciones',
  manageSongsHint: 'El estudio: tus grupos, listas y letras',
  allSettings: 'Todos los ajustes',
  openAllSettings: 'Abrir todos los ajustes',
  open: 'Abrir',

  // ── The songs: the sheet the song's title opens ──
  findBySinging: 'Buscar cantando',
  findBySingingHint: 'Canta un trozo de una canción y suena desde ahí',
  examples: 'Ejemplos',
  examplesNote: select({
    phone: 'Vienen con la app: suenan aunque el teléfono esté sin conexión.',
    iPad: 'Vienen con la app: suenan aunque el iPad esté sin conexión.',
    tablet: 'Vienen con la app: suenan aunque la tableta esté sin conexión.',
  }),
  moreFor: 'Más opciones de {title}',
  removeFrom: select({
    phone: 'Quitar de este teléfono',
    iPad: 'Quitar de este iPad',
    tablet: 'Quitar de esta tableta',
  }),
  untitledSong: 'Canción sin título',

  // ── The room's pictures: the sheet the room's name opens ──
  pickerSheet: 'Elige tu sala Karaoke',
  yourRoom: 'Tu sala',
  pickerCaption: select({
    phone:
      'La sala es la imagen que ves detrás de tus canciones. Tu elección se queda en este teléfono.',
    iPad: 'La sala es la imagen que ves detrás de tus canciones. Tu elección se queda en este iPad.',
    tablet:
      'La sala es la imagen que ves detrás de tus canciones. Tu elección se queda en esta tableta.',
  }),
  picked: 'Has elegido {room}.',

  // ── A song that cannot come on the stage ──
  gone: select({
    phone: '{title} ya no está en este teléfono.',
    iPad: '{title} ya no está en este iPad.',
    tablet: '{title} ya no está en esta tableta.',
  }),
  remove: 'Quitar',
  unreadable: select({
    phone:
      'No se ha podido leer {title} en este teléfono. Vuelve a intentarlo dentro de un momento.',
    iPad: 'No se ha podido leer {title} en este iPad. Vuelve a intentarlo dentro de un momento.',
    tablet:
      'No se ha podido leer {title} en esta tableta. Vuelve a intentarlo dentro de un momento.',
  }),

  // ── A song that stopped by itself ──
  stopped: 'El sonido se ha parado.',
  stoppedOnAirPlay: 'El sonido ha pasado a AirPlay y se ha parado.',
  stoppedOn: 'El sonido ha pasado a {receiver} por AirPlay y se ha parado.',
  hearItHere: select({
    phone:
      'Para oírlo aquí, elige este teléfono en AirPlay, en el Centro de Control.',
    iPad: 'Para oírlo aquí, elige este iPad en AirPlay, en el Centro de Control.',
    tablet:
      'Para oírlo aquí, elige esta tableta en AirPlay, en el Centro de Control.',
  }),
  playAgain: 'Reproducir otra vez',

  // ── A song that plays over AirPlay ──
  playingOnAirPlay: 'La canción suena por AirPlay.',
  playingOn: 'La canción suena en {receiver} por AirPlay.',
  lyricsStay: select({
    phone: 'La letra se queda en este teléfono.',
    iPad: 'La letra se queda en este iPad.',
    tablet: 'La letra se queda en esta tableta.',
  }),
  mirroring:
    'Duplicar Pantalla lleva el escenario al televisor: abre el Centro de Control, toca Duplicar Pantalla y elige tu televisor.',

  // ── The lock screen ──
  unknownArtist: 'Artista desconocido',
''')

W(R + 'src/features/karaoke-room/karaoke-find.messages.es.ts',
  'Mercury Sing in the Karaoke room: finding a song by singing',
  ['',
   'To find a song is `encontrar`, as in Settings. A song is feminine, so what is',
   'said of one is too: `Demasiado larga`, `¿Es esta?`.'],
  'KaraokeFindMessages', 'karaoke-find', 'i18n:karaoke-find', '''\
  // ── What the sheet is doing, under its title ──
  starting: 'Preparando el micrófono.',
  listening:
    'Canta un trozo de cualquier canción de la lista, la parte que quieras.',
  quiet: 'Has dejado de cantar, así que ya no se escucha.',
  // The button asks the app to listen: "Volver a escuchar" would be the singer's
  // own listening.
  listenAgain: 'Volver a cantar',
  micDenied: 'Merc necesita el micrófono para oírte.',
  noSongs: 'Aún no hay canciones que encontrar.',
  joining: 'Se une a tu voz.',

  // ── The songs it listens for ──
  listeningFor: 'Busca entre estas',
  fromTheTop: 'Toca una canción y suena desde el principio.',

  // ── A song in that list it cannot find yet: a line under its title ──
  readying: 'Preparándola para encontrarla, {percent}',
  willReady: 'Preparándola para encontrarla',
  readyAfterSinging: 'Se prepara cuando dejas de cantar',
  readyAfterMic: 'Se prepara cuando el micrófono queda libre',
  readyAfterSong: 'Se prepara cuando pausas la canción',
  looking: 'Buscando sus notas',
  readyNext: 'Lista para la próxima vez que cantes',
  // "Here", which fits an iPad too.
  tooLong: 'Demasiado larga para encontrarla aquí',
  noSinging: 'No tiene voz por la que encontrarla',
  unreadable: 'No se ha podido leer',
  turnNotesOn: 'Activa sus notas una vez para encontrarla cantando',

  // ── The songs that come closest ──
  closest: 'Las más parecidas',
  fromWhereYouAre: 'Toca tu canción y suena desde donde vas.',
  thisOne: '¿Es esta?',

  // ── A notice ──
  songGone: 'Esa canción ya no está en la sala.',
''')

W(R + 'src/components/karaoke-sing.messages.es.ts',
  "The Karaoke studio's Sing view: listening, and what it found",
  ['',
   'A match is a song `parecida` to what was sung. How sure the app is of one is',
   'said of `la coincidencia`: `Alta`, `Media`, `Baja`. The stem mixer is `el',
   'mezclador de pistas`.'],
  'KaraokeSingMessages', 'karaoke-sing', 'i18n:karaoke-sing', '''\
  // ── Listening ──
  start: 'Empezar a cantar',
  tapToStart: 'Toca para empezar a cantar o tararear',
  singing: 'Cantando…',
  matching: 'Buscando tu melodía…',
  stopAndMatch: 'Parar y buscar',
  stopAndMatchLabel: 'Parar y buscar',

  // ── What it may do, and where it looks ──
  openBest: 'Abrir la más parecida',
  // It stands under the line above: from how sure it must be.
  threshold: 'A partir del {percent}',
  melodies: 'Melodías',
  stems: 'Canciones',

  // ── The songs that fit so far, while the singer sings ──
  liveMatches: @@Parecidas por ahora ({n} nota)|Parecidas por ahora ({n} de notas)|Parecidas por ahora ({n} notas)@@,
  openSong: 'Abrir {song} en el mezclador de pistas',

  // ── Why it stopped: a card over the view ──
  trouble: select({
    microphone:
      'Hace falta el micrófono. Permítelo en los ajustes y vuelve a intentarlo.',
    melody: 'No se ha oído ninguna melodía. Prueba a cantar unas notas.',
    matching:
      'Algo ha fallado durante la búsqueda. Prueba a cantar una frase más corta.',
    match:
      'No se ha encontrado ninguna parecida. Prueba a cantar con más claridad o canta otra melodía.',
  }),
  tryAgain: 'Reintentar',

  // ── The songs it found ──
  results: 'Se parecen a lo que has cantado',
  noResults: 'No se ha encontrado ninguna. Vuelve a intentarlo.',
  certain: 'Segura',
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
  weak: 'Muy baja',
  library: 'Biblioteca',
  practice: 'Cargar y practicar',
''')

W(R + 'src/components/karaoke-guide.messages.es.ts',
  "The Karaoke studio's guide: what it does, step by step",
  ['',
   "A step's heading and its lines are said to the singer, as `tú`. The recorded",
   'singer is `la voz original`, the song without it `la música`. What names a',
   'button, a heading or a list stands in « » and is that button\'s own word.'],
  'KaraokeGuideMessages', 'karaoke-guide', 'i18n:karaoke-guide', '''\
  // ── The way through ──
  previousStep: 'Paso anterior',
  nextStep: 'Paso siguiente',
  goToStep: 'Ir al paso {n}',
  next: 'Siguiente',
  close: 'Cerrar',

  // ── The first step ──
  whatItDoes: 'Qué hace la sala Karaoke',
  playsExamples:
    'Reproduce {examples} como karaoke: la voz y la música de cada una van en pistas separadas, así que puedes silenciar la voz original, quedarte con la banda y dejar que la app puntúe tu tono comparándolo con la melodía real.',
  theExamples: 'las canciones de ejemplo',
  exampleSongs: 'Canciones de ejemplo, incluidas en la app',
  splitApart: 'Voz y música por separado',
  lyricsAndScore: 'Letra, tu tono en directo y puntuación',
  nothingStreamed: 'Nada se transmite ni se descarga.',
  playOffline: 'Las canciones de ejemplo suenan sin conexión.',

  // ── The second step, without Cloud ──
  examplesStep: 'Las canciones de ejemplo',
  inTheRoom: 'En la sala Karaoke',
  tapTitle: 'Toca el título de la canción',
  tapTitleText:
    'Se abre la lista «Canciones». Las de ejemplo están en «Ejemplos».',
  pickExample: 'Elige una',
  pickExampleText: 'Ya se puede cantar, con su letra.',
  inTheStudio: 'O elígela en el estudio',
  inTheStudioText: 'Vuelve a la sala Karaoke para que la cantes.',

  // ── The third step: singing ──
  singIt: 'Cántala',
  muteVocal: 'Silencia la voz original',
  muteVocalText:
    'Toca el micrófono de escenario, a la derecha, para silenciar la voz original y cantarla tú. Arrástralo para dejarla baja, como guía, mientras te la aprendes.',
  turnMicOn: 'Activa el micrófono',
  turnMicOnText:
    'Mientras cantas, tu tono se dibuja sobre la melodía de la voz original. Al terminar la toma, se puntúa nota por nota.',
  addLyrics: 'Añade la letra',
  addLyricsText:
    'La sala busca la letra sincronizada, si existe. Si una canción no la tiene, te propone buscarla en LRCLIB o añadir la tuya.',

  // ── The last step: finding a song by singing it ──
  findsSong:
    '{name} encuentra una canción cuando la cantas o la tarareas. En el estudio se llama {sing} y está en «Vista», en el engranaje. Aprende cada canción con notas mientras Mercury Sing está abierto en la sala Karaoke.',
  tapMic: 'Toca el micrófono',
  tapMicText: 'Canta o tararea unos segundos de la melodía.',
  pickMatch: 'Elige la tuya',
  pickMatchText:
    'Van de más a menos parecidas a la melodía que has cantado.',
  backToRoom: 'De vuelta en la sala',
  backToRoomText: 'La sala Karaoke la reproduce, lista para cantar.',
  readySetting: 'Preparar las canciones es un ajuste.',
  readySettingText:
    'En Más → Ajustes → Karaoke → Mercury Sing decides si las canciones nuevas se preparan para encontrarlas.',
''')

W(R + 'src/components/karaoke-room.cloud.messages.es.ts',
  "A song of the singer's own: Cloud's lines in the Karaoke room, its studio and the guide",
  ['',
   'To separate is `separar`, to import `importar`, and the server is `nuestro',
   "servidor`. A song that costs one of the month's is said with `usar`, as the",
   "offer says it. Read only behind Cloud's switch, as the English is."],
  'KaraokeRoomCloudMessages', 'karaoke-room.cloud', 'i18n:karaoke-room-cloud', '''\
  // ── The room ──
  separating: @@Separando {n}|Separando {n}|Separando {n}@@,
  importsAppear: 'Aquí aparecen las canciones que importas.',

  // ── A song that is no longer on the device ──
  onServer:
    'Nuestro servidor aún la tiene, y volver a descargarla no usa ninguna canción.',
  downloadAgain: 'Descargar otra vez',
  importAgain:
    'Quítala y vuelve a importarla desde Archivos. Separarla otra vez usa una canción.',

  // ── The studio's Sing view ──
  importInstead: 'O importar una canción',

  // ── The guide's first step: what the Karaoke tab does ──
  turnsSong:
    'Convierte {song} en un karaoke: la voz y la música van en pistas separadas, así que puedes silenciar la voz original, quedarte con la banda y dejar que la app puntúe tu tono comparándolo con la melodía real.',
  songFile: 'un archivo de audio tuyo',
  bringYourOwn: 'Trae tus MP3, M4A, WAV o FLAC',
  nothingStreamed: 'Aquí nada se transmite ni se descarga por ti.',
  youSupply: 'Tú pones el audio y nuestro servidor lo separa.',

  // ── Its second step: how a song is added ──
  addSong: 'Añade una canción',
  importSong: 'Importar una canción',
  tapImport: 'Toca «Importar una canción»',
  tapImportText:
    'Está encima de las canciones, aquí y en la lista «Canciones» de la sala Karaoke.',
  pickFromFiles: 'Elige canciones de Archivos',
  pickFromFilesText:
    'MP3, M4A, WAV o FLAC, de hasta 12 minutos cada una. Antes de empezar ves cuántas canciones del mes usan, y no se envía nada hasta que tocas «Separar».',
  tapSeparate: 'Toca «Separar»',
  tapSeparateText:
    'Nuestro servidor separa la voz y la música de cada una. Su fila en «Tus canciones», en la sala Karaoke, muestra cuánto lleva.',

  // ── Its last step: finding a song by singing it ──
  findsYourSong:
    '{name} encuentra una de tus canciones cuando la cantas o la tarareas. En el estudio se llama {sing} y está en «Vista», en el engranaje. Conoce cada canción que separas en el estudio, salvo que lo desactives en Ajustes. También aprende cada canción con notas mientras Mercury Sing está abierto en la sala Karaoke.',
''')
print('six catalogs')
