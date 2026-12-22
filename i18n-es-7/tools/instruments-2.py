"""instruments-2.py <worktree>: the Spanish of the Guitar room and its practice modes."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
G=f'{sys.argv[1]}/src/components/guitar'

W(f'{G}/guitar-modes.messages.es.ts',"The Guitar room's practice modes",[
 'A note is masculine (`el C#`, `todos los C#`), a scale, a phrase and a call',
 'feminine. A scale has the name it has in the Sing room',
 '(sing-options.messages.es.ts). The rows under the neck have no room to',
 'spare, so a button there says the shortest word that is clear.'],
 'GuitarModesMessages','guitar-modes','i18n:guitar-modes','''\
  // ── The lists over the neck ──
  key: 'Tonalidad',
  scale: 'Escala',
  scaleName: select({
    major: 'Mayor',
    'natural-minor': 'Menor natural',
    'harmonic-minor': 'Menor armónica',
    'melodic-minor': 'Menor melódica',
    'pentatonic-major': 'Pentatónica mayor',
    'pentatonic-minor': 'Pentatónica menor',
    blues: 'Blues',
    dorian: 'Dórico',
    phrygian: 'Frigio',
    lydian: 'Lidio',
    mixolydian: 'Mixolidio',
    locrian: 'Locrio',
    chromatic: 'Cromática',
  }),
  mode: 'Modo',
  modeName: select({
    explore: 'Explorar',
    noteQuiz: 'Encuentra la nota',
    earTraining: 'Entrenar el oído',
    jam: 'Jam',
    melodyTranscription: 'Melodía',
    callResponse: 'Llamada-respuesta',
    cagedTrainer: 'CAGED',
    chordProgression: 'Progresiones',
    singToFretboard: 'Cantar',
    transcriptionTrainer: 'Transcribir',
    adaptiveJam: 'Jam adaptativa',
    tuner: 'Afinador',
    riffTracker: 'Riffs',
  }),
  chord: 'Acorde',
  noChord: 'Ninguno',
  chordChoice: select({
    maj: '{degree} ({root} mayor)',
    min: '{degree} ({root} menor)',
    dim: '{degree} ({root} disminuido)',
    aug: '{degree} ({root} aumentado)',
  }),

  // ── The row a phone folds a mode's controls into ──
  hud: select({
    noteQuiz: 'Encuentra la nota',
    earTraining: 'Entrenar el oído',
    melodyTranscription: 'Transcribir melodías',
    callResponse: 'Llamada y respuesta',
    cagedTrainer: 'Formas CAGED',
    chordProgression: 'Progresión de acordes',
    singToFretboard: 'De la voz al mástil',
    transcriptionTrainer: 'Transcripción',
  }),
  hudOther: 'Controles de práctica',

  // ── What several modes say ──
  score: 'Puntos {score}',
  streak: 'Racha: {n}',
  notes: 'Notas: {n}',
  skip: 'Omitir',
  prev: 'Anterior',
  next: 'Siguiente',

  // ── Note quiz ──
  findAll: 'Encuentra todos los {note}',
  timeLeft: '{seconds}\\u00a0s',
  found: @@Llevas {n}/{all}|Llevas {n}/{all}|Llevas {n}/{all}@@,

  // ── Ear training ──
  difficulty: 'Dificultad',
  difficultyName: select({
    easy: 'Fácil (trastes 0 a 3)',
    medium: 'Media (trastes 0 a 7)',
    hard: 'Difícil (todo el mástil)',
  }),
  whatNote: '¿Qué nota es?',
  correct: '¡Correcto!',
  // A new note plays a moment later.
  tryAgain: 'Prueba otra',

  // ── Melody ──
  melodyPhase: select({
    playing: 'Escucha…',
    listening: '¡Tu turno! Toca la melodía',
    feedback: 'Resultado',
    idle: 'Todo listo',
  }),
  noteOf: 'Nota {n}/{all}',
  length: 'Largo',
  lengthNotes: @@{n} nota|{n} notas|{n} notas@@,
  newPhrase: 'Otra frase',

  // ── Call and response ──
  callPhase: select({
    callPlaying: 'Escucha la llamada…',
    callEcho: '¡Tu turno! Repítela',
    responsePlaying: 'Escucha la respuesta…',
    responseImprov: '¡Improvisa tu respuesta!',
    feedback: 'Resultado de la ronda',
    idle: 'Todo listo',
  }),
  echoed: 'Eco: {n}/{all}',
  echoDone: 'Hecho',
  improvDone: 'Hecho',

  // ── CAGED ──
  shape: 'Forma de {shape}',
  shapeChord: 'Acorde: {chord}',

  // ── Progressions ──
  start: 'Empezar',
  stop: 'Parar',

  // ── Sing ──
  singPhase: select({
    listening: 'Canta una nota…',
    locked: 'Encuentra el {note}',
    found: '¡Ahí está!',
  }),
  totalFound: 'Encontradas: {n}',

  // ── Transcribe ──
  transcribe: 'Transcribir',
  loadToStart: 'Carga un audio para empezar',
  pressPlay: 'Todo listo. Toca «Oír»',
  time: '{time}\\u00a0s / {duration}\\u00a0s',
  loadAudio: 'Cargar audio',
  playAudio: 'Oír',
  pauseAudio: 'Pausa',
  stopAudio: 'Parar',
  loop: 'Bucle',
  noLoop: 'Una vez',
  speed: 'Velocidad: {rate}x',
  clearNotes: 'Borrar notas',

  // ── Adaptive Jam ──
  density: '{density}\\u00a0n/s',
''')

W(f'{G}/guitar-room.messages.es.ts',"The Guitar room",[
 'A tab is a `tablatura` and a part of it a `pista`, as in the song list',
 '(midi-picker.messages.es.ts). A song is `Cargada`. The words over the',
 "strings are in capitals, as all of this view's are."],
 'GuitarRoomMessages','guitar-room','i18n:guitar-room','''\
  // ── The song bar's own controls ──
  optionsName: 'Opciones de la guitarra',
  optionsTip: 'Sonido, vista, importar y dispositivos',
  sound: 'Sonido',
  soundName: 'Sonido del instrumento',
  sounds: select({
    'guitar-acoustic': 'Acústica',
    'guitar-electric': 'Eléctrica',
    bass: 'Bajo',
  }),
  view: 'Vista',
  viewName: 'Vista del mástil',
  views: select({
    interactive: 'Mástil',
    hero: 'Práctica',
    '3d': '3D',
  }),
  more: 'Más',
  importGp: 'Importar GP',
  importGpTip:
    'Importar una tablatura de Guitar Pro (o arrástrala a esta pantalla)',
  gpTab: 'Tablatura de Guitar Pro',
  import: 'Importar',
  devices: 'Dispositivos',
  devicesTip: 'Dispositivos de entrada y salida de audio',
  audioDevices: 'Dispositivos de audio',
  open: 'Abrir',

  // ── The line under the song bar, for a Guitar Pro file ──
  loading: 'Cargando {file}…',
  loaded: 'Cargada: {song} ({pitched})',
  loadedWithDrums: 'Cargada: {song} ({pitched}; {drums})',
  // `many` would take `de`, which has no room here.
  pitchedParts: @@{n} pista con notas|{n} pistas con notas|{n} pistas con notas@@,
  drumParts: @@{n} pista de batería conservada|{n} de pistas de batería conservadas|{n} pistas de batería conservadas@@,
  drumsOnly: @@Importada: {song}. {n} pista de batería conservada, que aquí no suena|Importada: {song}. {n} pistas de batería conservadas, que aquí no suenan|Importada: {song}. {n} pistas de batería conservadas, que aquí no suenan@@,
  noTracks: 'Esta tablatura no tiene pistas que se puedan tocar.',
  failed: 'No se ha podido cargar la tablatura',

  // ── A file dragged onto the view ──
  dropToLoad: 'Suelta el archivo MIDI o de Guitar Pro',
  dropOther:
    'Suelta aquí un archivo MIDI (.mid) o de Guitar Pro para cargarlo.',

  // ── The two buttons under a finished run's score ──
  playAgain: 'Tocar otra vez',
  close: 'Cerrar',

  // ── Drawn over the strings in the Practice view ──
  timing: select({
    perfect: 'PERFECTO',
    great: 'MUY BIEN',
    good: 'BIEN',
    miss: 'FALLO',
  }),
  getReady: 'PREPÁRATE',
  paused: 'EN PAUSA',
  finished: 'TERMINADA',
  score: 'Puntos {score}',
''')
