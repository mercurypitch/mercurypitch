// ============================================================
// The Progress record, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A scored attempt is a `ronda puntuada`, a badge or an achievement a
// `distinción`, and a voice is `medida` where the English has it mapped. The
// league's zones are a football table's: `ascenso`, `permanencia`, `descenso`.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressRecordMessages } from './progress-record.messages'

export const MESSAGES = registerCatalog('i18n:progress-record.es', {
  // ── The moment ──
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
  momentMilestone: '«{name}» ya forma parte de tu registro.',
  momentBest: 'Nueva mejor marca comparable en {name}.',
  momentBestUnnamed: 'Nueva mejor marca comparable en esta práctica.',
  momentVoiceMoved: 'Tu huella vocal tiene una nueva lectura.',
  momentVoiceSaved: 'Tu huella vocal está guardada.',
  momentVoiceTwin: 'Compartes rango con {singer}.',
  momentStreak: plural({
    one: 'Has practicado {n} día.',
    many: 'Has practicado {n} de días seguidos.',
    other: 'Has practicado {n}\u00a0días seguidos.',
  }),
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
      'La primera huella vocal guardada y la última se pueden comparar, y al menos una medida ha cambiado lo suficiente para mostrarse.',
    'voiceprint-reading':
      'Tu huella vocal guardada es la única lectura hasta ahora, y aún no hay ninguna práctica registrada.',
    consistency: 'Tu racha actual es la señal de constancia más clara.',
    challenge: 'Es el último reto o intento en Legend registrado.',
    'challenge-traced':
      'Es el último reto o intento en Legend registrado, con su línea de tono guardada.',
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
  latestAccuracy: 'Última precisión medida',
  latestSteadiness: 'Última estabilidad medida',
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
  days: plural({ one: '{n} día', many: '{n} de días', other: '{n} días' }),
  // A tile's one line has 14 characters, and 12, so the form for a million
  // leaves its `de` out here and in the next.
  semitones: plural({
    one: '{n} semitono',
    many: '{n} semitonos',
    other: '{n} semitonos',
  }),
  scorePoints: plural({
    one: '{n} punto',
    many: '{n} puntos',
    other: '{n} puntos',
  }),

  // ── The weeks ──
  weekRange: 'Del {start} al {end}',
  weekDays: plural({
    one: '{n} día activo',
    many: '{n} de días activos',
    other: '{n} días activos',
  }),
  weekAttempts: plural({
    one: '{n} ronda',
    many: '{n} de rondas',
    other: '{n} rondas',
  }),
  weekNotLoaded:
    'No aparece ninguna ronda puntuada de esa semana en el historial cargado.',
  weekQuiet: 'No hay ninguna práctica puntuada registrada en esa semana.',
  attemptsAcross: '{attempts} en {days}.',
  attemptsCounted: plural({
    one: '{n} ronda puntuada',
    many: '{n} de rondas puntuadas',
    other: '{n} rondas puntuadas',
  }),
  daysCounted: plural({
    one: '{n} día activo',
    many: '{n} de días activos',
    other: '{n} días activos',
  }),

  // ── The rhythm: all thirteen weeks together ──
  rhythmQuiet: 'Las últimas 13 semanas siguen en silencio.',
  rhythmWeeks: plural({
    one: '{n} semana activa de las últimas 13.',
    many: '{n} de semanas activas de las últimas 13.',
    other: '{n} semanas activas de las últimas 13.',
  }),
  rhythmBegin:
    'Termina una práctica puntuada para dejar la primera marca de este periodo.',
  rhythmTrace: 'Actividad puntuada por semana',

  // ── A skill thread: one exercise's or one song's scores over time ──
  threadEarlier: '{name} (sistema de puntuación anterior)',
  threadSetup: '{kind} · mismos ajustes',
  threadScore: 'Puntuación',
  threadAbove: plural({
    one: 'La última puntuación está {n} punto por encima de la mejor marca comparable anterior.',
    many: 'La última puntuación está {n} de puntos por encima de la mejor marca comparable anterior.',
    other:
      'La última puntuación está {n} puntos por encima de la mejor marca comparable anterior.',
  }),
  threadAttempts: plural({
    one: 'Se ha registrado {n} ronda puntuada del mismo ejercicio o la misma canción.',
    many: 'Se han registrado {n} de rondas puntuadas del mismo ejercicio o la misma canción.',
    other:
      'Se han registrado {n} rondas puntuadas del mismo ejercicio o la misma canción.',
  }),

  // ── The voice: the latest voiceprint ──
  voiceNoneTitle: 'Mide tu voz para empezar este capítulo.',
  voiceNone: 'Sin huella vocal guardada',
  voiceNoneText:
    'Una lectura guardada de Voice Mirror puede poner, junto a tu historial de práctica, el rango, la precisión y la estabilidad que ha medido.',
  voiceTitle: 'Tu última huella vocal medida.',
  voiceTwinTitle:
    'Tu última huella vocal coincide en parte con la voz de {singer}.',
  voiceMapped: 'Medida el {date}',
  voiceMappedUndated: 'Medida en una fecha desconocida',
  voiceText:
    'Este capítulo solo muestra la última lectura guardada. Cada medida va por separado: no hay una puntuación global de la voz.',

  // ── The practice paths: the kinds of practice there have been ──
  pathAct: select({
    song_completed: 'Interpretaciones de karaoke',
    playlist_created: 'Listas creadas',
    playlist_completed: 'Listas completadas',
    stems_separated: 'Pistas separadas',
    melody_created: 'Melodías creadas',
    ascent_week_completed: 'Semanas de El ascenso',
    karaoke_scored: 'Rondas de karaoke puntuadas',
  }),
  pathDays: plural({
    one: '{n} día activo en estas 13 semanas',
    many: '{n} de días activos en estas 13 semanas',
    other: '{n} días activos en estas 13 semanas',
  }),
  pathOverall: '{count} · en total',
  pathAtLeast: 'Al menos {count} en el historial cargado de la cuenta',
  countPerformances: plural({
    one: '{n} interpretación registrada',
    many: '{n} de interpretaciones registradas',
    other: '{n} interpretaciones registradas',
  }),
  countPlaylists: plural({
    one: '{n} lista creada',
    many: '{n} de listas creadas',
    other: '{n} listas creadas',
  }),
  countPlaylistsCompleted: plural({
    one: '{n} lista completada',
    many: '{n} de listas completadas',
    other: '{n} listas completadas',
  }),
  countStems: plural({
    one: '{n} separación de pistas registrada',
    many: '{n} de separaciones de pistas registradas',
    other: '{n} separaciones de pistas registradas',
  }),
  countMelodies: plural({
    one: '{n} melodía registrada',
    many: '{n} de melodías registradas',
    other: '{n} melodías registradas',
  }),
  countAscentWeeks: plural({
    one: '{n} semana completada',
    many: '{n} de semanas completadas',
    other: '{n} semanas completadas',
  }),
  countKaraokeRuns: plural({
    one: '{n} ronda puntuada',
    many: '{n} de rondas puntuadas',
    other: '{n} rondas puntuadas',
  }),
  pathsCover: select({
    none: 'En estas 13 semanas no aparece ninguna práctica puntuada, y no hay disponible ninguna acción registrada de la cuenta.',
    runs: 'Los caminos de práctica puntuada abarcan las últimas 13 semanas.',
    acts: 'De las acciones de la cuenta se muestra el total registrado; en estas 13 semanas no aparece ningún camino puntuado.',
    'acts-loaded':
      'De las acciones de la cuenta se muestra el mínimo hallado en el historial cargado; en estas 13 semanas no aparece ningún camino puntuado.',
    both: 'Los caminos de práctica puntuada abarcan 13 semanas; de las acciones de la cuenta se muestra el total registrado.',
    'both-loaded':
      'Los caminos de práctica puntuada abarcan 13 semanas; de las acciones de la cuenta se muestra el mínimo hallado en el historial cargado.',
  }),
  pathLastAct: select({
    song_completed:
      'Lo último que consta en tu cuenta: interpretaciones de karaoke.',
    playlist_created: 'Lo último que consta en tu cuenta: listas creadas.',
    playlist_completed:
      'Lo último que consta en tu cuenta: listas completadas.',
    stems_separated: 'Lo último que consta en tu cuenta: pistas separadas.',
    melody_created: 'Lo último que consta en tu cuenta: melodías creadas.',
    ascent_week_completed:
      'Lo último que consta en tu cuenta: semanas de El ascenso.',
    karaoke_scored:
      'Lo último que consta en tu cuenta: rondas de karaoke puntuadas.',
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
    badge: 'Insignia',
    bronze: 'Insignia de bronce',
    silver: 'Insignia de plata',
    gold: 'Insignia de oro',
    platinum: 'Insignia de platino',
    achievement: 'Logro',
  }),
  earned: select({ badge: 'Conseguida', achievement: 'Conseguido' }),
  earnedOn: select({
    badge: 'Conseguida el {date}',
    achievement: 'Conseguido el {date}',
  }),
  earnedUndated: 'Fecha no disponible',
  goalPoints: plural({
    one: '+{n} punto',
    many: '+{n} de puntos',
    other: '+{n} puntos',
  }),
  shelf: select({
    beginnings: 'Primeros pasos',
    building: 'En marcha',
    mastery: 'Maestría',
  }),
  shelfLine: select({
    beginnings: 'Primeras veces. La mayoría llegan en tu primera semana.',
    building:
      'El ritmo de cada semana: casi todas deberían traer uno de estos.',
    mastery: 'El camino largo. Meses, no semanas.',
  }),
  cabinetNone: 'Aún no se ha definido nada que conseguir.',
  cabinetEarned: '{badges} y {achievements} conseguidos.',
  cabinetEarnedUnderWay: plural({
    one: '{badges} y {achievements} conseguidos, {n} en curso.',
    many: '{badges} y {achievements} conseguidos, {n} en curso.',
    other: '{badges} y {achievements} conseguidos, {n} en curso.',
  }),
  badgesOf: plural({
    one: '{earned} de {n} insignia',
    many: '{earned} de {n} de insignias',
    other: '{earned} de {n} insignias',
  }),
  achievementsOf: plural({
    one: '{earned} de {n} logro',
    many: '{earned} de {n} de logros',
    other: '{earned} de {n} logros',
  }),

  // ── The league's card ──
  leagueRankOf: ordinal({ other: 'Puesto {n} de {size}' }),
  leagueRank: ordinal({ other: 'Puesto {n}' }),
  leaguePoints: plural({
    one: '{n} punto',
    many: '{n} de puntos',
    other: '{n} puntos',
  }),
  leagueStanding: 'Clasificación disponible',
  leagueZone: select({
    promote: 'Zona de ascenso',
    demote: 'Zona de descenso',
    hold: 'Zona de permanencia',
  }),
  leagueWeek: 'Semana del {date}',
  leagueWeekUndated: 'Semana actual',

  // ── The history: one row a run ──
  historyCount: plural({
    one: '{n} ronda puntuada reciente disponible en estas 13 semanas.',
    many: '{n} de rondas puntuadas recientes disponibles en estas 13 semanas.',
    other: '{n} rondas puntuadas recientes disponibles en estas 13 semanas.',
  }),
  historyAll: 'Todas',
  runScore: 'Puntuación: {percent}',
  runAccuracy: 'Precisión: {percent}',
  runNotes: plural({
    one: '{hit}\u00a0de\u00a0{n}\u00a0nota',
    many: '{hit}\u00a0de\u00a0{n}\u00a0de\u00a0notas',
    other: '{hit}\u00a0de\u00a0{n}\u00a0notas',
  }),
  runSeconds: plural({
    one: '{n}\u00a0s medido',
    many: '{n}\u00a0s medidos',
    other: '{n}\u00a0s medidos',
  }),
  runMinutes: plural({
    one: '{n}\u00a0min medido',
    many: '{n}\u00a0min medidos',
    other: '{n}\u00a0min medidos',
  }),
  runMinutesSeconds: plural({
    one: '{n}\u00a0min {seconds}\u00a0s medidos',
    many: '{n}\u00a0min {seconds}\u00a0s medidos',
    other: '{n}\u00a0min {seconds}\u00a0s medidos',
  }),
  runBest: 'Mejor marca comparable',
  runUndated: 'Fecha no disponible',
  runScored: 'Ronda puntuada',
  runComparable: 'Con datos para comparar',
  runNotComparable: 'Esta ronda antigua no permite una comparación justa',
  runReady: 'Permite una comparación justa',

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
} satisfies Translation<ProgressRecordMessages>)
