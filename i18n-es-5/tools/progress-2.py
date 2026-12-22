"""progress-2.py <worktree>: the Spanish of the phone's Progress page, its guide, the constellation and the epithets."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
R=sys.argv[1]

W(f'{R}/apps/mercurypitch/src/shell/progress/progress-page.messages.es.ts',"The phone's Progress page",[
 'A badge or an achievement is a `distinción`, together the `hitos`, and a run a',
 '`ronda`. The dates of a week are a line of their own ("Del 3 al 9 de ago"),',
 'so the two messages that hold them begin with them, or a sentence does.'],
 'ProgressPageMessages','progress-page','i18n:progress-page','''\
  // ── The top of the page ──
  whatCounts: 'Qué cuenta',
  share: 'Compartir tu progreso',
  period: 'Periodo del progreso',

  // ── The moments: the card at the top ──
  moments: 'Momentos',
  carousel: 'carrusel',
  slide: 'tarjeta',
  chooseMoment: 'Elegir un momento',
  momentDot: @@Momento {index} de {n}: {title}|Momento {index} de {n}: {title}|Momento {index} de {n}: {title}@@,
  shareMoment: 'Compartir este momento',

  // ── The rhythm: the last weeks, a bar each ──
  rhythm: 'Ritmo',
  tapAWeek: 'Toca una semana',
  weeksTrace: 'Práctica por semana',
  milestonePin: 'Hito conseguido esa semana',

  weekBar: @@Semana {index} de {n}. {dates}.|Semana {index} de {n}. {dates}.|Semana {index} de {n}. {dates}.@@,
  weekKinds: '{kinds}.',
  weekNoKinds: 'Ningún tipo de ronda registrado.',
  weekLoaded: 'Solo del historial cargado.',
  weekMilestone: 'Hito: {name}.',

  // ── A week, in the sheet its bar opens ──
  weekOf: '{dates}. Resumen de la semana',
  week: @@Semana {index} de {n}|Semana {index} de {n}|Semana {index} de {n}@@,
  weekDays: @@día activo|de días activos|días activos@@,
  weekAttempts: @@ronda|de rondas|rondas@@,
  weekKindsList: 'Tipos de ronda de esta semana',
  weekMark: 'Hito: {name}',
  weekRead: 'Los datos de esta semana salen solo del historial cargado.',

  // ── The skill threads ──
  threads: 'Evolución',
  likeWithLike: 'Entre rondas comparables',
  threadsNone: 'Aún no hay rondas comparables.',
  threadsNoneText: 'Repite el mismo ejercicio para ver un antes y un después.',
  threadPoints: '{name}, {measure}',
  threadPoint: '{label}: {value}',

  // ── The voice ──
  voice: 'Tu voz',
  notMapped: 'Aún sin medir',
  voiceNone: 'Tu voz empieza con una huella vocal.',
  voiceNoneText:
    'Mide tu rango una vez para ver tu voz junto a tu registro de práctica.',
  rangeKeys:
    'Rango medido: de {low} a {high}, en un teclado de {from} a {to}.',
  range: 'De {low} a {high}',
  closestVoice: 'La voz más cercana: {singer}',

  // ── The practice paths ──
  paths: 'Caminos de práctica',
  mostRecent: 'Lo más reciente.',

  // ── The milestones: the badges and achievements earned ──
  milestones: 'Hitos',
  earnedNotEstimated: 'Conseguidos, no estimados',
  marksUnread:
    'Tus distinciones no están disponibles. Vuelve a conectarte para cargar tus insignias y logros guardados. No se ha eliminado nada.',
  marksNone:
    'Aquí quedará tu primera distinción. Los hitos solo aparecen cuando se cumple de verdad lo que piden.',
  marksShelf: 'Hitos conseguidos',

  // ── Every badge and achievement there is, in a sheet ──
  cabinet: 'Insignias y logros',
  cabinetUnread:
    'Vuelve a conectarte para cargar tus insignias y logros. No se ha eliminado nada.',
  badges: 'Insignias',
  achievements: 'Logros',
  goalCount: '{name}: {count}',

  // ── The history: one row a run ──
  history: 'Historial',
  filterHistory: 'Filtrar el historial',
  historyNone: 'Ninguna práctica registrada coincide con este filtro.',
  runKind: '{kind}:',

  // ── Before there is a record, and without one ──
  opening: 'Abriendo tu registro de progreso.',
  emptyTitle: 'Tu progreso empieza con una ronda.',
  emptyText: 'Termina una ronda puntuada y aparecerá aquí, semana a semana.',
  whatCountsAsProgress: 'Qué cuenta como progreso',
  failedTitle: 'Tu registro guardado sigue donde lo dejaste.',
  failedText: 'Prueba a abrir Progreso otra vez.',
  tryAgain: 'Reintentar',
  partTitle: 'No se han podido cargar algunos datos.',
  partText: 'Se muestra el último registro disponible.',
  retry: 'Reintentar',
''')

W(f'{R}/src/features/progress/what-counts.messages.es.ts','What counts where',[
 'A run is a `ronda`, and a leaderboard a `clasificación`.'],
 'WhatCountsMessages','what-counts','i18n:what-counts','''\
  title: 'Qué cuenta y dónde',
  lede: 'Todo lo que cantas y se puntúa es una ronda. Las hay de cuatro tipos, se cuentan juntas, y el color te dice cuál es cuál allí donde las veas.',

  ranked: 'Para la clasificación',
  notRanked: 'Fuera de la clasificación',

  // ── The four chapters ──
  compared: 'Por qué algunas rondas quedan fuera de la clasificación',
  comparedText:
    'Una clasificación solo significa algo cuando todo el mundo ha cantado lo mismo. La melodía de una práctica la eliges tú, y un ejercicio lo repites tantas veces como quieras, así que ninguno de los dos sirve para comparar a unas personas con otras. Se puntúan para ti, y cuentan igualmente para tu racha, tus insignias y tus totales.',
  counted: 'Dónde se cuentan tus rondas',
  countedText:
    'Con la sesión iniciada, tus rondas se cuentan en toda tu cuenta, en cada dispositivo en el que inicies sesión. Sin sesión, se cuentan en el dispositivo en el que las hiciste, y por cada dirección del sitio web, así que las rondas del sitio de desarrollo no se suman a las del principal. Al iniciar sesión, se juntan.',
  published: 'Publicar no añade una ronda',
  publishedText:
    'Los resultados de Comunidad son copias de rondas completadas, y las melodías son las que has compartido. Publicar o ver un resultado no añade una ronda al historial de práctica de nadie. Los resultados y las melodías publicados se cuentan aparte de tus totales de rondas.',
  trend: 'Cuando la tendencia de la puntuación sigue vacía',
  trendText:
    'La línea de tendencia se dibuja solo con las rondas que guardan el detalle del tono nota a nota, así que puede necesitar algunas rondas más que el recuento. El recuento nunca espera por eso: si la ronda se ha hecho, está en el número.',
''')

W(f'{R}/src/features/progress/progress-status.messages.es.ts',"The Progress record's reading",[
 'The app writes `{what}`, `{first}` and `{second}` with a capital, so each',
 'stands at the start of a sentence.'],
 'ProgressStatusMessages','progress-status','i18n:progress-status','''\
  failed:
    'No se ha podido cargar Progreso. Tu práctica guardada no ha cambiado.',
  partial: '{what}. Se sigue mostrando el registro disponible.',
  partialTwo:
    '{first}. {second}. Se sigue mostrando el registro disponible.',
  partialUnnamed: 'No se han podido cargar algunos datos.',
''')

W(f'{R}/src/features/voice-constellation/voice-constellation.messages.es.ts','Voice Constellation',[
 'A famous singer is `una gran voz`, and a saved match `una voz gemela`,',
 'feminine whoever the singer is. A portrait is `descubierto`, never',
 '`desbloqueado`: nothing here is won or paid for.'],
 'VoiceConstellationMessages','voice-constellation','i18n:constellation','''\
  // ── The top of the page ──
  journey: 'El recorrido de tu voz',
  title: 'Mira adónde ha llegado tu voz',
  lede: 'Cada huella vocal puede descubrirte una gran voz. Tu última voz gemela guardada brilla ahora, y las anteriores siguen en tu camino. Las demás son aquí un misterio.',

  // ── The panel under it: where the voice is now ──
  status: 'Tu constelación hoy',
  latest: 'Última huella vocal',
  noMatch: 'Ninguna voz gemela registrada',
  rangeStory: plural({
    one: 'Tu último rango medido, {range}, coincide en parte con el tipo de voz {voices}. Es una guía orientativa, no un diagnóstico ni una clasificación.',
    many: 'Tu último rango medido, {range}, coincide en parte con los tipos de voz {voices}. Son guías orientativas, no un diagnóstico ni una clasificación.',
    other:
      'Tu último rango medido, {range}, coincide en parte con los tipos de voz {voices}. Son guías orientativas, no un diagnóstico ni una clasificación.',
  }),
  rangeNone:
    'Los tipos de voz de abajo son guías orientativas, no un diagnóstico ni una clasificación.',
  savedMatches: @@voz gemela guardada|de voces gemelas guardadas|voces gemelas guardadas@@,
  waiting: select({
    loading: 'Comprobando el historial guardado…',
    error: 'Historial no disponible',
  }),
  waitingText: select({
    loading:
      'Los retratos que has descubierto aparecerán cuando el historial de esta cuenta esté listo.',
    error:
      'No se muestra ningún retrato mientras no se pueda comprobar el historial guardado.',
  }),

  // ── Notices over the map ──
  restoring: 'Recuperando tus voces gemelas guardadas…',
  failedLead: 'No se han podido cargar tus voces gemelas guardadas.',
  failedText:
    'El mapa entero sigue aquí, con todos los retratos ocultos hasta que tu historial esté disponible.',
  tryAgain: 'Reintentar',
  emptyLead: 'Tu constelación te espera.',
  emptyText:
    'Haz una lectura de Voice Mirror para descubrir tu primera voz gemela.',
  makeVoiceprint: 'Crear una huella vocal',

  // ── The map ──
  lowToHigh: 'De grave a agudo',
  map: 'Tu constelación de voces',
  mapKey: 'Los colores del mapa',
  key: select({ current: 'Actual', past: 'Anterior', mystery: 'Misterio' }),
  bandRange: '{range} · guía orientativa',

  // ── A singer's card on the map ──
  state: select({
    current: 'Voz gemela actual',
    past: 'Voz gemela anterior',
    unmatched: 'Retrato misterioso',
    loading: 'Comprobando',
    error: 'Sin historial',
  }),
  portrait: select({
    current: '{name}, tu voz gemela actual',
    past: '{name}, una voz gemela anterior',
  }),
  matched: 'Hallada el {date}',
  hidden: select({
    unmatched: 'Se descubre con una lectura guardada de Voice Mirror.',
    loading: 'Comprobando tus voces gemelas guardadas.',
    error: 'El historial guardado no está disponible.',
  }),
  openPortrait: 'Abrir los detalles del retrato de {name}',

  // ── A portrait's details, over the page ──
  caricature:
    'Caricatura ilustrada de {name} al estilo del cielo estrellado de Mercury Pitch',
  closeDetails: 'Cerrar los detalles del retrato',
  matchStory: select({
    current: 'Es tu última voz gemela guardada de Voice Mirror.',
    past: 'Este retrato sigue a la vista gracias a una lectura anterior de Voice Mirror.',
  }),
  neighborhood: 'Zona de voz',
  referenceRange: 'Rango de referencia',
  broadGuide: 'Guía orientativa',
  revealed: 'Fecha del hallazgo',
  placed:
    'Mercury Pitch sitúa esta gran voz en la amplia zona de {voice}. El tipo de voz es una referencia con la que jugar, no un rango medido.',
  browse: 'Recorrer los retratos descubiertos',
  previous: 'Anterior',
  position: @@{position} de {n} retrato|{position} de {n} de retratos|{position} de {n} retratos@@,
  next: 'Siguiente',
  makeAnother: 'Crear otra huella vocal',
  openingMirror: 'Abriendo Voice Mirror…',

  // ── Matches with a singer the map no longer has ──
  olderEyebrow: 'Guardadas de otras ediciones',
  older: 'Voces gemelas de ediciones anteriores',
  olderText: @@Estos nombres forman parte de tu historial guardado, pero no están en el mapa actual de {n} gran voz.|Estos nombres forman parte de tu historial guardado, pero no están en el mapa actual de {n} de grandes voces.|Estos nombres forman parte de tu historial guardado, pero no están en el mapa actual de {n} grandes voces.@@,
  olderState: select({
    current: 'Tu voz gemela actual',
    past: 'Una voz gemela anterior',
  }),

  // ── The gallery on the website, where every portrait is open ──
  galleryEyebrow: 'La galería pública de grandes voces',
  gallery: '¿Te intrigan los rostros que siguen en sombra?',
  galleryText:
    'Explora la colección completa de retratos y descubre cómo convierte Voice Mirror un rango medido en una referencia con la que jugar.',
  galleryLink: 'Ver la galería completa',
  privacy:
    'Los retratos por descubrir no se cargan en esta vista. Lo que se muestra lo decide tu historial guardado de Voice Mirror, no una nueva suposición.',
''')

W(f'{R}/src/features/mirror/legend-epithets.messages.es.ts',"The famous singers' epithets",[
 'The nickname each singer has in Spanish, where there is one: Sinatra is `La',
 'Voz` in Spain, so Whitney Houston keeps hers in English, and David Bowie is',
 '`El Duque Blanco`. Satchmo and Lady Day are names in every language, and a',
 "song keeps its title's English."],
 'LegendEpithetsMessages','legend-epithets','i18n:legend-epithets','''\
  epithet: select({
    // Nicknames.
    'elvis-presley': 'El rey del rock and roll',
    'frank-sinatra': 'La Voz',
    'johnny-cash': 'El hombre de negro',
    'barry-white': 'La morsa del amor',
    cher: 'La diosa del pop',
    'whitney-houston': 'The Voice',
    'bruce-dickinson': 'La sirena antiaérea',
    'david-bowie': 'El Duque Blanco',
    'michael-jackson': 'El rey del pop',
    prince: 'Su majestad púrpura',
    'aretha-franklin': 'La reina del soul',
    'louis-armstrong': 'Satchmo',
    'nina-simone': 'La suma sacerdotisa del soul',
    'edith-piaf': 'El gorrión de París',
    'umm-kulthum': 'La estrella de Oriente',
    'nusrat-fateh-ali-khan': 'El rey del qawwali',
    'miriam-makeba': 'Mamá África',
    'billie-holiday': 'Lady Day',
    'dolly-parton': 'La reina del country',
    'patti-smith': 'La madrina del punk',

    // A few words about the voice, or the singer.
    'freddie-mercury': 'El campeón del pie de micrófono',
    'amy-winehouse': 'El moño colmena y el blues',
    adele: 'Una voz como un trueno',
    'kurt-cobain': 'La voz de una generación',
    'mariah-carey': 'La reina del registro de silbido',
    'luciano-pavarotti': 'El tenor de los tenores',
    'ariana-grande': 'La coleta y el registro de silbido',
    'paul-robeson': 'La voz que llevó la libertad',
    'pj-harvey': 'La voz camaleónica del rock',
    'lady-gaga': 'La voz camaleónica del pop',

    // The title of her song.
    'celine-dion': 'My Heart Will Go On',
  }),
  none: 'Una voz con la que compartes cielo',

  portrait: 'Retrato de {name} en forma de constelación',
''')
