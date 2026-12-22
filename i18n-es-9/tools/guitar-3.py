"""guitar-3.py: the Spanish of the Guitar's 3D view, riffs, drums, tuner and devices (instruments, part 3).
Run in the es-9 worktree's root once the move is on its base: it writes whole files."""
import sys
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
from importlib import import_module
write_catalog = import_module('write-catalog').write_catalog

write_catalog('src/components/guitar/guitar-tools.messages.es.ts', "The Guitar's riffs, drums, tuner and devices", [
    '',
    'A riff is `grabado`, a string `afinada`, the drum machine `parada`, the',
    'score `lista`: each status agrees with what it is said of. A string that',
    'sounds too high is `alta` and one too low `baja`, as guitarists say, since',
    '`aguda` and `grave` tell the two E strings apart. `Afinación`, the way the',
    'six strings are tuned, is said here alone: a singer never reads it.',
], 'GuitarToolsMessages', 'guitar-tools', 'i18n:guitar-tools', """  // ── The riff tracker ──
  riffPhase: select({
    idle: 'Sin grabar',
    recording: 'Grabando…',
    reviewing: 'Revisión',
    scoring: 'Puntuación',
  }),
  record: 'Grabar',
  recordName: 'Empezar a grabar un riff',
  stopRecording: 'Parar',
  stopRecordingName: 'Parar la grabación',
  recordAgain: 'Grabar otra vez',
  recordAgainName: 'Grabar otro riff',
  scoreRiff: 'Puntuar',
  scoreRiffName: 'Puntuar el riff',
  clear: 'Borrar',
  seconds: '{n}\\u00a0s',
  target: 'Melodía de referencia (notas o MIDI):',
  targetName: 'Notas de la melodía de referencia',
  targetHint: 'Ej.: E4, G4, A4 o 64, 67, 69',
  set: 'Usar',
  setName: 'Usar esta melodía de referencia',
  recorded: @@Grabado ({n} nota)|Grabado ({n} de notas)|Grabado ({n} notas)@@,
  noteTip: '{note} · {hz}\\u00a0Hz · {time}',
  score: 'Puntuación',
  points: @@{n} punto|{n} de puntos|{n} puntos@@,
  riffIntro:
    'Graba un riff tocando la guitarra cerca del micrófono y, después, compáralo con una melodía de referencia para puntuarlo.',

  // ── The drum machine ──
  drumMachine: 'Caja de ritmos',
  play: 'Oír',
  stop: 'Parar',
  drumsAre: select({ playing: 'Sonando', stopped: 'Parada' }),
  preset: 'Ritmo',
  presetName: select({
    'basic-rock': 'Rock básico',
    funk: 'Funk',
    'hip-hop': 'Hip hop',
    jazz: 'Jazz',
    latin: 'Latino',
    empty: 'Vacío',
  }),
  // `C` is `cerrado` and `A` `abierto`; a tom is `agudo`, `medio` or `grave`.
  drumName: select({
    kick: 'Bombo',
    snare: 'Caja',
    'hh-closed': 'Plato C',
    'hh-open': 'Plato A',
    'tom-high': 'Tom A',
    'tom-mid': 'Tom M',
    'tom-low': 'Tom G',
    crash: 'Crash',
  }),
  testDrum: 'Probar {drum}',
  drumStep: '{drum}, paso {n}',

  // ── The tuner ──
  tuning: 'Afinación',
  standardTuning: 'Estándar',
  halfStepDown: 'Un semitono abajo',
  playString: 'Toca una cuerda…',
  tuned: select({
    inTune: 'Afinada',
    close: 'Casi',
    sharp: 'Alta',
    flat: 'Baja',
  }),
  locked: 'Lista',
  ofTwo: select({ low: '{string} (grave)', high: '{string} (aguda)' }),
  tuneString: 'Oír y afinar {string}',
  toneOf: 'Oír el sonido de referencia de {string}',

  // ── The audio devices ──
  input: 'Entrada',
  output: 'Salida',
  systemDefault: 'Predeterminada del sistema',
  inputNumber: 'Entrada {n}',
  outputNumber: 'Salida {n}',
  signal: 'Señal',
  levelTip: 'Nivel de entrada en directo',
  turnOnInput:
    'Activa la entrada para ver los nombres de los dispositivos y la señal.',
  enableInput: 'Activar la entrada',

  // ── Where the guitar's sound goes ──
  flow: 'Recorrido de la señal',
  source: 'Fuente',
  detected: 'Nota oída',
  scoring: 'Puntuación',
  sourceName: select({ mic: 'Audio', midi: 'MIDI', keyboard: 'Teclas' }),
  combo: @@Combo x{n}|Combo x{n}|Combo x{n}@@,
  ready: 'Lista',
""", same=('presetName','drumName','sourceName'))

