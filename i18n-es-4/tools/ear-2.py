import sys, importlib.util
sys.dont_write_bytecode=True
sp=importlib.util.spec_from_file_location('wc','/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools/write-catalog.py'); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); w=m.write_catalog
w('src/lib/ear/drills.messages.es.ts',"The Ear Lab's catalogue",[
 "The faculties are the glossary's stations and the drills its Ear Lab",
 'drills (sections 3.4 and 3.6).'],
 'EarDrillsMessages','drills','i18n:ear-drills','''  // ── The faculties ──
  facultyResolution: 'Resolución',
  facultyFunction: 'Función',
  facultyShape: 'Forma',
  facultyColor: 'Color',
  facultyTime: 'Ritmo',

  // ── The drills ──
  hairline: 'Por un pelo',
  beatHunt: 'Batimientos',
  theGrid: 'Cuadrícula',
  drift: 'Deriva',
  color: 'Color',
  span: 'Memoria',
  home: 'Casa',
  gravity: 'Gravedad',
  thePull: 'Atracción',
  echo: 'Eco',
  contour: 'Contorno',
  leap: 'Salto',
  stack: 'Acordes',
  cadence: 'Cadencia',
  bassline: 'Línea de bajo',
  pulse: 'Pulso',
  theChart: 'Partitura',
  subdivide: 'Subdivisión',

  // ── A reading's unit, short ──
  shortCents: '¢',
  shortMilliseconds: 'ms',
  shortTempo: '%',
  shortDecibels: 'dB',
  shortNotes: 'notas',

  // ── The same units in full ──
  unitCents: 'cents',
  unitCentsDetune: 'cents de desafinación',
  unitMilliseconds: 'milisegundos',
  unitTempo: '% del tempo',
  unitBoost: 'dB de realce',
  unitNotesHeld: 'notas recordadas',
''',same=['facultyColor','color','shortMilliseconds','shortDecibels','unitCents'])
w('src/lib/ear/banks.messages.es.ts',"The Ear Lab's item banks",[
 'On a pad an ordinal is written in figures, `2.ª menor`: in words it runs',
 'past the one line a Leap pad has. The short forms put the figure first, as',
 'Spanish theory books do: `3m`, `4J`.'],
 'EarBanksMessages','banks','i18n:ear-banks','''  // ── Leap: the interval between two notes ──
  minorSecond: '2.ª menor',
  minorSecondShort: '2m',
  majorSecond: '2.ª mayor',
  majorSecondShort: '2M',
  minorThird: '3.ª menor',
  minorThirdShort: '3m',
  majorThird: '3.ª mayor',
  majorThirdShort: '3M',
  perfectFourth: '4.ª justa',
  perfectFourthShort: '4J',
  tritone: 'Tritono',
  tritoneShort: 'TT',
  perfectFifth: '5.ª justa',
  perfectFifthShort: '5J',
  minorSixth: '6.ª menor',
  minorSixthShort: '6m',
  majorSixth: '6.ª mayor',
  majorSixthShort: '6M',
  minorSeventh: '7.ª menor',
  minorSeventhShort: '7m',
  majorSeventh: '7.ª mayor',
  majorSeventhShort: '7M',
  octave: 'Octava',
  octaveShort: '8J',

  // ── Stack: a chord's quality ──
  major: 'Mayor',
  majorShort: 'May',
  minor: 'Menor',
  minorShort: 'Men',
  diminished: 'Disminuido',
  diminishedShort: 'Dis',
  augmented: 'Aumentado',
  augmentedShort: 'Aum',
  suspendedFourth: '4.ª suspendida',
  suspendedFourthShort: 'Sus4',
  dominantSeventh: '7.ª de dominante',
  dominantSeventhShort: '7',

  // ── Contour: how far apart its two tones are ──
  wideLeaps: 'Saltos amplios',
  wholeSteps: 'Dos semitonos',
  halfSteps: 'Semitonos',
  quarterTones: 'Cuartos de tono',
  hairlineGaps: 'Diferencias de un pelo',

  // ── Pulse and the Chart: a bar of rhythm ──
  threeQuarters: 'Tres negras',
  threeQuartersShort: '3 negras',
  fourQuarters: 'Cuatro negras',
  fourQuartersShort: '4 negras',
  restOnTwo: 'Un silencio en el dos',
  restOnTwoShort: 'silencio en 2',
  andOfTwo: 'La «y» del dos',
  andOfTwoShort: 'la «y» del 2',
  eighthsOnOne: 'Corcheas en el uno',
  eighthsOnOneShort: 'corcheas en 1',
  offTheBeat: 'A contratiempo',
  offTheBeatShort: 'a contratiempo',
  eighthRun: 'Corcheas seguidas',
  eighthRunShort: 'corcheas seguidas',
  tripletOnOne: 'Un tresillo en el uno',
  tripletOnOneShort: 'tresillo en 1',
  tripletOnTwo: 'Un tresillo en el dos',
  tripletOnTwoShort: 'tresillo en 2',
  sixteenthsOnOne: 'Semicorcheas en el uno',
  sixteenthsOnOneShort: 'semicorcheas en 1',
  gallop: 'Un galope',
  gallopShort: 'galope',
  mixedSubdivisions: 'Subdivisiones mezcladas',
  mixedSubdivisionsShort: 'mezcla',
  overTheBarline: 'De un compás al siguiente',
  overTheBarlineShort: '2 compases · y',
  tripletWithAir: 'Un tresillo con aire',
  tripletWithAirShort: '2 compases · tresillo',
  sixteenthsWithAir: 'Semicorcheas con aire',
  sixteenthsWithAirShort: '2 compases · semicorcheas',

  // ── Echo: a phrase to tap back, by its length and its shape ──
  echoSteps: '3 · notas vecinas',
  echoTriad: '3 · tríada',
  echoStepsDown: '3 · notas vecinas, bajando',
  echoTurn: '4 · giro',
  echoScaleDown: '5 · escala hacia abajo',
  echoWalkUp: '4 · subida paso a paso',
  echoFifth: '4 · quinta',
  echoArch: '5 · arco',
  echoToHome: '4 · vuelta a casa',
  echoLeaps: '4 · saltos',
  echoFall: '5 · caída',
  echoSixth: '6 · sexta',
  echoCascade: '6 · cascada',
  echoWide: '6 · amplia',
''',same=['tritoneShort','suspendedFourthShort'])
w('src/features/ear-lab/instruments.messages.es.ts',"The Ear Lab's instruments",[
 "A tone a drill plays is a `sonido`, a note of the key a `nota`: `tono` is", "pitch."],
 'EarInstrumentsMessages','instruments','i18n:ear-instruments','''  // ── The Desk ──
  desk: 'La mesa',
  deskOnRow: 'La mesa',

  // ── After a rating ──
  voice: '· voz {rating}',
  cleared: '· {value}',
  clearedValue: select({
    quarters: 'negras',
    eighths: 'corcheas',
    triplets: 'tresillos',
    sixteenths: 'semicorcheas',
  }),

  // ── How each drill is answered ──
  answerHairline: 'Dos sonidos: cuál era más agudo',
  answerBeatHunt: 'Dos pares de sonidos: en cuál había batimientos',
  answerHome: 'Una cadencia y una nota: di el grado, en pantalla o cantando',
  answerGravity: 'Una de las doce notas sobre una tonalidad fijada: di cuál es',
  answerThePull: 'Dos grados: cuál tira con más fuerza',
  answerCadence: 'Una progresión a la guitarra: dila en números romanos',
  answerBassline:
    'Cuatro fundamentales en el bajo sobre una tónica mantenida: repítelas',
  answerTheGrid: 'Seis clics: cuál se salió de la cuadrícula',
  answerDrift: 'Una serie de clics: si el tempo se mantuvo, subió o bajó',
  answerLeap: 'Dos notas: di el intervalo',
  answerStack: 'Un acorde, con una fundamental distinta cada vez: di de qué tipo es',
  answerDesk: 'Una banda realzada, la mezcla más pesada, un defecto con nombre',
  answerContour: 'Dos sonidos rápidos: si sube, baja o sigue igual',
  answerEcho: 'Una frase en una tonalidad fijada: repítela en orden',
  answerSpan: 'La frase crece nota a nota: ¿cuántas recuerdas?',
  answerPulse: 'Un compás de golpes: tu primer toque inicia el tuyo',
  answerTheChart: 'Un compás escrito sobre el clic: tócalo a primera vista',
  answerSubdivide: 'Dos compases a la batería: di qué compás es',
''')
w('src/features/ear-lab/merc/stations.messages.es.ts',"The six stations",[
 'What a calibration gives is a `lectura`, so `sellada` agrees with it. The',
 'station Wild asks about songs, and its name says so: `Canciones`.'],
 'EarStationsMessages','stations','i18n:ear-stations','''  // ── A card's title and its cast ──
  wild: 'Canciones',
  cast: @@{lead} + {n}|{lead} + {n}|{lead} + {n}@@,
  fieldBook: 'Cuaderno',

  // ── Beside the number ──
  sealed: 'sellada',
  practice: 'práctica',
  settling: 'en ajuste',
  fromDrill: 'de {drill}',
  fromDrills: @@de {n} prueba|de {n} de pruebas|de {n} pruebas@@,
  fromFieldBook: 'Cuaderno',

  // ── Under the number: which way is better ──
  lowerIsFiner: 'más bajo, más fino',
  higherIsStronger: 'más alto, mejor oído',
  ratedPerSong: 'índice por canción',

  // ── Wild, before it has a number ──
  noSongs: 'Aún no hay canciones',
  // The card has 20 characters, so the form for a million leaves its `de` out.
  songsRead: @@{n} canción leída|{n} canciones leídas|{n} canciones leídas@@,

  // ── Where the number comes from, on its own ──
  drills: @@{n} prueba|{n} de pruebas|{n} pruebas@@,
  theFieldBook: 'el cuaderno de campo',
''')
