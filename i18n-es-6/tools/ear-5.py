"""ear-5.py <worktree>: the Spanish of the Time station's five drills."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
R=sys.argv[1]; E=f'{R}/src/features/ear-lab'; L=f'{E}/merc/lit'
N={2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho',9:'nueve',10:'diez',11:'once',12:'doce',13:'trece',14:'catorce'}
CLICK={'third':('tercer','tercero'),'fourth':('cuarto','cuarto'),'fifth':('quinto','quinto'),'sixth':('sexto','sexto')}
WAY={'early':'se ha adelantado','late':'se ha retrasado'}

W(f'{E}/rhythm-drills.messages.es.ts','Pulse and The Chart: the words the two rhythm drills share',[
 'An onset of the rhythm is a `golpe`, and what the singer answers with a',
 '`toque`: `2 golpes sin tocar, 1 toque de más`.'],
 'RhythmDrillsMessages','rhythm-drills','i18n:ear-rhythm-drills','''\
  // ── The singer's bar, said over the stage ──
  yours: 'Tu turno. El compás empieza con tu primer toque.',
  tapping: @@Llevas {n} toque.|Llevas {n} de toques.|Llevas {n} toques.@@,
  beatOf: @@Tiempo {beat} de {n}|Tiempo {beat} de {n}|Tiempo {beat} de {n}@@,

  // ── The verdict, said over the stage ──
  clean: 'Sin fallos. Cada golpe, en su sitio.',
  noTake: 'Sin toma. El compás ha pasado sin un solo toque.',
  missedOnly: @@Casi: {n} golpe sin tocar.|Casi: {n} de golpes sin tocar.|Casi: {n} golpes sin tocar.@@,
  extraOnly: @@Casi: {n} toque de más.|Casi: {n} de toques de más.|Casi: {n} toques de más.@@,
  missedAndExtra: 'Casi: {missed} y {extra}.',
  onsetsMissed: @@{n} golpe sin tocar|{n} de golpes sin tocar|{n} golpes sin tocar@@,
  extraTaps: @@{n} toque de más|{n} de toques de más|{n} toques de más@@,

  // ── On the pad ──
  padTap: 'Toca',
  padClean: 'Sin fallos',
  padNotQuite: 'Casi',
  padCountIn: 'cuenta de entrada',
  padFirstTap: 'empieza con tu primer toque',
  keySpace: 'Espacio',

  // ── Over the stage, after the round ──
  tempo: '{n}\\u00a0BPM',

  // ── Under the pad that begins a run ──
  anchorNote:
    'Tu primer toque fija el compás, así que un retraso constante se anula solo.',
  roundTrip: 'A cada toque se le restan los {ms}\\u00a0ms de ida y vuelta.',

  // ── The plate's small print ──
  clears: 'Llegas a {value}',
  rawTaps: 'Toques sin corregir, con la latencia sin medir',
''')

W(f'{E}/pulse-drill.messages.es.ts',"Pulse's words",[
 'Its faculty is `Ritmo` already, so what it trains is the `dictado`: the',
 'singer gives back the rhythm that was heard.'],
 'PulseDrillMessages','pulse-drill','i18n:ear-pulse-drill','''\
  // ── On its "?" sheet ──
  measures: '{faculty} · dictado',
  description:
    'Cuatro clics marcan la entrada y suena un compás de golpes. Después espera: no suena nada hasta tu primer toque (en la pantalla o con la tecla Espacio), que es el primer golpe, llegue cuando llegue. Desde ahí el pulso te acompaña y el compás se llena de izquierda a derecha. Toca el resto del ritmo al mismo tempo, cada golpe en orden y ninguno de más. La lectura es la subdivisión más fina a la que llegas: negras, corcheas, tresillos o semicorcheas.',

  // ── Before the first call ──
  prompt: 'Un compás de golpes y, después, uno tuyo. Repite el ritmo.',
  calls: @@{n} ritmo|{n} de ritmos|{n} ritmos@@,

  // ── On the pad, while a call sounds and after its verdict ──
  padListen: 'Escucha',
  padTheCall: 'el ritmo',
  padNextCall: 'ya viene el siguiente',
''')

W(f'{E}/chart-drill.messages.es.ts',"The Chart's words",[
 'A chart is a `partitura`, and the notes one is written in come from',
 'instruments.messages.es.ts (`negras y corcheas`).'],
 'ChartDrillMessages','chart-drill','i18n:ear-chart-drill','''\
  // ── On its "?" sheet ──
  measures: '{faculty} · lectura a primera vista',
  description:
    'El ritmo está escrito encima de donde tocas, y no suena nada más que el pulso. Cuatro clics marcan el tempo y después espera: no suena nada hasta tu primer toque (en la pantalla o con la tecla Espacio), que es el primer golpe escrito, llegue cuando llegue. Desde ahí el pulso te acompaña y el compás se llena de izquierda a derecha. Toca el resto de la partitura al mismo tempo, cada golpe en orden y ninguno de más. Aquí lees; en Pulso, es un dictado.',

  // ── Before the first chart ──
  prompt: 'Un compás escrito sobre el clic. Tócalo a primera vista.',
  charts: @@{n} partitura|{n} de partituras|{n} partituras@@,
  chartsAsking: @@{n} partitura · {asks}|{n} de partituras · {asks}|{n} partituras · {asks}@@,
  asks: 'solo {values}',

  setLine: select({
'''+''.join("    '%d/15': 'Esta vez solo %s de las quince partituras.',\n"%(n,N[n]) for n in range(3,15))+'''\
  }),
  setLineMany: @@Esta vez solo {n} de las {whole} partituras.|Esta vez solo {n} de las {whole} partituras.|Esta vez solo {n} de las {whole} partituras.@@,
  setLineWithout: select({
'''+''.join("    '%d/15': 'Esta vez solo %s de las quince partituras, ninguna con {values}.',\n"%(n,N[n]) for n in range(2,13))+'''\
  }),
  setLineWithoutMany: @@Esta vez solo {n} de las {whole} partituras, ninguna con {values}.|Esta vez solo {n} de las {whole} partituras, ninguna con {values}.|Esta vez solo {n} de las {whole} partituras, ninguna con {values}.@@,

  // ── Its rating ──
  ratingName: 'Partitura',

  // ── On the pad, while the clicks count in and after the verdict ──
  padRead: 'Lee',
  padNextChart: 'ya viene la siguiente',
''')

W(f'{E}/drift-drill.messages.es.ts',"Drift's words",[
 'A tempo `sube`, `baja` or `se mantiene`, as on the bench.'],
 'DriftDrillMessages','drift-drill','i18n:ear-drift-drill','''\
  // ── On its "?" sheet ──
  measures: '{faculty} · tempo',
  description:
    'Once clics. Los cinco primeros mantienen el tempo; en los demás sube un poco, baja un poco o se mantiene. Di qué ha pasado. La deriva se reduce hasta el cambio de tempo más pequeño que aún notas. Ese número, en porcentaje, es tu lectura. En un tercio de las series el tempo se mantiene, así que decir siempre que sube o que baja no te llevará lejos.',

  // ── Before the first question ──
  prompt: 'Una serie de clics. ¿El tempo se mantiene, sube o baja?',

  // ── The answer is due ──
  question: '¿El tempo se ha mantenido, ha subido o ha bajado?',
  padsName: '¿El tempo se ha mantenido, ha subido o ha bajado?',
  pad: select({ steady: 'Igual', faster: 'Más rápido', slower: 'Más lento' }),

  // ── The staircase's level ──
  caption: 'Deriva',

  // ── The verdict, said over the stage ──
  right: select({
    steady: 'Sí. Se ha mantenido.',
    faster: 'Sí. Ha subido un {percent}.',
    slower: 'Sí. Ha bajado un {percent}.',
  }),
  wrong: select({
    steady: 'Se ha mantenido. La deriva aumenta.',
    faster: 'Ha subido un {percent}. La deriva aumenta.',
    slower: 'Ha bajado un {percent}. La deriva aumenta.',
  }),
''',same=('measures',))

def each(fmt):
    return ''.join("    '%s-%s': '%s',\n"%(k,w,fmt.replace('@short',CLICK[k][0]).replace('@long',CLICK[k][1]).replace('@went',WAY[w])) for k in CLICK for w in WAY)
W(f'{E}/grid-drill.messages.es.ts',"The Grid's words",[
 'How far off a click comes is its `desfase`; it goes `a destiempo`, and',
 '`se adelanta` or `se retrasa`.'],
 'GridDrillMessages','grid-drill','i18n:ear-grid-drill','''\
  // ── On its "?" sheet ──
  measures: '{faculty} · milisegundos',
  description:
    'Seis clics sobre una cuadrícula perfectamente regular. Uno de los cuatro últimos llega un poco antes o un poco después. Di cuál. El desfase se reduce hasta el fallo más fino que tu oído aún nota, en milisegundos. Aquí solo escuchas y no tocas nunca, así que la latencia de tu dispositivo no entra en este número.',

  // ── Before the first question ──
  prompt:
    'Seis clics sobre una cuadrícula regular. Uno de los cuatro últimos se adelanta o se retrasa.',

  // ── The answer is due ──
  question: '¿Qué clic ha ido a destiempo: el tercero, el cuarto, el quinto o el sexto?',
  padsName: '¿Qué clic ha ido a destiempo?',
  pad: select({
    third: 'Tercero',
    fourth: 'Cuarto',
    fifth: 'Quinto',
    sixth: 'Sexto',
  }),

  // ── The staircase's level ──
  caption: 'Desfase',

  // ── The verdict, said over the stage ──
  right: select({
'''+each('Sí. El @short clic @went {offset}.')+'''\
  }),
  wrong: select({
'''+each('Era el @long: @went {offset}. El desfase aumenta.')+'''\
  }),

  // ── Under the pads that begin a run ──
  clickNow: 'Clic: {voice} al {volume} (cámbialo en la sala)',
''')

W(f'{E}/subdivide-drill.messages.es.ts',"Subdivide's words",[],
 'SubdivideDrillMessages','subdivide-drill','i18n:ear-subdivide-drill','''\
  // ── On its "?" sheet ──
  measures: '{faculty} · compás',
  description:
    'La batería toca dos compases con el bombo en el uno: tres, cuatro, cinco, seis o siete por compás. Di qué compás es entre cuatro respuestas; las otras tres cambian en cada pregunta. Cuenta desde el bombo y siente dónde vuelve a caer: el 6/8 se mece en dos grupos de tres, el 7/8 cojea y el 5/4 se inclina. Tras un fallo, los compases vuelven a sonar, más despacio.',

  // ── Before the first question ──
  prompt: 'Dos compases a la batería. ¿Qué compás es?',

  // ── The answer is due ──
  question: '¿Qué compás es?',
''')

W(f'{L}/lit-lanes.messages.es.ts',"The drum lanes' words",[],
 'LitLanesMessages','lit-lanes','i18n:ear-lit-lanes','''\
  // ── Drawn ──
  lane: select({ hat: 'charles', snare: 'caja', kick: 'bombo' }),
  barsOfGroups: 'dos compases de {groups}',
  barsOfBeats: @@dos compases de {n} tiempo|dos compases de {n} de tiempos|dos compases de {n} tiempos@@,

  // ── The instrument's name, to a screen reader ──
  atRest: 'La batería en tres carriles: charles, caja y bombo',
  playing: 'La batería en tres carriles, sonando',
  told: 'La batería en tres carriles: {metre}, {bars}',
''')

W(f'{L}/lit-pendulum.messages.es.ts',"The pendulum's words",[
 'A bead is a `perla`, as on the chain (lit-chain.messages.es.ts).'],
 'LitPendulumMessages','lit-pendulum','i18n:ear-lit-pendulum','''\
  // ── Drawn ──
  fiveSteady: 'cinco iguales',
  thenSix: 'y seis más',
  tempo: 'tempo',
  went: select({
    steady: 'Se mantiene',
    faster: 'Sube un {percent}',
    slower: 'Baja un {percent}',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Un péndulo sobre once perlas, en reposo',
  click: 'Un péndulo sobre once perlas, clic {click} de 11',
  told: select({
    steady: 'Un péndulo sobre once perlas: el tempo se ha mantenido',
    faster:
      'Un péndulo sobre once perlas: el tempo ha subido un {number} por ciento',
    slower:
      'Un péndulo sobre once perlas: el tempo ha bajado un {number} por ciento',
  }),
''',same=('tempo',))

W(f'{L}/lit-rhythm.messages.es.ts',"The rhythm lane's words",[
 'The two rows are the `Ritmo` or the `Partitura`, and the singer: `Tú`.'],
 'LitRhythmMessages','lit-rhythm','i18n:ear-lit-rhythm','''\
  // ── On the lane ──
  row: select({ call: 'Ritmo', chart: 'Partitura' }),
  rowYours: 'Tú',
  now: select({
    count: 'Cuenta de entrada',
    call: 'El ritmo',
    response: 'Tu turno',
  }),
  told: select({
    call: 'El ritmo, escrito sobre el tuyo',
    chart: 'Tu compás frente a la partitura',
  }),

  // ── The lane, to a screen reader ──
  atRest: 'Un compás de ritmo, aún sin tocar',
  beat: select({
    count: 'Un compás de ritmo, cuenta de entrada, tiempo {beat}',
    call: 'Un compás de ritmo que suena, tiempo {beat}',
    response: 'Un compás de ritmo, tu turno, tiempo {beat}',
  }),
  waiting: 'Un compás de ritmo, tu turno: toca para empezarlo',
  allMet: select({
    call: 'Un compás de ritmo: cada golpe, en su sitio',
    chart: 'Un compás de ritmo: cada golpe de la partitura, en su sitio',
  }),
  notAllMet: 'Un compás de ritmo: {missed}, {extra}',
''')

W(f'{L}/lit-rods.messages.es.ts',"The rods' words",[
 'A click goes `a destiempo`, and its `desfase` is `antes` or `después`.'],
 'LitRodsMessages','lit-rods','i18n:ear-lit-rods','''\
  // ── Drawn ──
  oneIsOff: 'de los cuatro últimos, uno a destiempo',
  howFar: select({ early: '{offset} antes', late: '{offset} después' }),

  // ── The instrument's name, to a screen reader ──
  atRest:
    'Seis varillas en una cuadrícula; una de las cuatro últimas está fuera de su sitio',
  told: select({
'''+each('Seis varillas en una cuadrícula: el @short clic @went {offset}')+'''\
  }),
''')

import os
if os.path.exists(f'{L}/lit-staircase.messages.ts'):
    W(f'{L}/lit-staircase.messages.es.ts',"The staircases' words",[
     'A turn is a `cambio`, from merc-lines.messages.es.ts.'],
     'LitStaircaseMessages','lit-staircase','i18n:ear-lit-staircase','''\
  oneRun: 'La escalera: {answers}, {turns}, {misses}',
  answers: @@{n} respuesta|{n} de respuestas|{n} respuestas@@,
  misses: @@{n} fallo|{n} de fallos|{n} fallos@@,

  threeTracks: 'Las tres pistas: {readings}',
''')
