"""ear-4.py <worktree>: the Spanish of Merc's bench, the drill room, the plates and the Ear Report."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
E=f'{sys.argv[1]}/src/features/ear-lab'; M=f'{E}/merc'
N={2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho',9:'nueve',10:'diez',11:'once',12:'doce'}

W(f'{E}/contour-directions.messages.es.ts',"Contour's three answers",[
 'The three words Drift has on its pads too, for a tempo: `Sube`, `Baja`,',
 '`Igual`.'],
 'ContourDirectionsMessages','contour-directions','i18n:ear-contour-directions','''\
  name: select({ up: 'Sube', down: 'Baja', same: 'Igual' }),
''')

W(f'{E}/ear-headline.messages.es.ts',"The Ear Lab's headline",[
 'The English says "Index" for short. In Spanish `índice` is a drill\'s',
 'rating, so the Mercury Index keeps its whole name.'],
 'EarHeadlineMessages','ear-headline','i18n:ear-headline','''\
  // ── A sealed Index ──
  index: 'Mercury Index {index}.',
  indexWas: 'En {month} estaba en {index}.',
  sealed: 'Sellado el {date}.',

  // ── The cents, before a seal ──
  cents: @@{n} cent.|{n} de cents.|{n} cents.@@,
  centsWere: @@En {month} era {n}.|En {month} eran {n}.|En {month} eran {n}.@@,
  unmarked: 'Haz una calibración para marcar el cristal.',

  // ── Before either ──
  nothing: 'Aún no hay nada medido.',
  nothingNext: 'Dos minutos con Por un pelo dan una primera lectura.',
''',same=())

W(f'{M}/bench.messages.es.ts',"The Ear Lab's bench",[
 'The bench is `el banco de trabajo`, the glass `el cristal`, and a drill of',
 'the day is `hecha` once it is done.'],
 'EarBenchMessages','bench','i18n:ear-bench','''\
  // ── The head ──
  title: 'Ear Lab',
  help: 'Sobre el banco de trabajo y por qué no hay porcentajes',
  about:
    'Tu oído, en unidades que no saben halagar. El mercurio solo se mueve cuando lo dice una calibración sellada.',
  merc: 'Merc, sobre la mesa, señala hacia abajo, a «Hoy»',

  // ── Today ──
  today: 'Hoy',
  ahead: '{n} de {total} · unos 3\\u00a0min',
  doneOf: @@{n} de {total} hecha|{n} de {total} hechas|{n} de {total} hechas@@,
  done: 'Hecha:',
  seeTheDay: 'Las tres, hechas. Ver el día',

  // ── The stations ──
  stations: 'Estaciones',
  instruments: @@{n} instrumento|{n} de instrumentos|{n} instrumentos@@,
  station: '{title}: {drills}. {reading}, {source}. {direction}.',
  stationUnmeasured: '{title}: {drills}. Sin medir.',
  stationWild: 'Canciones: el cuaderno de campo. {songs}.',

  // ── The Ear Path ──
  nextMilestone: 'Siguiente hito: {orb}. {note}',
''',same=('title',))

W(f'{M}/drill-room.messages.es.ts','The drill room',[
 'A round is a `pregunta`, in Pulse a `ritmo` and in The Chart a',
 '`partitura`; a calibration\'s track is a `pista`. The three buttons after a',
 'miss share one row, so `Hear it again` is `Otra vez`.'],
 'DrillRoomMessages','drill-room','i18n:ear-drill-room','''\
  // ── The head ──
  sealed: 'Sellada',
  help: 'Sobre {drill} y sus ajustes',

  // ── The pill: how far the run is ──
  left: @@queda {n}|unas {n} más|unas {n} más@@,
  track: @@Pista {index} de {n}|Pista {index} de {n}|Pista {index} de {n}@@,
  round: @@Pregunta {index} de {n}|Pregunta {index} de {n}|Pregunta {index} de {n}@@,
  call: @@Ritmo {index} de {n}|Ritmo {index} de {n}|Ritmo {index} de {n}@@,
  chart: @@Partitura {index} de {n}|Partitura {index} de {n}|Partitura {index} de {n}@@,
  answered: @@{n} de {total} respondida|{n} de {total} respondidas|{n} de {total} respondidas@@,
  staircase: 'La escalera hasta ahora: {answers}, {turns}',
  staircaseAnswers: @@{n} respuesta|{n} de respuestas|{n} respuestas@@,
  staircaseStill: 'La escalera aún no se ha movido',

  // ── The pads ──
  answer: 'Respuesta',
  pick: 'La tuya',
  truth: 'La correcta',
  judged: select({
    right: '{name}. La tuya, y es la correcta',
    wrong: '{name}. La tuya, pero no es la correcta',
    truth: '{name}. La correcta',
  }),
  flat: '{degree} bemol',
  sharp: '{degree} sostenido',
  yourPhrase: 'Tu frase',
  yourRoots: 'Tus fundamentales',

  // ── Under the mic, where an answer is sung ──
  mic: select({ wait: 'Primero escucha', ready: 'Listo', done: 'Cerrado' }),

  // ── The row under the pads ──
  again: 'Otra vez',
  againLeft: @@Otra vez · queda {n}|Otra vez · quedan {n}|Otra vez · quedan {n}@@,
  compare: 'Comparar',
  listening: 'Escucha',
  yourCall: 'Tú decides',
  nextSoon: 'Ya viene la siguiente',
  next: 'Siguiente',

  // ── On the plate a run ends on ──
  whatNext: 'Qué hacer ahora',

  // ── The "?" sheet: a heading over each part of it ──
  instrument: 'El instrumento',
  sound: 'Sonido',
  click: 'El clic',
  roundTrip: 'Ida y vuelta',
  roundTripOff:
    'A cada toque se le restan los {ms}\\u00a0ms de ida y vuelta.',
  roundTripUnknown: 'Aún sin medir: los toques cuentan tal como llegan.',
  whyNoPercent: 'Por qué no hay porcentajes',

  // ── The sheet over a run whose sound was taken away ──
  resume: 'Reanudar',

  // ── The sheet before a calibration ──
  calibrationTerms: 'Cómo funciona la calibración',
''')

W(f'{M}/mercury-index.messages.es.ts','The Mercury Index and its glass',[
 'What is sealed here is the Index, `sellado`; a run or a reading is',
 '`sellada`.'],
 'MercuryIndexMessages','mercury-index','i18n:ear-mercury-index','''\
  // ── The number, and what stands beside it ──
  name: 'Mercury Index',
  notSealed: 'Sin sellar',
  sealed: 'Sellado',
  calibrate: 'Calibrar',

  // ── On the glass ──
  unmarked: 'Sin marcar',

  // ── The glass, to a screen reader ──
  glassUnmarked: 'El cristal, sin marcar: aún no hay Mercury Index',
  glass: 'El cristal: {marks}, en una escala de {lo} a {hi}',
  sealedOn: 'sellado en {index} el {date}',
  sealedAt: 'sellado en {index}',
  notYetSealed: 'aún sin sellar',
  oldMark: 'la marca anterior, en {index}, sigue tenue',
  estimate: 'estimación de la práctica {index}',
''',same=('name',))

W(f'{M}/plate.messages.es.ts','The plates of the Ear Lab',[
 'One answer given for another `te ha sonado a` the other, as in Merc\'s own',
 'lines, and where a run slipped is `Qué se escapa`: neither blames anybody.',
 'A stopped run is `Sin terminar`.'],
 'EarPlateMessages','plate','i18n:ear-plate','''\
  // ── The head: what the number is ──
  reading: 'Lectura',
  stopped: 'Sin terminar',
  practice: 'Práctica',
  sealedReading: 'La lectura sellada',

  // ── The badge beside it: what the run was ──
  run: select({
    sealed: 'Calibración sellada',
    short: 'Provisional · ronda corta',
    provisional: 'Práctica · provisional',
    practice: 'Práctica',
    today: 'Ronda corta de hoy',
    rated: 'Ronda con índice',
    pair: 'No cuenta para el índice',
  }),

  // ── Under the number ──
  higherIsSurer: 'más alto, más seguridad',
  ofRounds: @@de {n}|de {n}|de {n}@@,
  against: '{first} frente a {second}',
  // Two of the faculties are masculine, so `sellada` goes with the reading.
  facultySealed: '{faculty}, lectura sellada: {reading}',
  tracks: 'Pistas {tracks}',

  // ── The run's answers, a dot each ──
  roundByRound: 'Pregunta a pregunta',
  dot: select({
    right: '{round}: acierto',
    skipped: '{round}: sin responder',
    missed: '{round}: fallo',
  }),

  // ── Where it slipped ──
  whereItSlipped: 'Qué se escapa',
  heardAs: '{expected} te ha sonado a {answered}',

  // ── Lines under the number ──
  stoppedEarly:
    'Se ha parado antes de la primera respuesta. No se ha marcado nada.',
  settling: @@Provisional: en ajuste durante {n} respuesta más|Provisional: en ajuste durante {n} de respuestas más|Provisional: en ajuste durante {n} respuestas más@@,
  settlingCalls: @@Provisional: en ajuste durante {n} ritmo más|Provisional: en ajuste durante {n} de ritmos más|Provisional: en ajuste durante {n} ritmos más@@,
  settlingCharts: @@Provisional: en ajuste durante {n} partitura más|Provisional: en ajuste durante {n} de partituras más|Provisional: en ajuste durante {n} partituras más@@,

  // ── What next: the buttons under the plate ──
  nextForToday: 'Siguiente de hoy: {drill}',
  seeTheDay: 'Ver el día',
  runAgain: 'Otra ronda',
  calibrateName: 'Calibrar: una ronda sellada, unas 50 preguntas',
  whatIndexCounts: 'Qué cuenta en el Mercury Index',
  doneBack: select({
    today: 'Hecho, volver a «Hoy»',
    station: 'Hecho, volver a la estación',
    bench: 'Hecho, volver al banco de trabajo',
  }),
''')

def seals(weeks,none):
    return ''.join(f"    '{i}': '{none if i==0 else ('Un sello' if i==1 else N[i].capitalize()+' sellos')+weeks}',\n" for i in range(13))
four=seals(' en cuatro semanas.','Ningún sello en las últimas cuatro semanas.')
twelve=seals(' en doce semanas.','Ningún sello en las últimas doce semanas.')
allt=seals(' hasta ahora.','Aún no hay ningún sello.')
W(f'{M}/report.messages.es.ts','The Ear Report',[
 'A mix-up is a `confusión`, and the answer that played `te suena a` the one',
 'given. A trace is a `gráfica`, how far back it goes a `periodo`, and to',
 'sharpen the ear is what Spanish says of it anyway: `afinar el oído`.'],
 'EarReportMessages','report','i18n:ear-report','''\
  // ── The bar ──
  back: 'Volver a la sala Ear Lab',
  subtitle: 'Qué ha cambiado y qué confunde tu oído',

  // ── Merc's line ──
  start:
    'Aún no hay nada sellado. Con una calibración, esta página empieza a dibujar.',
  nothingSealed: 'Aún no hay nada sellado.',
  sealedAt: 'Sellado en {index}.',
  indexMoved: select({
    up: 'Sube {by} desde el {date}.',
    down: 'Baja {by} desde el {date}.',
    level: 'Igual que el {date}.',
  }),
  noSlips: 'Ninguna confusión hasta ahora.',
  slipsMost: 'Lo que más se escapa: {expected} te suena a {answered}.',

  // ── The switch: how far back the charts go ──
  range: 'Periodo de las gráficas',
  rangeOf: select({ '4w': '4 semanas', '12w': '12 semanas', all: 'Todo' }),

  // ── The Mercury Index's card ──
  noSeal: 'Aún sin sello',
  noSealLine:
    'El mercurio solo se mueve cuando lo dice una calibración: unos cuatro minutos, tres instrumentos.',
  indexWas: 'El {date} estaba en {index}.',
  indexTrace: 'El Mercury Index',
  sealsFourWeeks: select({
'''+four+'''  }),
  sealsFourWeeksMany: @@{n} sello en cuatro semanas.|{n} de sellos en cuatro semanas.|{n} sellos en cuatro semanas.@@,
  sealsTwelveWeeks: select({
'''+twelve+'''  }),
  sealsTwelveWeeksMany: @@{n} sello en doce semanas.|{n} de sellos en doce semanas.|{n} sellos en doce semanas.@@,
  sealsAllTime: select({
'''+allt+'''  }),
  sealsAllTimeMany: @@{n} sello hasta ahora.|{n} de sellos hasta ahora.|{n} sellos hasta ahora.@@,
  onlyCalibration: 'Solo lo mueve una calibración.',

  // ── What moved ──
  moved: 'Qué ha cambiado',
  movedLine: 'El umbral de cada instrumento en este periodo.',
  best: 'mejor: {reading}',
  emptyRange: 'Nada en este periodo.',
  finerClimbs:
    'Más bajo es más fino, así que la línea sube a medida que afinas el oído.',
  noReadings: select({
    one: '{names} aún no tiene lecturas. Su primera ronda dibuja la primera marca.',
    more: '{names} aún no tienen lecturas. Su primera ronda dibuja la primera marca.',
  }),

  // ── What your ear mixes up ──
  mixUps: 'Qué confunde tu oído',
  mixUpsLine:
    'En cada fila, lo que ha sonado; en cada columna, lo que has respondido.',
  noMixUpsAtAll:
    'Aún no hay confusiones. Practica con Casa, Salto, Acordes o Contorno y sus mapas se irán llenando.',
  noMixUps: select({
    one: '{names} aún no tiene confusiones. Su mapa empieza a llenarse con la primera.',
    more: '{names} aún no tienen confusiones. Sus mapas empiezan a llenarse con la primera.',
  }),
  mapOf: select({
    items: 'qué te suena a qué',
    ways: 'hacia dónde iba',
  }),
  onlyMixUps: 'Solo lo que se ha confundido alguna vez.',
  youAnswer: '{expected} te ha sonado a {answered}',

  // ── A map, to a screen reader ──
  map: '{drill}: en cada fila, lo que ha sonado; en cada columna, lo que has respondido',
  whatPlayed: 'Lo que ha sonado',
  cellRight: '{expected}: la respuesta correcta',
  cellNever: '{expected} te ha sonado a {answered}: nunca',
  cell: '{expected} te ha sonado a {answered}: {times}',
  slips: '{drill}: lo que más se escapa',

  // ── The page's foot ──
  foot: 'Las marcas brillantes son calibraciones selladas; la línea discontinua es la práctica. El periodo cambia las gráficas. Las confusiones cuentan desde siempre.',

  // ── A chart, to a screen reader ──
  chartOne: select({
    finer:
      '{name}: {reading} el {date}; dibujada de forma que subir es afinar.',
    better: '{name}: {reading} el {date}; más alto, mejor.',
  }),
  chart: select({
    finer:
      '{name}: de {first} el {start} a {last} el {end}; dibujada de forma que subir es afinar.',
    better: '{name}: de {first} el {start} a {last} el {end}; más alto, mejor.',
  }),
  chartOneSealed: select({
    finer:
      '{name}: {reading} el {date}, {sealed}; dibujada de forma que subir es afinar.',
    better: '{name}: {reading} el {date}, {sealed}; más alto, mejor.',
  }),
  chartSealed: select({
    finer:
      '{name}: de {first} el {start} a {last} el {end}, {sealed}; dibujada de forma que subir es afinar.',
    better:
      '{name}: de {first} el {start} a {last} el {end}, {sealed}; más alto, mejor.',
  }),
  marksSealed: @@{n} sellada|{n} selladas|{n} selladas@@,
  chartNothing: '{name}: nada en este periodo.',
''')
print('ear-4: 7 catalogs')
