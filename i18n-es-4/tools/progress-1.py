import sys, importlib.util
sys.dont_write_bytecode=True
sp=importlib.util.spec_from_file_location('wc','/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools/write-catalog.py'); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); w=m.write_catalog
w('src/features/progress/run-kinds.messages.es.ts','Run kinds',[
 'One go is a `ronda`, but for Legend, where it is an `intento`.'],
 'RunKindMessages','run-kinds','i18n:run-kinds','''  pill: select({
    practice: 'Práctica',
    exercise: 'Ejercicio',
    challenge: 'Reto',
    weekly: 'Semanal',
  }),

  run: select({
    practice: 'Práctica',
    exercise: 'Ejercicio',
    challenge: 'Reto',
    weekly: 'Intento en Legend',
  }),

  group: select({
    practice: 'Canto',
    exercise: 'Ejercicios',
    challenge: 'Retos',
    weekly: 'Intento en Legend',
  }),

  blurb: select({
    practice:
      'Canto libre sobre una melodía que eliges tú. Se puntúa para ti y nunca entra en una clasificación: la dificultad la pones tú.',
    exercise:
      'Un ejercicio de la biblioteca. El material es fijo, así que tus rondas se pueden comparar entre sí con el tiempo.',
    challenge:
      'Una tarea con un objetivo fijo. Todo el mundo canta lo mismo, así que hay clasificación.',
    weekly:
      'Canta en Legend la melodía de la semana, la misma para todo el mundo. Hay clasificación, y empieza de cero cada semana.',
  }),
''')
w('src/features/progress/progress-record.messages.es.ts','The Progress record',[
 'A scored attempt is a `ronda puntuada`, a badge or an achievement a',
 '`distinción`, and a voice is `medida` where the English has it mapped. The',
 "league's zones are a football table's: `ascenso`, `permanencia`, `descenso`."],
 'ProgressRecordMessages','progress-record','i18n:progress-record','''  // ── The moment ──
  momentKind: select({
    'personal-best': 'Mejor marca',
    'voiceprint-growth': 'Huella vocal',
    'voiceprint-reading': 'Huella vocal',
    'latest-attempt': 'Última práctica',
    milestone: 'Hito',
    consistency: 'Constancia',
    challenge: 'Reto',
    return: 'Regreso',
    empty: 'Primera lectura',
  }),
  momentMilestone: '{name} ya forma parte de tu registro.',
  momentBest: 'Nueva mejor marca comparable en {name}.',
  momentBestUnnamed: 'Nueva mejor marca comparable en esta práctica.',
  momentVoiceMoved: 'Tu huella vocal tiene una nueva lectura.',
  momentVoiceSaved: 'Tu huella vocal está guardada.',
  momentVoiceTwin: 'Compartes rango con {singer}.',
  momentStreak: @@Has practicado {n} día seguido.|Has practicado {n} de días seguidos.|Has practicado {n} días seguidos.@@,
  momentStreakUncounted: 'Tu ritmo de práctica sigue activo.',
  momentCompleted: 'Has completado {name}.',
  momentCompletedChallenge: 'Has completado un reto.',
  momentCompletedLatest: 'Has completado tu última práctica.',
  momentReturn: 'Has encontrado el camino de vuelta.',
  momentEmpty: 'Tu próximo momento empieza aquí.',
  momentLoaded: 'Registro de progreso cargado',
  momentReason: select({
    milestone: 'Es la distinción más reciente del registro cargado.',
    'personal-best':
      'Esta puntuación supera la de una ronda anterior del mismo ejercicio o la misma canción.',
    'voiceprint-growth':
      'La primera huella vocal guardada y la última comparten campos medidos, y al menos un cambio supera el umbral para mostrarse.',
    'voiceprint-reading':
      'Tu huella vocal guardada es la única lectura hasta ahora, y aún no hay ninguna práctica registrada.',
    consistency: 'Tu racha actual es la señal de constancia más clara.',
    challenge: 'Es el último reto o intento en Legend registrado.',
    'challenge-traced':
      'Es el último reto o intento en Legend registrado que guarda la línea de tono de esa toma.',
    return:
      'Es la primera práctica registrada tras una pausa de al menos siete días.',
    'latest-attempt':
      'Ningún otro momento reciente destaca más que la última ronda completada.',
    empty: 'Completa una práctica puntuada para empezar el registro.',
  }),
  momentBasis: select({
    dates: 'A partir de tus fechas de práctica guardadas.',
    voiceprint: 'A partir de tu huella vocal guardada.',
    practice: 'A partir de los datos de práctica disponibles aquí.',
    none: 'Aún no hay ninguna lectura puntuada.',
  }),

  // ── A figure's words ──
  earnedMark: 'Distinción conseguida',
  currentScore: 'Puntuación actual',
  previousBest: 'Mejor marca comparable anterior',
  difference: 'Diferencia',
  latestRange: 'Último rango medido',
  latestAccuracy: 'Última precisión',
  latestSteadiness: 'Última estabilidad',
  currentStreak: 'Racha actual',
  activeWeeks: 'Semanas activas',
  recordedAttempts: 'Rondas registradas',
  recordedScore: 'Puntuación registrada',
  practiceKind: 'Tipo de práctica',
  timeAway: 'Tiempo sin practicar',
  recordedOn: 'Fecha de la ronda',
  activeDays: 'Días activos',
  scoredAttempts: 'Rondas puntuadas',
  practiceKinds: 'Tipos de práctica',
  measuredRange: 'Rango medido',
  measuredSpan: 'Amplitud medida',
  accuracy: 'Precisión',
  steadiness: 'Estabilidad',

  markKind: select({ badge: 'Insignia', achievement: 'Logro' }),
  days: @@{n} día|{n} de días|{n} días@@,
  // A tile's one line has 14 characters, and 12, so the form for a million
  // leaves its `de` out here and in the next.
  semitones: @@{n} semitono|{n} semitonos|{n} semitonos@@,
  scorePoints: @@{n} punto|{n} puntos|{n} puntos@@,

  // ── The weeks ──
  weekRange: 'Del {start} al {end}',
  weekDays: @@{n} día activo|{n} de días activos|{n} días activos@@,
  weekAttempts: @@{n} ronda|{n} de rondas|{n} rondas@@,
  weekNotLoaded:
    'No aparece ninguna ronda puntuada de esta semana en el historial cargado.',
  weekQuiet: 'No hay ninguna práctica puntuada registrada esta semana.',
  attemptsAcross: '{attempts} en {days}.',
  attemptsCounted: @@{n} ronda puntuada|{n} de rondas puntuadas|{n} rondas puntuadas@@,
  daysCounted: @@{n} día activo|{n} de días activos|{n} días activos@@,

  // ── The rhythm: all thirteen weeks together ──
  rhythmQuiet: 'Las últimas 13 semanas siguen en silencio.',
  rhythmWeeks: @@{n} semana activa a la vista.|{n} de semanas activas a la vista.|{n} semanas activas a la vista.@@,
  rhythmBegin:
    'Termina una práctica puntuada para dejar la primera marca de este periodo.',
  rhythmTrace: 'Actividad puntuada por semana',

  // ── A skill thread: one exercise's or one song's scores over time ──
  threadEarlier: '{name} (puntuación antigua)',
  threadSetup: '{kind} · mismos ajustes',
  threadScore: 'Puntuación',
  threadAbove: @@La última puntuación está {n} punto por encima de la mejor marca comparable anterior.|La última puntuación está {n} de puntos por encima de la mejor marca comparable anterior.|La última puntuación está {n} puntos por encima de la mejor marca comparable anterior.@@,
  threadAttempts: @@Se ha registrado {n} ronda puntuada del mismo ejercicio o la misma canción.|Se han registrado {n} de rondas puntuadas del mismo ejercicio o la misma canción.|Se han registrado {n} rondas puntuadas del mismo ejercicio o la misma canción.@@,

  // ── The voice: the latest voiceprint ──
  voiceNoneTitle: 'Mide tu voz para empezar este capítulo.',
  voiceNone: 'Sin huella vocal guardada',
  voiceNoneText:
    'Una lectura guardada de Voice Mirror puede poner el rango, la precisión y la estabilidad que ha medido junto a tu historial de práctica.',
  voiceTitle: 'Tu última huella vocal medida.',
  voiceTwinTitle: 'Tu última huella vocal coincide en parte con la de {singer}.',
  voiceMapped: 'Medida el {date}',
  voiceMappedUndated: 'Medida en una fecha desconocida',
  voiceText:
    'Este capítulo solo muestra la última lectura guardada. Cada medida va por separado: no hay una puntuación global de la voz.',

  // ── The practice paths: the kinds of practice there have been ──
  pathAct: select({
    song_completed: 'Interpretaciones de Karaoke',
    playlist_created: 'Listas creadas',
    playlist_completed: 'Listas completadas',
    stems_separated: 'Pistas separadas',
    melody_created: 'Melodías creadas',
    ascent_week_completed: 'Semanas de El ascenso',
    karaoke_scored: 'Rondas de Karaoke puntuadas',
  }),
  pathDays: @@{n} día activo en esta vista|{n} de días activos en esta vista|{n} días activos en esta vista@@,
  pathOverall: '{count} · total registrado',
  pathAtLeast: 'Al menos {count} en el historial cargado de la cuenta',
  countPerformances: @@{n} interpretación registrada|{n} de interpretaciones registradas|{n} interpretaciones registradas@@,
  countPlaylists: @@{n} lista creada|{n} de listas creadas|{n} listas creadas@@,
  countPlaylistsCompleted: @@{n} lista completada|{n} de listas completadas|{n} listas completadas@@,
  countStems: @@{n} separación de pistas registrada|{n} de separaciones de pistas registradas|{n} separaciones de pistas registradas@@,
  countMelodies: @@{n} melodía registrada|{n} de melodías registradas|{n} melodías registradas@@,
  countAscentWeeks: @@{n} semana completada|{n} de semanas completadas|{n} semanas completadas@@,
  countKaraokeRuns: @@{n} ronda puntuada|{n} de rondas puntuadas|{n} rondas puntuadas@@,
  pathsCover: select({
    none: 'En estas 13 semanas no aparece ninguna práctica puntuada, y la cuenta no tiene ninguna acción registrada.',
    runs: 'Los caminos de práctica puntuada abarcan las últimas 13 semanas.',
    acts: 'Las acciones de la cuenta son totales registrados; en estas 13 semanas no aparece ningún camino puntuado.',
    'acts-loaded':
      'Las acciones de la cuenta muestran el mínimo hallado en el historial cargado; en estas 13 semanas no aparece ningún camino puntuado.',
    both: 'Los caminos de práctica puntuada abarcan 13 semanas; las acciones de la cuenta son totales registrados.',
    'both-loaded':
      'Los caminos de práctica puntuada abarcan 13 semanas; las acciones de la cuenta muestran el mínimo hallado en el historial cargado.',
  }),
  pathLastAct: select({
    song_completed:
      'Lo último que consta en tu cuenta: interpretaciones de Karaoke.',
    playlist_created: 'Lo último que consta en tu cuenta: listas creadas.',
    playlist_completed:
      'Lo último que consta en tu cuenta: listas completadas.',
    stems_separated: 'Lo último que consta en tu cuenta: pistas separadas.',
    melody_created: 'Lo último que consta en tu cuenta: melodías creadas.',
    ascent_week_completed:
      'Lo último que consta en tu cuenta: semanas de El ascenso.',
    karaoke_scored:
      'Lo último que consta en tu cuenta: rondas de Karaoke puntuadas.',
  }),
  pathLastDay: select({
    practice: 'En tu último día activo hubo canto.',
    exercise: 'En tu último día activo hubo ejercicios.',
    challenge: 'En tu último día activo hubo retos.',
    weekly: 'En tu último día activo hubo un intento en Legend.',
  }),

  // ── The marks: badges and achievements ──
  tier: select({
    bronze: 'bronce',
    silver: 'plata',
    gold: 'oro',
    platinum: 'platino',
  }),
  mark: select({
    badge: 'insignia',
    bronze: 'insignia de bronce',
    silver: 'insignia de plata',
    gold: 'insignia de oro',
    platinum: 'insignia de platino',
    achievement: 'logro',
  }),
  earned: select({ badge: 'Conseguida', achievement: 'Conseguido' }),
  earnedOn: select({
    badge: 'Conseguida el {date}',
    achievement: 'Conseguido el {date}',
  }),
  earnedUndated: 'Fecha no disponible',
  goalPoints: @@+{n} punto|+{n} de puntos|+{n} puntos@@,
  shelf: select({
    beginnings: 'Primeros pasos',
    building: 'En marcha',
    mastery: 'Maestría',
  }),
  shelfLine: select({
    beginnings: 'Primeras veces. La mayoría llegan en tu primera semana.',
    building: 'El ritmo de cada semana: casi todas deberían traer uno de estos.',
    mastery: 'El camino largo. Meses, no semanas.',
  }),
  cabinetNone: 'Aún no se ha definido nada que conseguir.',
  cabinetEarned: '{badges} y {achievements} conseguidos.',
  cabinetEarnedUnderWay: @@{badges} y {achievements} conseguidos, {n} en curso.|{badges} y {achievements} conseguidos, {n} en curso.|{badges} y {achievements} conseguidos, {n} en curso.@@,
  badgesOf: @@{earned} de {n} insignia|{earned} de {n} de insignias|{earned} de {n} insignias@@,
  achievementsOf: @@{earned} de {n} logro|{earned} de {n} de logros|{earned} de {n} logros@@,

  // ── The league's card ──
  leagueRankOf: ordinal({ other: 'Puesto {n} de {size}' }),
  leagueRank: ordinal({ other: 'Puesto {n}' }),
  leaguePoints: @@{n} punto|{n} de puntos|{n} puntos@@,
  leagueStanding: 'Clasificación disponible',
  leagueZone: select({
    promote: 'Zona de ascenso',
    demote: 'Zona de descenso',
    hold: 'Zona de permanencia',
  }),
  leagueWeek: 'Semana del {date}',
  leagueWeekUndated: 'Semana actual',

  // ── The history: one row a run ──
  historyCount: @@{n} ronda puntuada reciente disponible en estas 13 semanas.|{n} de rondas puntuadas recientes disponibles en estas 13 semanas.|{n} rondas puntuadas recientes disponibles en estas 13 semanas.@@,
  historyAll: 'Todas',
  runScore: 'Puntuación: {percent}',
  runAccuracy: 'Precisión: {percent}',
  runNotes: @@{hit} de {n} nota|{hit} de {n} de notas|{hit} de {n} notas@@,
  runSeconds: @@{n}\\u00a0s medido|{n}\\u00a0s medidos|{n}\\u00a0s medidos@@,
  runMinutes: @@{n}\\u00a0min medido|{n}\\u00a0min medidos|{n}\\u00a0min medidos@@,
  runMinutesSeconds: @@{n}\\u00a0min {seconds}\\u00a0s medidos|{n}\\u00a0min {seconds}\\u00a0s medidos|{n}\\u00a0min {seconds}\\u00a0s medidos@@,
  runBest: 'Mejor marca comparable',
  runUndated: 'Fecha no disponible',
  runScored: 'Ronda puntuada',
  runComparable: 'Con datos para comparar',
  runNotComparable: 'Esta ronda antigua no se puede comparar de igual a igual',
  runReady: 'Lista para comparar de igual a igual',

  // ── Where the record is kept ──
  accountHistory: 'Historial de la cuenta',
  onThisDevice: 'En este dispositivo',
  accountProgress: 'Progreso de la cuenta',
  coverageUnknown: 'No se sabe qué parte del progreso se muestra.',
  coverageEarlier:
    'Puede haber registros anteriores fuera del historial cargado.',

  // ── The period ──
  periodLabel: 'Últimas 13 semanas',
  periodContext: 'Práctica de canto puntuada',
  periodOption: '13 semanas',

  // ── Where a tap leads ──
  open: select({
    singing: 'Abrir Canto',
    exercises: 'Abrir Ejercicios',
    challenges: 'Abrir Retos',
    karaoke: 'Abrir Karaoke',
    compose: 'Abrir Componer',
    ascent: 'Abrir El ascenso',
    analysis: 'Abrir Análisis',
    leaderboard: 'Abrir Clasificación',
  }),
  startExercise: 'Empezar un ejercicio',
  exploreConstellation: 'Explorar la constelación',
  mapVoiceAgain: 'Volver a medir mi voz',
  keepWithAccount: 'Guardar el progreso con una cuenta',
''')