write_catalog('src/features/guitar-tab-3d/guitar-3d.messages.es.ts', "The Guitar's 3D view", [
    '',
    "The grades and a note's timing are the falling notes' own words.",
], 'Guitar3DMessages', 'guitar-3d', 'i18n:guitar-3d', """  // ── What a screen reader says of the view ──
  viewName: 'Controles de la vista 3D',
  viewKind: 'vista interactiva de la canción',
  viewKeys:
    'Usa las flechas para girar la vista, Mayús y las flechas para desplazarla, más o menos para acercarla o alejarla, y R, cero o Inicio para restablecerla.',
  canvasName: 'Mástil interactivo de la tablatura',
  canvasText:
    'Un mástil de guitarra interactivo, con notas que se acercan a la línea donde se tocan.',

  // ── The dial in the corner ──
  drag: select({
    rotate: 'Arrastra para girar',
    pan: 'Arrastra para desplazar',
  }),
  alongAxis: 'Ver a lo largo del eje {axis}',
  pan: 'Desplazar (arrastra la esfera para mover la vista)',
  resetView: 'Restablecer la vista',

  // ── The bar: what it says of the song ──
  moveBarHow:
    'Arrastra para moverla (arriba o abajo) · toca para cambiarla de lado',
  untitled: 'Tablatura sin título',
  bar: 'Compás',
  shift: 'Tono',
  score: 'Puntos',
  combo: 'Combo',
  you: 'Tú',
  semitones: @@{n}\\u00a0st|{n}\\u00a0st|{n}\\u00a0st@@,

  // ── The bar: its numbers ──
  speed: 'Velocidad',
  transpose: 'Transportar',
  down: 'Bajar',
  up: 'Subir',
  octaveDown: 'Bajar una octava',
  octaveUp: 'Subir una octava',

  // ── The bar: its switches ──
  names: 'Nombres',
  neck: 'Mástil',
  axes: 'Ejes',
  loop: 'Bucle',
  mic: 'Micrófono',
  midi: 'MIDI',
  signal: 'Señal',

  // ── The panel of the loop ──
  toPlayhead: 'Fijar en el punto actual',
  ramp: 'Acelerar',
  from: 'Desde',
  step: 'Paso',
  startLoop: 'Empezar el bucle',
  exitLoop: 'Salir del bucle',

  // ── The card with the score of a finished run ──
  runName: 'Puntuación de la sesión',
  grade: select({
    perfect: '¡Nota perfecta!',
    excellent: '¡Excelente!',
    good: '¡Bien!',
    okay: '¡No está mal!',
    practice: '¡Sigue practicando!',
  }),
  facts: @@{n} nota · Combo máximo: {combo}|{n} de notas · Combo máximo: {combo}|{n} notas · Combo máximo: {combo}@@,
  playAgain: 'Tocar otra vez',
  dismiss: 'Cerrar',

  // ── The monitor of the input ──
  monitorName: 'Monitor de la señal de entrada',
  monitor: 'Monitor de entrada',
  inputMode: select({ keyboard: 'teclado', mic: 'micrófono', midi: 'midi' }),
  target: 'Objetivo',
  match: 'Coincide',
  matches: select({ yes: 'sí', no: 'no' }),
  last: 'Última',
  timing: select({
    perfect: 'perfecto',
    great: 'muy bien',
    good: 'bien',
    miss: 'fallo',
  }),

  // ── Beside a note on the canvas: how far its string is bent ──
  // These are signs of tablature, and a tablature prints the same ones in
  // Spain.
  fullBend: 'full',
  bend: select({
    pre: 'pre {amount}',
    release: 'rel {amount}',
    hold: 'hold {amount}',
  }),
""", same=('combo','midi','inputMode','matches','fullBend','bend'))
