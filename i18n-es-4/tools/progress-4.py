import sys, importlib.util
sys.dont_write_bytecode=True
sp=importlib.util.spec_from_file_location('wc','/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools/write-catalog.py'); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); w=m.write_catalog
A='apps/mercurypitch/src/shell/'
w(A+'legend/legend-card.messages.es.ts','The Legend outside its room',[
 'Legend is a name with no article, feminine where a word has to agree with it:',
 'it is a melody.'],
 'LegendCardMessages','legend-card','i18n:legend-card','''  endsIn: 'Termina en {time}',
  closing: 'Se está cerrando',
  line: 'Todo el mundo canta las mismas notas, tal como están escritas.',
  best: 'Tu mejor marca: {best}\\u00a0%',
''')
w(A+'legend/legend-room.messages.es.ts','The Legend room',[
 'Legend is a name with no article, feminine where a word has to agree with it:',
 'it is a melody. Founder is a name too, with no article and no gender. One go',
 'at a Legend is an `intento`, never a `toma`, and a note that is not lit is',
 '`sin iluminar`: nobody fails here.'],
 'LegendRoomMessages','legend-room','i18n:legend-room','''  // ── The door, before it has a Legend to show ──
  loading: 'Cargando Legend',
  failedLead: 'No se ha podido cargar Legend.',
  failedRest: 'Comprueba la conexión y vuelve a intentarlo.',
  tryAgain: 'Reintentar',
  none: 'Ahora mismo no hay ninguna Legend abierta.',

  // ── The Legend that is running ──
  notesOn: @@{n} nota · {note}|{n} de notas · {note}|{n} notas · {note}@@,
  notesFromTo: @@{n} nota · de {low} a {high}|{n} de notas · de {low} a {high}|{n} notas · de {low} a {high}@@,
  poster: 'La melodía: {notes}',
  takesStillCount: 'Se está cerrando: los intentos aún cuentan un poco más',
  hearLine: 'Escuchar la melodía',
  stopLine: 'Parar la melodía',
  hearOriginal: 'Escuchar el original',
  range: select({
    above:
      'Esta Legend está escrita por encima de tu rango de {voice}: una hazaña para otra voz. Cántala igualmente si te apetece: se puntúa tal como está escrita.',
    below:
      'Esta Legend está escrita por debajo de tu rango de {voice}: una hazaña para otra voz. Cántala igualmente si te apetece: se puntúa tal como está escrita.',
  }),

  asksFor: 'te pide',
  founderScore: 'Founder',
  yourBest: 'tu marca',

  sang: @@{n} cantante la ha cantado|{n} de cantantes la han cantado|{n} cantantes la han cantado@@,
  completed: @@{n} la ha completado|{n} la han completado|{n} la han completado@@,
  counts: '{sang}, {completed}',

  // ── The board ──
  board: 'Clasificación',
  founder: 'Founder',
  you: 'Tú',
  // The switch by its own words, as the Account screen has it.
  notRanked:
    'Tu mejor marca: {best}\\u00a0%. No estás en la clasificación: para entrar, activa «Mostrar mi nombre en público» en Cuenta.',
  beatFounder: 'Has superado a Founder: tu mejor marca es {best}\\u00a0%',
  bestInTop: @@Tu mejor marca: {best}\\u00a0%, entre el {top}\\u00a0% mejor de {n} cantante|Tu mejor marca: {best}\\u00a0%, entre el {top}\\u00a0% mejor de {n} de cantantes|Tu mejor marca: {best}\\u00a0%, entre el {top}\\u00a0% mejor de {n} cantantes@@,

  // ── The past Legends ──
  // The name takes no plural, so the heading leaves it out.
  past: 'Las anteriores',
  closed: 'Cerrada',
  closedOn: 'Cerrada el {date}',
  podium: 'El podio de {title}',
  nameWithheld: 'Nombre oculto',

  // ── The two buttons, and what stands over them ──
  singIt: 'Cantarla',
  signInToSing: 'Iniciar sesión para cantarla',
  practice: 'Practicar',
  buttonsNote:
    '«Cantarla» lleva un intento a la clasificación; la práctica nunca se registra.',
  nowOnBoard: 'Ya estás en la clasificación. Toca «Cantarla» para empezar.',
  savingLast: 'Guardando tu último intento',

  // ── The question before a first take for the board ──
  consentTitle: '¿La cantas para la clasificación?',
  consentBody:
    'Un intento para la clasificación pone el nombre de tu cuenta y tu puntuación en la clasificación pública de esta Legend, y los conserva en su podio cuando se cierra. Puedes volver a desactivar las clasificaciones públicas en la pantalla Cuenta cuando quieras y, si lo haces, los podios anteriores ocultan tu nombre.',
  consentPractice:
    '¿Prefieres que no? Cántala como práctica: no se registra nada en la clasificación.',
  consentFailed: 'No se ha podido guardar. Vuelve a intentarlo.',
  // The Account screen's switch, word for word.
  consentYes: 'Mostrar mi nombre en público',
  consentNo: 'Practicar sin clasificación',
  consentLater: 'Ahora no',

  // ── The take ──
  // The chip has 33 characters, so a take for the board is named by the board
  // alone, beside its opposite, a practice.
  getReady: select({
    ranked: 'Clasificación · Prepárate',
    practice: 'Práctica · Prepárate',
  }),
  rankedLit: @@Clasificación · {lit} de {n} nota|Clasificación · {lit} de {n} de notas|Clasificación · {lit} de {n} notas@@,
  practiceLit: @@Práctica · {lit} de {n} nota|Práctica · {lit} de {n} de notas|Práctica · {lit} de {n} notas@@,
  lit: @@{lit} de {n} nota iluminada|{lit} de {n} de notas iluminadas|{lit} de {n} notas iluminadas@@,
  stage: '{title}: {lit}',
  stageNoTitle: 'Legend: {lit}',
  startsOn: 'Empieza en {note}. Canta cada nota cuando llegue a la línea.',
  singEach: 'Canta cada nota cuando llegue a la línea.',
  asWritten: 'Tal como está escrita, para todo el mundo',
  end: 'Terminar y puntuar',
  stop: 'Parar',
  micDenied:
    'El micrófono está desactivado para esta app. Permítelo en Ajustes y vuelve a intentarlo.',
  back: 'Volver a Legend',

  // ── The result ──
  practiceTake: 'Práctica',
  state: select({
    practice: 'Fuera de la clasificación',
    saving: 'Guardando',
    posted: 'Publicado',
    failed: 'Sin publicar',
  }),
  asks: 'Legend te pide un {target}\\u00a0%.',
  asksReached: 'Legend te pide un {target}\\u00a0%, y lo has alcanzado.',
  badge: 'Su insignia es tuya.',
  savingTake: 'Guardando tu intento',
  notSignedIn:
    'Inicia sesión para publicar tus puntuaciones en Legend: este intento no se ha registrado.',
  notPosted:
    'Tu puntuación no se ha publicado. Vuelve a cantar la melodía cuando quieras.',
  signIn: 'Iniciar sesión',
  practiceStays: 'Las prácticas no entran en la clasificación.',

  take: 'Tu intento: {lit}',
  takeMissed: 'Tu intento: {lit}, {misses}',
  missedOne: select({
    flat: '{note} sin iluminar, por debajo',
    sharp: '{note} sin iluminar, por encima',
    unsung: '{note} sin cantar',
    unsteady: '{note} sin iluminar, inestable',
  }),
  missedTwo: '{first}, {second}',
  missedMany: @@{n} sin iluminar: {first}, {second} y {more} más|{n} sin iluminar: {first}, {second} y {more} más|{n} sin iluminar: {first}, {second} y {more} más@@,
  missedNote: select({
    flat: '{note} por debajo',
    sharp: '{note} por encima',
    unsung: '{note} sin cantar',
    unsteady: '{note} inestable',
  }),

  merc: select({
    'beat-founder': 'La marca de Founder ya es tuya.',
    completed: 'Ya está en la clasificación.',
    attempted: 'En la clasificación. Cada intento te prepara para subir.',
  }),
''')
w(A+'leagues/leagues.messages.es.ts','The Leagues screen',[
 'Who moves up and who drops are `puestos`, places, so that no word gives the',
 'singers a gender. The rungs keep their English names.'],
 'LeaguesMessages','leagues','i18n:leagues','''  // ── With no account ──
  invite: 'Sube un peldaño cada semana',
  inviteBody:
    'Las ligas son para cantantes con cuenta. Practicar da puntos durante la semana y, cada lunes, sube la parte alta de cada liga.',
  signIn: 'Iniciar sesión',

  // ── No league to show, and why ──
  unavailable: 'Las ligas aún no están en este servidor.',
  registeredOnly: 'Las ligas son para cantantes con cuenta.',
  loading: 'Cargando tu liga',
  failedLead: 'No se ha podido cargar tu liga.',
  failedRest: 'Comprueba la conexión y vuelve a intentarlo.',
  tryAgain: 'Reintentar',

  // ── The singer's league ──
  yours: 'Tu liga',
  place: '{place} de {size} esta semana, {points}',
  // A row of the standings has 12 characters, so the form for a million
  // leaves its `de` out.
  points: @@{n} punto|{n} puntos|{n} puntos@@,
  noPoints: 'Aún sin puntos esta semana',

  // ── This week ──
  thisWeek: 'Esta semana',
  movingUp: 'Vas camino de subir un peldaño',
  movingUpTo: 'Vas camino de subir a {rung}',
  dropping: 'Vas camino de bajar un peldaño',
  droppingTo: 'Vas camino de bajar a {rung}',
  holding: 'Conservas tu peldaño',
  topMove: @@Sube un peldaño {n} puesto, el primero con puntos.|Suben un peldaño los {n} de primeros puestos con puntos.|Suben un peldaño los {n} primeros puestos con puntos.@@,
  topMoveTo: @@Sube a {rung} {n} puesto, el primero con puntos.|Suben a {rung} los {n} de primeros puestos con puntos.|Suben a {rung} los {n} primeros puestos con puntos.@@,
  highest: 'Es el peldaño más alto que hay: consérvalo.',
  bottomDrop: @@Baja un peldaño {n} puesto, el último.|Bajan un peldaño los {n} de últimos puestos.|Bajan un peldaño los {n} últimos puestos.@@,
  bottomDropTo: @@Baja a {rung} {n} puesto, el último.|Bajan a {rung} los {n} de últimos puestos.|Bajan a {rung} los {n} últimos puestos.@@,
  nobodyDrops: 'De este peldaño no baja nadie.',
  nextCut: 'El próximo corte es dentro de {time}',

  // ── The standings ──
  standings: 'Clasificación',
  you: 'Tú',
  aboveLine: 'Por encima de esta línea, se sube un peldaño',
  aboveLineTo: 'Por encima de esta línea, se sube a {rung}',
  belowLine: 'Por debajo de esta línea, se baja un peldaño',
  belowLineTo: 'Por debajo de esta línea, se baja a {rung}',
  loadingStandings: 'Cargando la clasificación',
  standingsLater:
    'La clasificación aparecerá en cuanto este teléfono pueda cargarla.',
  nobodyYet:
    'Nadie ha puntuado aún esta semana. Termina un ejercicio o un reto para estrenar la clasificación.',

  // ── The ladder, highest rung first ──
  ladder: 'La escalera',
  nobodyMovesUp: 'A este peldaño no sube nadie',
  reach: 'Llega a {rung} para descubrir su trofeo',
''')
w('src/lib/league-board.messages.es.ts','The league board',[
 'A place stands for `puesto`, so it is always masculine: "4.º de 23".'],
 'LeagueBoardMessages','league-board','i18n:league-board','''  mysteryRung: 'Liga misteriosa',
  place: ordinal({ other: '{n}.º' }),
''')
w('src/lib/voice-names.messages.es.ts','The six voice types by name',[
 'Said of the voice, never of the singer: `tu rango de tenor`.'],
 'VoiceNamesMessages','voice-names','i18n:voice-names','''  nameInLine: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzosoprano',
    alto: 'contralto',
    tenor: 'tenor',
    baritone: 'barítono',
    bass: 'bajo',
  }),
''')
w('src/features/challenges/challenge-result.messages.es.ts','A Legend\'s result',[
 'Founder is a name, with no article and no gender.'],
 'ChallengeResultMessages','challenge-result','i18n:legend-result','''  headline: select({
    'beat-founder': 'Has superado a Founder',
    completed: 'Legend completada',
    attempted: 'Esta vez no',
  }),
  line: select({
    'beat-founder':
      '{score}\\u00a0% en «{title}». La cima acaba de cambiar de manos.',
    completed:
      '{score}\\u00a0% en «{title}» (el objetivo era {target}\\u00a0%). Ese intento ya está en la clasificación.',
    attempted:
      'Has llegado al {score}\\u00a0%. Legend te pide un {target}\\u00a0%. Cada intento te prepara para subir.',
  }),
''')
