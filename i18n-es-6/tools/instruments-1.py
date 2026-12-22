"""instruments-1.py <worktree>: the Spanish of the Piano room, its bar and its score."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
R=sys.argv[1]; C=f'{R}/src/components'

W(f'{C}/practice-view.messages.es.ts',"The Piano room's two views",[],
 'PracticeViewMessages','practice-view','i18n:practice-view','''\
  lanes: 'Carriles de tono en directo y respuesta a tu ritmo',
  score: 'Partitura legible, sincronizada con la reproducción',

  views: 'Vista de las notas',
  melody: 'Melodía',
  melodyTip: 'Mostrar la guía de la melodía en movimiento',
  notation: 'Partitura',
  notationTip: 'Mostrar la notación musical',
''')

W(f'{C}/sheet-music.messages.es.ts','The song as sheet music',[
 'The key is said as on the Sing room\'s chip (sing-room.messages.es.ts), and',
 'the staff is the `pentagrama`. A finger and a mouse both `tocar`.'],
 'SheetMusicMessages','sheet-music','i18n:sheet-music','''\
  // ── The heading ──
  kicker: 'Partitura en directo · {key}',
  keyName: select({
    major: '{key} mayor',
    minor: '{key} menor',
    'natural-minor': '{key} menor natural',
    'harmonic-minor': '{key} menor armónica',
    'melodic-minor': '{key} menor melódica',
    dorian: '{key} dórico',
    phrygian: '{key} frigio',
    lydian: '{key} lidio',
    mixolydian: '{key} mixolidio',
    locrian: '{key} locrio',
    pentatonic: '{key} pentatónica',
    'pentatonic-major': '{key} pentatónica mayor',
    'pentatonic-minor': '{key} pentatónica menor',
    blues: '{key} blues',
    chromatic: '{key} cromática',
  }),
  ownScale: '{key} {scale}',

  // ── What a click does, small, at the right of the heading ──
  following: 'Siguiendo la reproducción',
  clickToSeek: 'Toca el pentagrama para ir a ese punto',
  clickToAdd: 'Toca para añadir · clic derecho para quitar',
  clickToScrub: 'Toca un compás para ir a él · arrastra para recorrer',

  // ── The two ways a click works in Compose, side by side ──
  pointerMode: 'Modo del puntero en la partitura',
  edit: 'Editar',
  editTip: 'Editar: toca el pentagrama para añadir notas',
  scrub: 'Recorrer',
  scrubTip:
    'Recorrer: toca el pentagrama o arrastra para mover la reproducción',

  // ── In the place of the staff: a line, and a smaller one under it ──
  empty: 'Aún no hay melodía que escribir',
  emptyHow:
    'Carga una melodía o añade notas en Componer para crear la partitura.',
  preparing: 'Preparando la partitura',
  preparingFont:
    'Cargando la fuente de la notación antes de dibujar la partitura.',
  unavailable: 'Partitura no disponible',
  fontFailed:
    'No se ha podido cargar la fuente de la notación musical. Vuelve a abrir esta vista para intentarlo otra vez.',
  notDrawn: 'No se ha podido dibujar la partitura.',
''',same=())

W(f'{C}/shared/run-score.messages.es.ts',"The box with a run's score",[],
 'RunScoreMessages','run-score','i18n:run-score','''\
  name: 'Puntuación de la ronda',
  complete: 'Completada',
  grade: select({
    perfect: '¡Nota perfecta!',
    excellent: '¡Excelente!',
    good: '¡Bien!',
    okay: '¡No está mal!',
    practice: '¡Sigue practicando!',
  }),
  facts: @@{n} nota · Combo máximo: {combo}|{n} de notas · Combo máximo: {combo}|{n} notas · Combo máximo: {combo}@@,
''')

W(f'{C}/mobile/scrubber.messages.es.ts',"The playback slider's name",[],
 'ScrubberMessages','scrubber','i18n:scrubber','''\
  position: 'Punto de la reproducción',
''')

W(f'{C}/shared/control-bar/instrument-bar.messages.es.ts',"The Piano's and the Guitar's control bars",[
 'A button that switches a thing on and off is named by both: `Activar o',
 'desactivar`.'],
 'InstrumentBarMessages','instrument-bar','i18n:instrument-bar','''\
  // ── The transport ──
  play: 'Reproducir',
  pause: 'Pausar',
  resume: 'Reanudar',
  stop: 'Parar',

  // ── How often the song plays, in the Piano bar ──
  playMode: 'Modo de reproducción',
  playOnce: 'Reproducir una vez',
  repeatLoop: 'Repetir en bucle',
  repeatCycles: 'Número de repeticiones',

  // ── The MIDI keyboard ──
  toggleMidi: 'Conectar o desconectar el teclado MIDI',
  connectMidi: 'Conectar un teclado MIDI',
  disconnectMidi: 'Desconectar el teclado MIDI',
  midiDevice: 'Dispositivo de entrada MIDI',
  noMidiInput: 'Sin entrada MIDI',

  // ── What shows on the notes ──
  toggleNoteLabels: 'Mostrar u ocultar los nombres de las notas',
  togglePlayedNotes: 'Mostrar u ocultar las notas que tocas',

  // ── The controls behind one more button ──
  moreControls: 'Más controles',
  hideExtraControls: 'Ocultar los controles adicionales',
  bpm: 'BPM',
  bpmSlider: 'Control deslizante de BPM',
  volume: 'Volumen',
  playbackSpeed: 'Velocidad de reproducción',
  zoomOut: 'Alejar',
  zoomIn: 'Acercar',

  // ── A notice ──
  micUnavailable:
    'Micrófono no disponible. Comprueba los permisos o el dispositivo de entrada elegido.',
''',same=('bpm',))

W(f'{R}/src/lib/midi-picker-status.messages.es.ts',"The song bar's status line",[
 'A track is a `pista`, and the one that is scored is `la pista que puntúa`.'],
 'MidiPickerStatusMessages','midi-picker-status','i18n:midi-picker-status','''\
  selectSong: 'Elige una canción…',

  // ── A file the player imports ──
  parsing: 'Leyendo el archivo…',
  noNotes: 'No hay notas en el archivo MIDI',
  importFailed: 'No se ha importado: {reason}',
  drumsOnly:
    'Importada: {song}. La batería se conserva, pero no se puede reproducir en esta vista de tono',

  // ── A song is loaded ──
  loaded: @@Cargada: {song}. Puntúa la pista «{track}» ({n} nota)|Cargada: {song}. Puntúa la pista «{track}» ({n} de notas)|Cargada: {song}. Puntúa la pista «{track}» ({n} notas)@@,
  loadedWithBacking: 'Cargada: {song}. Puntúa la pista «{track}» ({notes}) + {backing}',
  // No `de` at a million: the line has no room, and no song so many notes.
  scoredNotes: @@{n} nota|{n} notas|{n} notas@@,
  backingNotes: @@{n} de acompañamiento|{n} de acompañamiento|{n} de acompañamiento@@,

  // ── The track to score ──
  choosePitched:
    'Elige una pista con notas que puntuar antes de cargar la canción',
  drumsNotScored: 'La batería no se puede puntuar en un carril de tono',
  trackNotSaved: 'Pista no guardada: {reason}',
''')

W(f'{R}/src/features/piano-project/piano-project-import.messages.es.ts','Why an imported song was not kept',[
 'Each ends the status line, after `No se ha importado: Error:`.'],
 'PianoProjectImportMessages','piano-project-import','i18n:piano-project-import','''\
  invalid: 'El proyecto de piano importado no es válido y no se ha guardado.',
  noRoom: 'No se ha guardado el proyecto de piano: no queda espacio en el dispositivo.',
  notSaved: 'No se ha podido guardar el proyecto de piano en este dispositivo.',
''')

W(f'{C}/piano/piano-room.messages.es.ts','The Piano room',[
 'The options say what the Sing room\'s say (sing-options.messages.es.ts), and',
 'the song list\'s words are midi-picker.messages.es.ts.'],
 'PianoRoomMessages','piano-room','i18n:piano-room','''\
  // ── The two chips over the notes, on a phone ──
  tempoChip: '{bpm}\\u00a0BPM · {zoom}\\u00a0%',
  tempoChipName: 'Opciones de tempo y reproducción',
  chooseSong: 'Elegir una canción',
  pickSong: 'Elige una canción',

  // ── The buttons under the notes, on a phone ──
  startMic: 'Activar el micrófono',
  singNotes: 'Cantar las notas',
  stopMic: 'Desactivar el micrófono',
  labels: 'Nombres',
  options: 'Opciones de práctica',

  // ── The options sheet: headings, and rows with a control on the right ──
  playback: 'Reproducción',
  tempo: 'Tempo {bpm}\\u00a0BPM',
  speed: 'Velocidad',
  playMode: 'Modo de reproducción',
  once: 'Una vez',
  repeat: 'En bucle',
  cycles: 'Repeticiones ({cycle}/{cycles})',
  fewerCycles: 'Menos repeticiones',
  moreCycles: 'Más repeticiones',
  volume: 'Volumen {volume}\\u00a0%',
  display: 'Pantalla',
  noteLabels: 'Nombres de las notas',
  zoom: 'Zoom {zoom}\\u00a0%',
  input: 'Entrada',
  midiKeyboard: 'Teclado MIDI',
  midiInput: 'Entrada MIDI',

  // ── The track picker, opened from the phone ──
  scoreHint: 'la pista con la que tocas',

  // ── The page on a wider screen ──
  guide: 'Guía de piano',
  dropMidi: 'Suelta el archivo MIDI para cargarlo',
  dropNotMidi: 'Suelta aquí un archivo .mid o .midi para cargarlo.',
  preparingNotation: 'Preparando la partitura…',

  // ── Drawn over the falling notes ──
  selectSong: 'Elige una canción para practicar',
  score: 'Puntos {score}',
  combo: '¡Combo x{combo}!',
  hits: '{hit}/{total}  Fallos: {missed}',
  getReady: 'Prepárate…',
  paused: 'En pausa',
  bar: 'Compás {bar}',

  // ── The canvas, for a screen reader ──
  canvas:
    'Piano con notas que caen. Tócalas con un teclado MIDI conectado o con las teclas de la pantalla.',
  activeKeys: @@{n} tecla pulsada|{n} de teclas pulsadas|{n} teclas pulsadas@@,

  // ── A notice ──
  backingNotSaved:
    'El cambio de las pistas de acompañamiento vale para esta sesión, pero no se ha podido guardar. Vuelve a intentarlo.',
''')
