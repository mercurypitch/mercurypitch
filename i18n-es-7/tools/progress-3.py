"""progress-3.py <worktree>: the Spanish of the moment, its share card, the share sheet and the record's coverage."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
P=f'{sys.argv[1]}/src/features/progress'

W(f'{P}/progress-coverage.messages.es.ts','What the Progress record could read',[
 'What the English calls a session here is one scored run, so it is a',
 '`ronda puntuada`, as everywhere else on the page. Each of these can open a',
 'sentence: `Historial de huellas vocales no disponible. Se sigue mostrando',
 'el registro disponible.`'],
 'ProgressCoverageMessages','progress-coverage','i18n:progress-coverage','''\
  // ── The scored sessions ──
  sessions: 'Todas las rondas puntuadas disponibles ahora',
  sessionsLatestOf: @@Última {loaded} de {n} ronda puntuada|Últimas {loaded} de {n} de rondas puntuadas|Últimas {loaded} de {n} rondas puntuadas@@,
  sessionsLatest: @@{n} ronda puntuada, la última|Últimas {n} de rondas puntuadas|Últimas {n} rondas puntuadas@@,
  sessionsUnavailable: 'Historial de rondas puntuadas no disponible',
  sessionsSource:
    'Los resultados de canto, ejercicios, retos e intentos en Legend salen de este mismo registro.',

  weeks: '13 semanas naturales',

  // ── The parts that could not be read ──
  voiceprintsUnavailable: 'Historial de huellas vocales no disponible',
  activityUnavailable: 'Actividad de la cuenta no disponible',
  marksUnavailable: 'Distinciones conseguidas no disponibles',
  minutesNotShown: 'No se muestran los minutos de práctica',
''')

W(f'{P}/progress-moment.messages.es.ts','What a share card claims of a moment',[
 'A mark can be an `insignia` or a `logro`, so its claim leaves the gender',
 'out: `Has conseguido {name}`. What moved in a voice names its unit, as a',
 'bare `+2 de precisión` could be read as a percent.'],
 'ProgressMomentMessages','progress-moment','i18n:progress-moment','''\
  unlocked: 'Has conseguido {name}',

  best: 'Nueva mejor marca en {name}',
  bestBy: @@{n} punto por encima de tu mejor marca anterior.|{n} de puntos por encima de tu mejor marca anterior.|{n} puntos por encima de tu mejor marca anterior.@@,

  voiceMoved: 'Tu huella vocal ha cambiado',
  rangeBy: @@{n} semitono de rango|{n} de semitonos de rango|{n} semitonos de rango@@,
  accuracyBy: @@{n} punto de precisión|{n} de puntos de precisión|{n} puntos de precisión@@,
  steadinessBy: @@{n} punto de estabilidad|{n} de puntos de estabilidad|{n} puntos de estabilidad@@,

  streak: @@Racha de {n} día de práctica|Racha de {n} de días de práctica|Racha de {n} días de práctica@@,
  streakLine: 'Tu ritmo de práctica sigue activo.',

  scored: '{percent} en {name}',
  challengeLine: select({
    weekly: 'Tu último intento en Legend.',
    challenge: 'Tu último intento en un reto.',
  }),

  cameBack: 'Has vuelto',
  cameBackLine: @@Esta práctica llega tras una pausa de {n} día.|Esta práctica llega tras una pausa de {n} de días.|Esta práctica llega tras una pausa de {n} días.@@,

  latest: 'Última práctica registrada',
  latestScored: 'Última práctica: {percent}',

  voiceSaved: 'Tu huella vocal está guardada',
  voiceTwin: 'Compartes rango con {singer}',
  voiceRange: 'Rango de {low} a {high}',

  // ── A place in the league ──
  league: 'Liga',
  leagueTitle: 'Esta semana estás en {league}.',
  leagueUnnamed: 'Tu semana actual en la liga está registrada.',
  leagueReason:
    'Tu puesto actual en la liga es el resultado reciente más claro.',
  leagueRank: 'Puesto actual',
  leaguePoints: 'Puntos de la liga',
''')

W(f'{P}/progress-share.messages.es.ts','Sharing a moment: the sheet, and the figures of the card',[
 'The pressing of a record has no image as quick in Spanish, so the card is',
 'developed like a photograph: `Revelando tu tarjeta…`. A handle is a',
 '`nombre de usuario`, and the words under a figure are a caption, so they',
 'begin with a small letter as in English.'],
 'ProgressShareMessages','progress-share','i18n:progress-share','''\
  // ── The sheet, from the top ──
  studio: 'Estudio para compartir',
  title: 'Dale a un momento una forma que dure.',
  close: 'Cerrar el estudio para compartir',
  intro:
    'Los datos reales de tu práctica se convierten en una tarjeta de Mercury Pitch. Revisa todo lo que incluye antes de que algo salga de este dispositivo.',
  preview: 'Vista previa de la tarjeta',
  previewDrawing: 'Revelando tu tarjeta…',
  previewFailed:
    'No se ha podido preparar la vista previa de la tarjeta. Tus datos de práctica no han cambiado.',
  previewAgain: 'Reintentar',
  previewSize: 'Vista previa exacta del PNG · {width} × {height}',

  // ── The shape ──
  frames: 'Elige un formato',
  frame: select({
    feed: 'Publicación',
    story: 'Historia',
    square: 'Cuadrado',
  }),
  frameUse: select({
    feed: 'Recomendado',
    story: 'Pantalla completa',
    square: 'Vale para todo',
  }),

  // ── What the card says ──
  evidence: 'Datos no editables',
  includes: 'Qué incluye la tarjeta',
  review: 'Revísalo',
  period: 'Periodo',
  trace: 'Línea de tono',

  // ── The singer's name ──
  handle: 'Añadir mi nombre de usuario',
  handleOff: 'Desactivado por defecto. Tu nombre sigue siendo privado.',
  handleField: 'Nombre de usuario en la tarjeta',
  handleExample: '@tunombre',

  // ── The foot of the sheet ──
  delivery:
    'Abre el menú para compartir si está disponible; si no, guarda un PNG.',
  generating: 'Creando la tarjeta a resolución completa…',
  notNow: 'Ahora no',
  send: select({
    ready: 'Crear y compartir',
    generating: 'Creando la tarjeta…',
    shared: 'Compartir otra vez',
    downloaded: 'Descargar otra vez',
    dismissed: 'Reintentar',
    failed: 'Reintentar',
  }),

  // ── The card's figures ──
  score: 'puntuación',
  challengeScore: 'puntuación del reto',
  returnScore: 'puntuación al volver',
  pitchAccuracy: 'precisión del tono',
  notesHit: 'notas logradas',
  practiceSource: 'tipo de práctica',
  milestone: 'hito conseguido',
  badgeTier: 'nivel de la insignia',
  tier: select({
    bronze: 'Bronce',
    silver: 'Plata',
    gold: 'Oro',
    platinum: 'Platino',
  }),
  best: 'nueva mejor marca comparable',
  previousBest: 'mejor marca comparable anterior',
  pointsOver: plural({
    one: 'punto sobre la marca anterior',
    many: 'de puntos sobre la marca anterior',
    other: 'puntos sobre la marca anterior',
  }),
  rangeChange: 'cambio de rango',
  accuracyChange: 'cambio de precisión',
  steadinessChange: 'cambio de estabilidad',
  // Signs of a unit, so the three forms are one.
  semitones: @@{n}\\u00a0st|{n}\\u00a0st|{n}\\u00a0st@@,
  points: @@{n}\\u00a0pts|{n}\\u00a0pts|{n}\\u00a0pts@@,
  voiceprints: plural({
    one: 'huella vocal medida',
    many: 'de huellas vocales medidas',
    other: 'huellas vocales medidas',
  }),
  range: 'rango medido',
  accuracy: 'precisión',
  steadiness: 'estabilidad',
  streakDays: plural({
    one: 'día de racha actual',
    many: 'de días de racha actual',
    other: 'días de racha actual',
  }),
  weekAttempts: plural({
    one: 'ronda en los últimos 7\\u00a0días',
    many: 'de rondas en los últimos 7\\u00a0días',
    other: 'rondas en los últimos 7\\u00a0días',
  }),
  longestStreak: 'racha más larga registrada',
  longestLoaded: 'la más larga del historial cargado',
  daysAway: plural({
    one: 'día entre prácticas',
    many: 'de días entre prácticas',
    other: 'días entre prácticas',
  }),
  league: 'liga',
  leagueRank: 'puesto semanal',
  leaguePoints: plural({
    one: 'punto de la liga',
    many: 'de puntos de la liga',
    other: 'puntos de la liga',
  }),

  // ── The caption and the date ──
  contour: select({
    weekly: 'Mejor línea de tono guardada de este intento en Legend',
    challenge: 'Mejor línea de tono guardada de este reto',
  }),
  dates: 'Del {first} al {latest}',
''')

W(f'{P}/share-card.messages.es.ts','The words of the share card itself',[
 '`Un momento` alone would ask somebody to wait, so the line over the claim',
 'says of what. The card is a `tarjeta`, which is what `Compartida` agrees',
 'with.'],
 'ShareCardMessages','share-card','i18n:progress-card','''\
  kicker: 'Un momento de práctica',

  // ── The picture in words ──
  figure: '{value} {label}',
  sharedAs: 'Compartida como {handle}',
  picture: 'Progreso en Mercury Pitch',

  // ── What goes out beside the picture ──
  shareTitle: 'Mi progreso en Mercury Pitch',
  shareClaim: '{claim} (mercurypitch.com/progress)',
  shareText: 'Un momento de mi práctica (mercurypitch.com/progress)',

  // ── How it ended ──
  ended: select({
    shared: 'Tarjeta de progreso compartida.',
    downloaded: 'Tarjeta de progreso descargada.',
    dismissed:
      'Menú para compartir cerrado. No se ha compartido ni descargado nada.',
    failed:
      'No se ha podido exportar la tarjeta de progreso. Vuelve a intentarlo.',
  }),
''',same=('shareClaim',))
print('progress-3: 4 catalogs')
