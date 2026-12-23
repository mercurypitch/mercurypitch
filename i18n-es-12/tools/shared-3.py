"""shared-3.py <folder>: the Spanish of shared part 3 (the notices, the crash screen, the names many screens read)."""
import sys, os
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
R = sys.argv[1]
def at(p):
    d = os.path.join(R, p)
    os.makedirs(os.path.dirname(d), exist_ok=True)
    return d

W(at('src/lib/app-notices.messages.es.ts'), "The app's notices",
  ['',
   'The banned words keep `desconectado` for a phone without a connection, so a',
   'microphone that went has stopped working. No browser is named: a phone has',
   'none in sight.'],
  'AppNoticesMessages', 'app-notices', 'i18n:app-notices', '''\
  // ── The sound and the mic ──
  audioBlocked:
    'El sonido está bloqueado. Toca o haz clic en cualquier sitio para activarlo',
  audioInterrupted:
    'El sonido se ha interrumpido. Toca o haz clic en cualquier sitio para reanudarlo',
  micLost:
    'El micrófono ha dejado de funcionar. Puede que se haya desenchufado o que lo esté usando otra app.',

  // ── What could not be saved ──
  runNotSaved:
    'Tu ronda se ha puntuado, pero no se ha podido guardar en tu cuenta. Comprueba la conexión y haz otra ronda.',
  melodiesFull:
    'No queda espacio: los últimos cambios de tus melodías no se han podido guardar. Libera algo de espacio para conservarlos.',
  melodiesNotSaved:
    'No se han podido guardar los cambios de tus melodías en este dispositivo.',
  takeSaving:
    'Espera a que esta toma termine de guardarse en este dispositivo.',

  // ── A song is in ──
  songLoaded: @@Se ha cargado «{name}» ({n} nota)|Se ha cargado «{name}» ({n} de notas)|Se ha cargado «{name}» ({n} notas)@@,
''')

W(at('src/lib/lrclib-record.messages.es.ts'), "A pick from LRCLIB's list",
  [],
  'LyricsPickMessages', 'lrclib-record', 'i18n:lyrics-pick', '''\
  // ── The song in the sentences below ──
  named: '«{title}»',
  byArtist: '«{title}», de {artist}',

  // ── LRCLIB answered, and had no lyrics to give ──
  empty:
    'LRCLIB no tiene la letra de {song}. Elige otra versión o añade la tuya.',
  instrumental:
    'En LRCLIB, {song} figura como instrumental, sin letra. Elige otra versión o añade la tuya.',
  unreadable:
    'Lo que LRCLIB ha enviado para {song} no es una letra. Elige otra versión o añade la tuya.',
  http: 'LRCLIB no ha podido enviar la letra de {song} (error {status}). Vuelve a intentarlo dentro de un momento o elige otra versión.',

  // ── No answer ──
  timeout:
    'LRCLIB ha tardado demasiado en responder. Comprueba la conexión y vuelve a elegir la canción.',
  offline:
    'No se ha podido conectar con LRCLIB. Comprueba la conexión y vuelve a elegir la canción.',
''')

W(at('src/lib/sensitivity-names.messages.es.ts'), 'The noise settings',
  ['',
   'The same three names stand in the sentences of mic-feedback.messages.es.ts.'],
  'SensitivityNamesMessages', 'sensitivity-names', 'i18n:sensitivity-names', '''\
  quiet: 'Silencioso',
  home: 'En casa',
  noisy: 'Ruidoso',
  between: 'Entre {a} y {b}',
''')

W(at('src/stores/theme-names.messages.es.ts'), 'The appearances',
  [],
  'ThemeNamesMessages', 'theme-names', 'i18n:theme-names', '''\
  dark: 'Oscuro',
  light: 'Claro',
  midnight: 'Medianoche',
  forest: 'Bosque',
  ocean: 'Océano',
  cyberpunk: 'Cyberpunk',
  rose: 'Rosa',
  amber: 'Ámbar',
  slate: 'Pizarra',
  timeOfDay: 'Según la hora',
''', same=['cyberpunk'])

W(at('src/stores/voice-rest.messages.es.ts'), 'The voice rest',
  ['',
   '`{rest}` takes `min`, which has one form for every number: the form of the',
   'sentence is chosen by `{n}`.'],
  'VoiceRestMessages', 'voice-rest', 'i18n:voice-rest', '''\
  // ── The two notices ──
  due: @@Llevas {n} minuto cantando. Descansa la voz {rest}\\u00a0min. El reloj sigue en cuanto dejes de cantar.|Llevas {n} de minutos cantando. Descansa la voz {rest}\\u00a0min. El reloj sigue en cuanto dejes de cantar.|Llevas {n} minutos cantando. Descansa la voz {rest}\\u00a0min. El reloj sigue en cuanto dejes de cantar.@@,
  over: @@Fin del descanso: {n} minuto sin cantar. Puedes seguir cuando quieras.|Fin del descanso: {n} de minutos sin cantar. Puedes seguir cuando quieras.|Fin del descanso: {n} minutos sin cantar. Puedes seguir cuando quieras.@@,

  // ── The pill ──
  singing: 'Cantando, faltan {time} para el descanso',
  resting: 'Descansando la voz, quedan {time}',
  rest: 'Descansar',
  resume: 'Reanudar',
  startTip: @@Empezar ya el descanso de {n} minuto|Empezar ya el descanso de {n} de minutos|Empezar ya el descanso de {n} minutos@@,
  endTip: 'Terminar el descanso y volver a cantar',
  startName: @@Empezar ya el descanso de {n} minuto. {state}.|Empezar ya el descanso de {n} de minutos. {state}.|Empezar ya el descanso de {n} minutos. {state}.@@,
  endName: 'Terminar el descanso y volver a cantar. {state}.',
''')

