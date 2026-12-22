"""karaoke-1.py <worktree>: the Spanish of the Karaoke stage, its score, its lyrics and its key."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
R=sys.argv[1]; C=f'{R}/src/components'
D=(('phone','este teléfono','tu teléfono'),('iPad','este iPad','tu iPad'),('tablet','esta tableta','tu tableta'))
def dev(fmt):
    return 'select({\n'+''.join("    %s: '%s',\n"%(k,fmt.replace('@this',t).replace('@your',y)) for k,t,y in D)+'  })'

W(f'{C}/karaoke-stage.messages.es.ts',"The Karaoke room's stage",[
 'The recorded singer is `la voz original`, the rest `el acompañamiento`, and',
 'one file of either a `pista`.'],
 'KaraokeStageMessages','karaoke-stage','i18n:karaoke-stage','''\
  // ── The song on its way ──
  curtain: 'Subiendo el telón…',
  almostReady: 'Casi lista…',
  reaching: 'Conectando con la biblioteca de canciones',
  downloading: 'Descargando',
  downloaded: '{loaded} de {total}',
  decoding: 'Descodificando el audio',
  loadingSong: 'Cargando la canción',

  // ── A song that cannot play ──
  tryAgain: 'Reintentar',
  chooseSong: 'Elegir otra canción',
  stemsLost:
    'No se han podido cargar las pistas. Puede que el audio se haya perdido al recargar la página.',
  loadFailed: 'No se han podido cargar las pistas',
  loadFailedWhy: 'Error al cargar las pistas: {reason}',
  tooBig: '''+dev('Esta canción es demasiado grande para reproducirla entera en @this.')+''',
  updateSystem:
    'Con {system} 26 o posterior se va cargando mientras suena: actualiza {system} en Ajustes, General, Actualización de software. O elige otra canción.',
  updateWebView:
    'Con una versión más reciente de Android System WebView se va cargando mientras suena: actualízala en Google Play. O elige otra canción.',
  chooseOther: 'Elige otra canción.',

  // ── The song's line, at the top ──
  untitled: 'Tu canción',
  openSongs: '{title}. Abrir las canciones',

  // ── The lyrics ──
  findingLyrics: 'Buscando la letra…',
  noLyrics: 'Aún no hay letra sincronizada',
  noLyricsHint: 'Búscala en LRCLIB o añade la tuya.',
  orAdd: 'o añade la tuya',
  linesTimed: 'Letra sincronizada con la voz',

  // ── The ribbon ──
  ribbon: 'Tu tono en directo: el verde indica que estás en la nota',
  findingNotes: 'Analizando la voz para encontrar las notas: {percent}',
  tooLong: '''+dev('La canción es demasiado larga para encontrar sus notas en @this. La música y la letra funcionan igual.')+''',

  // ── The controls ──
  vocals:
    'Activar o desactivar la voz original como guía (arrastra para ajustar su volumen)',
  vocalsBack: 'Volver a oír la voz original',
  vocalsOut: 'Silenciar la voz original para cantarla tú',
  mic: 'Activar o desactivar el micrófono',
  micOn: 'Micrófono activado: la cinta sigue tu tono. Toca para desactivarlo.',
  micOff: 'Canta con el micrófono y mira cómo tu tono recorre las notas',
  musicLevel: 'Volumen de la música',
  musicPercent: @@{n} por ciento|{n} por ciento|{n} por ciento@@,
  musicTip: '''+dev('Volumen de la música: arrastra para volver a subir el acompañamiento si @your lo ha bajado')+''',
  toStart: 'Volver al principio de la canción',
  toStartTip:
    'Volver al principio (toca otra vez para ir a la canción anterior)',
  play: 'Reproducir',
  pause: 'Pausar',
  nextSong: 'Siguiente canción',

  // ── Notices ──
  micQuietens: '''+dev('La cancelación de ruido de @your baja el acompañamiento mientras el micrófono está activado. El botón de la música, junto al micrófono, lo vuelve a subir.')+''',
  micUnavailable: 'Micrófono no disponible',
  micLost: 'Se ha perdido la conexión con el micrófono.',
  musicStopped: 'La música ha dejado de sonar. Toca Reproducir para seguir.',
  keyUnavailable:
    'Ahora mismo no se puede cambiar la tonalidad, así que la canción suena en la original.',
''')

W(f'{C}/add-lyrics.messages.es.ts',"Adding a song's lyrics",[
 'The words of a song are its `letra`, always in the singular.'],
 'AddLyricsMessages','add-lyrics','i18n:add-lyrics','''\
  // ── The search ──
  searchHint: 'Artista - Título',
  searchName: 'Buscar la letra por artista y título',
  search: 'Buscar',
  searchTip: 'Buscar en LRCLIB',
  matches: @@{n} resultado|{n} de resultados|{n} resultados@@,
  timed: 'LRC',

  // ── Your own words ──
  chooseFile: 'Elige un archivo .lrc o .txt',
  chooseFileHint: '.lrc: sigue la canción · .txt: solo la letra',
  readingFile: 'Leyendo el archivo…',
  paste: 'Pegar la letra',
  openLrclib: 'Abrir LRCLIB',

  // ── The box to paste into ──
  pasteTitle: 'Pega la letra',
  readClipboard: 'Leer el portapapeles',
  readClipboardTip: 'Pegar lo que hay en el portapapeles',
  pasteHint: 'Pega o escribe aquí la letra…',
  cancel: 'Cancelar',
  useLyrics: 'Usar esta letra',

  // ── What went wrong, in red under them ──
  badType: 'Ese tipo de archivo no sirve. Elige un .txt o un .lrc.',
  emptyFile: 'Ese archivo parece vacío.',
  unreadableFile: 'No se ha podido leer ese archivo. Prueba con otro.',
  emptyBox: 'Antes, pega o escribe la letra.',
  noClipboard:
    'No se ha podido leer el portapapeles. Mantén el dedo sobre el cuadro para pegar.',
''',same=('timed',))

W(f'{C}/key-shift/key-shift.messages.es.ts','The key a song is sung in',[
 'Find my key is `Buscar mi tonalidad`, in quotes in a sentence, and a key',
 'that suits the voice `encaja con tu voz`.'],
 'KeyShiftMessages','key-shift','i18n:key-shift','''\
  // ── The stepper ──
  key: 'Tonalidad',
  lower: 'Bajar la tonalidad',
  raise: 'Subir la tonalidad',
  toOriginal: 'Volver a la tonalidad original',
  atOriginal: 'Tonalidad 0, la original',
  fromOriginal: 'Tonalidad {key}, volver a la original',
  stretched:
    'A más de ±4 semitonos, el acompañamiento puede sonar artificial',
  findMyKey: 'Buscar mi tonalidad',
  findMyKeyTip: 'Adaptar la canción a tu voz',
  tryKey: 'Probar {key}',
  tryKeyName: 'Buscar mi tonalidad: probar {key}',
  fits: @@{n} semitono: encaja con tu voz|{n} de semitonos: encaja con tu voz|{n} semitonos: encaja con tu voz@@,
  fitsLower: @@{n} semitono: encaja con tu voz, una octava por debajo de lo escrito|{n} de semitonos: encaja con tu voz, una octava por debajo de lo escrito|{n} semitonos: encaja con tu voz, una octava por debajo de lo escrito@@,
  fitsHigher: @@{n} semitono: encaja con tu voz, una octava por encima de lo escrito|{n} de semitonos: encaja con tu voz, una octava por encima de lo escrito|{n} semitonos: encaja con tu voz, una octava por encima de lo escrito@@,
  keyName: select({ major: '{note} mayor', minor: '{note} menor' }),
  unavailable: 'Ahora mismo no se puede cambiar la tonalidad',

  // ── Which is your voice? ──
  voiceTitle: '¿Cuál es tu voz?',
  voiceHint:
    '«Buscar mi tonalidad» lleva la canción a tu rango. Elige la voz más parecida a la tuya.',
  voiceFitsOwn:
    'La tonalidad de la canción ya encaja con tu voz. Elige otra voz para probar una distinta.',
  voiceFits:
    'La tonalidad {key} ya encaja con tu voz. Elige otra voz para probar una distinta.',
  backToOriginal: 'Volver a la original',
  cancel: 'Cancelar',

  // ── What Find my key says ──
  finding: 'Primero busco la melodía. Es un momento.',
  noMelodyHere:
    '«Buscar mi tonalidad» necesita la melodía de la canción, y no se puede encontrar en este dispositivo. Ajusta la tonalidad con − y +.',
  stillLoading:
    'La canción aún se está cargando. Cuando suene, vuelve a tocar «Buscar mi tonalidad».',
  noMelody:
    'No se ha encontrado ninguna melodía en la voz, así que la canción conserva su tonalidad.',
  moved: 'La tonalidad {key} encaja con tu voz.',
  alreadyOwn: 'La tonalidad de la canción ya encaja con tu voz.',
  already: 'La tonalidad {key} ya encaja con tu voz.',
  keptOwn:
    'La tonalidad de la canción encaja con tu voz. Mientras tanto la has cambiado, así que se queda donde la has puesto.',
  kept: 'La tonalidad {key} encaja con tu voz. Mientras tanto la has cambiado, así que se queda donde la has puesto.',
''')

W(f'{R}/src/lib/karaoke-score.messages.es.ts',"The Karaoke room's score card",[
 'A `toma` is one go at the song, and its replay a `grabación`: here there is',
 'sound to hear again. Hear Yourself is the room `Escúchate`.'],
 'KaraokeScoreMessages','karaoke-score','i18n:karaoke-score','''\
  // ── The card ──
  title: 'Puntuación de karaoke',
  closeScore: 'Cerrar la puntuación',
  verdict: select({
    S: 'Magnífica',
    A: 'Gran toma',
    B: 'Buena toma',
    C: 'Vas por buen camino',
    D: 'Sigue practicando',
  }),
  accuracy: 'precisión del tono',
  notesHit: 'notas logradas',
  inTune: 'muestras afinadas',
  deviation: 'desviación media',
  preparing: 'Preparando la grabación',
  keep: 'Guardar en Escúchate',
  keeping: 'Guardando la toma',
  kept: 'Guardada en Escúchate',
  notNow: 'Ahora no',
  close: 'Cerrar',

  // ── What became of the replay ──
  replayHeading: 'Historial privado de tu voz',
  replayPreparing:
    'Preparando en este dispositivo la grabación privada de tu micrófono.',
  replayReady:
    'El audio del micrófono, sin efectos, está listo. No se guarda nada hasta que lo decidas.',
  replayKeeping: 'Guardando esta toma en Escúchate, en este dispositivo.',
  replayKept:
    'Guardada en Escúchate. El audio de la canción no se ha guardado.',
  replayNotKept:
    'No se ha podido guardar la toma. La grabación temporal sigue disponible.',
  replayNoSpace: 'En este dispositivo no queda espacio para la toma.',
  replayUnsupported: '''+dev('La puntuación ha funcionado, pero @this no puede preparar una grabación.')+''',
  replayNotStarted:
    'No se ha podido empezar la grabación del micrófono. La puntuación funciona igual.',
  replayEmpty:
    'Tu puntuación está a salvo, pero no se ha grabado ningún audio. Comprueba el micrófono elegido y vuelve a intentarlo.',
  replayUnreadable: '''+dev('Tu puntuación está a salvo, pero no se ha podido preparar la grabación en @this.')+''',
  takeKept: 'Toma guardada en Escúchate, en este dispositivo.',
''')