W(at('src/components/control-names.messages.es.ts'), 'Small controls many screens share',
  [],
  'ControlNamesMessages', 'control-names', 'i18n:control-names', '''\
  // ── The dots of a rest, in a song's lyrics ──
  rest: 'Cuenta atrás hasta el siguiente verso',
  // The moment is a second of the song, the same words for every number.
  seek: @@Ir al segundo {n}|Ir al segundo {n}|Ir al segundo {n}@@,

  // ── The count-in's switch ──
  precount: 'Cuenta de entrada',
  precountIs: select({
    on: 'Cuenta de entrada: activada',
    off: 'Cuenta de entrada: desactivada',
  }),

  // ── The microphone's button ──
  micEnable: 'Activar el micrófono',
  micDisable: 'Desactivar el micrófono',

  // ── The first thing on every page ──
  skipToMain: 'Ir al contenido principal',
''')

W(at('src/components/crash.messages.es.ts'), 'The crash screen',
  [],
  'CrashMessages', 'crash', 'i18n:crash', '''\
  name: 'Error en la app',
  title: 'Error en la app',
  line: 'Ha ocurrido un error inesperado y la sesión se ha interrumpido.',

  // ── The button beside the error ──
  copyTip: 'Copiar al portapapeles',
  copy: 'Copiar',
  copied: 'Copiado',
  notCopied: 'No se ha copiado',

  // ── Two small labels ──
  version: 'v',
  time: 'Hora',

  // ── The ways out ──
  showLogs: 'Ver registro',
  hideLogs: 'Ocultar registro',
  reload: 'Reiniciar la app',
  report: 'Informar del error',
  reset: 'Borrar los datos de la app',

  // ── The log it opens ──
  log: 'Consola de desarrollo',
  logCopyTip: 'Copiar todos los mensajes al portapapeles',
  logCopy: 'Copiar todo',
  logCopied: 'Copiado',
  logNotCopied: 'Sin portapapeles',
  logClearTip: 'Descartar todos los mensajes',
  logClear: 'Vaciar',
  logEmpty: 'Todavía no hay nada. Aquí aparecerán los errores y los avisos.',
''', same=['version'])

W(at('src/features/backgrounds/background-picker.messages.es.ts'), "The rooms' pictures",
  [],
  'BackgroundPickerMessages', 'background-picker', 'i18n:background-picker', '''\
  choose: select({
    karaoke: 'Elige tu escenario de karaoke',
    ear: 'Elige tu sala del Ear Lab',
    sing: 'Elige tu sala de canto',
  }),
  available: 'Fondos disponibles',

  // ── On a card ──
  selected: 'Elegido',
  line: select({
    'karaoke-theatre': 'Escenario incluido',
    'karaoke-tokyo-cyber': 'Neones bajo la lluvia, a tres pisos de altura',
    'karaoke-broadway-theater':
      'Un proscenio dorado y el patio de butacas vacío',
    'ear-regulator-room':
      'Un taller de relojes ya cerrado, una lámpara en el banco de trabajo',
    'ear-glasshouse-bench':
      'El mismo banco de trabajo, de mañana, en un invernadero victoriano',
    'sing-retro-analog-studio':
      'Una sala de control en nogal, la mesa de mezclas bajo una sola lámpara',
    'sing-rehearsal-attic':
      'Vigas de roble, un piano vertical, una lámpara de latón en la noche',
    'sing-choir-room':
      'Gradas vacías a última hora, una lámpara junto al atril',
  }),
  included: 'Incluido',

  // ── After a press on a card ──
  preparingStage: 'Preparando tu escenario…',
  preparingRoom: 'Preparando tu sala…',
  notSelected: 'No se ha podido elegir ese fondo. Vuelve a intentarlo.',
''')

W(at('src/features/voice-constellation/constellation-curtain.messages.es.ts'), "The constellation's curtain",
  [],
  'ConstellationCurtainMessages', 'constellation-curtain', 'i18n:constellation-curtain', '''\
  opening: 'Abriendo tu constelación de voces',
  restoring: 'Recuperando tu historial guardado de Voice Mirror…',
  cancel: 'Cancelar la carga de la constelación de voces',
  failed: 'No se ha podido abrir la constelación',
  tryAgain: 'Cierra esta vista y vuelve a intentarlo.',
  close: 'Cerrar la constelación de voces',
''')

W(at('src/lib/saved-names.messages.es.ts'), 'The names the app gives and saves',
  ['',
   'A scale takes its key as the app writes keys: C mayor, A menor, D dórico.'],
  'SavedNamesMessages', 'saved-names', 'i18n:saved-names', '''\
  // ── The scales ──
  majorScale: 'Escala de {tonic} mayor',
  majorScaleAt: 'Escala de {tonic} mayor ({note})',
  minorScale: 'Escala de {tonic} menor',
  chromaticScale: 'Escala cromática',
  pentatonic: 'Pentatónica de {tonic}',
  dorian: '{tonic} dórico',
  ofBeats: @@{scale} ({n} tiempo)|{scale} ({n} de tiempos)|{scale} ({n} tiempos)@@,

  // ── In Karaoke ──
  examples: 'Ejemplos',
  unknown: 'Sin título',
''')
