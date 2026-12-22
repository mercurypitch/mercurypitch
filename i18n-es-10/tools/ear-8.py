"""ear-8.py <worktree>: the Spanish of the Ear Lab's Color station: the mixing desk, Stack, Cadence and Bassline
(nine catalogs). Written on the builder's modules before its hand-back: check every key against the final English."""
import sys
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
L = sys.argv[1] + '/src/lib/ear/'
E = sys.argv[1] + '/src/features/ear-lab/'
G = E + 'merc/lit/'

W(L + 'desk.messages.es.ts',
  "The mixing desk's bands, faults and drills",
  ['',
   'The faults are the words a mixing engineer uses: `barro` for mud, `caja` for',
   'a boxy sound, `bombeo` for a compressor heard at work. In a sentence each',
   'stands without an article: `«Barro» te ha sonado a caja`.'],
  'EarDeskMessages', 'desk', 'i18n:ear-desk', '''\
  // ── The six bands ──
  bandWord: select({
    b125: 'graves',
    b250: 'medios bajos',
    b500: 'medios',
    b1k: 'medios altos',
    b2k: 'presencia',
    b4k: 'aire',
  }),

  // ── The six faults ──
  fault: select({
    mud: 'Barro',
    box: 'Caja',
    harsh: 'Aspereza',
    sibilance: 'Sibilancia',
    pumping: 'Bombeo',
    narrow: 'Estrechez',
  }),
  faultInLine: select({
    mud: 'barro',
    box: 'caja',
    harsh: 'aspereza',
    sibilance: 'sibilancia',
    pumping: 'bombeo',
    narrow: 'estrechez',
  }),
  faultTold: select({
    mud: 'Barro: una acumulación en torno a 250\\u00a0Hz',
    box: 'Caja: un realce en torno a 500\\u00a0Hz',
    harsh: 'Aspereza: un pico en torno a 3\\u00a0kHz',
    sibilance: 'Sibilancia: un exceso de aire desde 8\\u00a0kHz',
    pumping: 'Bombeo: un compresor que respira con el pulso',
    narrow: 'Estrechez: el estéreo plegado al centro',
  }),
  faultToldInLine: select({
    mud: 'barro: una acumulación en torno a 250\\u00a0Hz',
    box: 'caja: un realce en torno a 500\\u00a0Hz',
    harsh: 'aspereza: un pico en torno a 3\\u00a0kHz',
    sibilance: 'sibilancia: un exceso de aire desde 8\\u00a0kHz',
    pumping: 'bombeo: un compresor que respira con el pulso',
    narrow: 'estrechez: el estéreo plegado al centro',
  }),

  // ── The drills ──
  weight: 'Peso',
  critique: 'Crítica',

  // ── Weight's reading, its unit in full ──
  unitShelf: 'dB de realce',
''')

W(E + 'desk-view.messages.es.ts',
  "The Desk's page",
  ['',
   'The desk is `la mesa`, a render of its mix `una versión`, and each drill',
   '`una prueba`, as on the bench. What the desk reads is its own: `lleva sus',
   'propias lecturas`.'],
  'DeskViewMessages', 'desk-view', 'i18n:ear-desk-view', '''\
  // ── Under the title ──
  underTitle: 'la mesa de mezclas',

  // ── What Merc says of the source ──
  rendering: 'Preparando la mezcla…',
  renderingAt: 'Preparando la mezcla: {step} · {pct}\\u00a0%',
  mixing: 'mezclando las pistas',
  ready: 'Con {source}: tres pruebas, cada una con su lectura.',
  houseLoop: 'el bucle de la casa',
  failed: 'La mesa no ha podido preparar la mezcla.',

  // ── The three drills' tiles ──
  colorTile: 'qué banda está realzada · {reading}',
  weightTile: 'qué versión pesa más · {reading}',
  critiqueTile: 'qué defecto tiene · {rating}',
  unmeasured: 'sin medir',

  // ── Under the tiles, on a wide screen ──
  note: 'Cada pregunta es un fragmento de la mezcla con el cambio que se pone a prueba, hecho al momento en el navegador, sin nada grabado de antemano. La mesa lleva sus propias lecturas.',
''')

W(E + 'desk-drills.messages.es.ts',
  "The desk's three drills: Color, Weight and Critique",
  ['',
   'A boost and a shelf are both `realce`: a band made louder, or everything',
   'under 120 Hz. It grows smaller and larger as the other staircases do: `se',
   'reduce`, `aumenta`. A render is `versión`, so the pads say `La primera` and',
   '`La segunda`. The Column is the mark of the glass, `la marca del cristal`.'],
  'DeskDrillsMessages', 'desk-drills', 'i18n:ear-desk-drills', '''\
  // ── On each drill's "?" sheet ──
  measures: '{faculty} · la mesa',

  // ── Color: which band was boosted? ──
  colorDescription:
    'Suena un fragmento de la mezcla con una banda realzada, de una octava de ancho (son seis, de 125\\u00a0Hz a 4\\u00a0kHz). Di cuál es. El realce se reduce mientras aciertas y aumenta tras un fallo; la lectura es el menor realce que aún sitúas. Es solo práctica: la mesa lleva sus propias lecturas y nunca mueve la marca del cristal.',
  colorPrompt: 'Hay una banda realzada. ¿Cuál?',
  colorQuestion: '¿Qué banda estaba realzada?',
  colorPadsName: '¿Qué banda?',
  colorCaption: 'Realce',
  colorRight: 'Sí. La banda de {band}, {level} más. El realce se reduce.',
  colorWrong: 'Era la de {band}, {level} más. El realce aumenta.',
  colorTold: '{band} ({word})',
  colorLift: '+{level} · {word}',

  // ── Weight: which render was heavier? ──
  weightDescription:
    'El mismo fragmento de la mezcla, dos veces; en una hay un realce de todo lo que suena por debajo de 120\\u00a0Hz, y las dos suenan igual de fuerte. Di cuál pesa más. El realce se reduce mientras aciertas y aumenta tras un fallo; la lectura es el menor realce que aún oyes. Es solo práctica: la mesa lleva sus propias lecturas y nunca mueve la marca del cristal.',
  weightPrompt: 'Dos versiones. ¿Cuál pesa más?',
  weightQuestion: '¿Cuál tenía más peso en los graves?',
  weightPadsName: '¿Cuál pesaba más?',
  weightPad: select({ first: 'La primera', second: 'La segunda' }),
  // 60 px from one to the other: without the article the two stay apart.
  weightStrip: select({ first: 'Primera', second: 'Segunda' }),
  weightCaption: 'Realce',
  weightRight: select({
    first:
      'Sí. La primera pesaba más: {level} por debajo de 120\\u00a0Hz. El realce se reduce.',
    second:
      'Sí. La segunda pesaba más: {level} por debajo de 120\\u00a0Hz. El realce se reduce.',
  }),
  weightWrong: select({
    first:
      'Era la primera: {level} más por debajo de 120\\u00a0Hz. El realce aumenta.',
    second:
      'Era la segunda: {level} más por debajo de 120\\u00a0Hz. El realce aumenta.',
  }),
  weightTold: select({
    first: 'La primera (con realce)',
    second: 'La segunda (con realce)',
  }),

  // ── Critique: what is wrong with the mix? ──
  critiqueDescription:
    'Un fragmento de la mezcla con un defecto: barro en torno a 250\\u00a0Hz, sonido a caja en torno a 500, aspereza en 3\\u00a0kHz, sibilancia desde 8\\u00a0kHz, un compresor que bombea o el estéreo estrechado. Di cuál es. Tras un fallo, vuelve a sonar. Lleva un índice aparte, el de la mesa, y nunca mueve la marca del cristal.',
  critiquePrompt: 'A esta mezcla le pasa algo. ¿Qué?',
  critiqueQuestion: '¿Qué le pasa a la mezcla?',
''')

W(E + 'stack-drill.messages.es.ts',
  "Stack, the chords' drill",
  ['',
   "A chord's quality is `el tipo de acorde`, as Merc's plate says it. In a",
   'sentence the suspended fourth and the dominant seventh have their article:',
   '`Era una 7.ª de dominante`.'],
  'StackDrillMessages', 'stack-drill', 'i18n:ear-stack-drill', '''\
  // ── On its "?" sheet ──
  measures: '{faculty} · tipo de acorde',
  description:
    'Un acorde, sobre una fundamental que cambia cada vez. Di de qué tipo es. El oído para el color empieza aquí: primero, mayor y menor; después, los tipos que por casualidad llevan años y, a propósito, semanas.',

  // ── Before a run ──
  prompt: 'Un acorde. Di de qué tipo es.',
  inList: select({
    'stack:maj': 'mayor',
    'stack:min': 'menor',
    'stack:dim': 'disminuido',
    'stack:aug': 'aumentado',
    'stack:sus4': '4.ª suspendida',
    'stack:dom7': '7.ª de dominante',
  }),

  // ── The answer is due ──
  question: '¿De qué tipo era el acorde?',

  // ── A quality in a sentence ──
  inLine: select({
    'stack:maj': 'mayor',
    'stack:min': 'menor',
    'stack:dim': 'disminuido',
    'stack:aug': 'aumentado',
    'stack:sus4': 'una 4.ª suspendida',
    'stack:dom7': 'una 7.ª de dominante',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'stack:maj': 'el acorde mayor',
    'stack:min': 'el acorde menor',
    'stack:dim': 'el acorde disminuido',
    'stack:aug': 'el acorde aumentado',
    'stack:sus4': 'el acorde de cuarta suspendida',
    'stack:dom7': 'el acorde de séptima de dominante',
  }),
  comparePick: select({
    'stack:maj': 'un acorde mayor',
    'stack:min': 'un acorde menor',
    'stack:dim': 'un acorde disminuido',
    'stack:aug': 'un acorde aumentado',
    'stack:sus4': 'un acorde de cuarta suspendida',
    'stack:dom7': 'un acorde de séptima de dominante',
  }),
''')

W(E + 'cadence-drill.messages.es.ts',
  "Cadence, the progressions' drill", [],
  'CadenceDrillMessages', 'cadence-drill', 'i18n:ear-cadence-drill', '''\
  // ── On its "?" sheet ──
  measures: '{faculty} · progresión',
  description:
    'Una progresión rasgueada, cada vez en otra tonalidad: tres o cuatro acordes, de las ocho progresiones de la sala de guitarra. Di cuál es, en números romanos, en uno de los cuatro botones; los otros tres cambian en cada pregunta, así que nunca la delatan. Tras un fallo, vuelve a sonar más despacio. Se trata de oír la progresión, no los acordes: I-V-vi-IV es una forma antes que cuatro nombres.',

  // ── Before a run ──
  prompt: 'Una progresión a la guitarra. ¿Cuál era?',

  // ── The answer is due ──
  question: '¿Qué progresión era?',
''')

W(E + 'bassline-drill.messages.es.ts',
  "Bassline, the drill of the roots under a song", [],
  'BasslineDrillMessages', 'bassline-drill', 'i18n:ear-bassline-drill', '''\
  // ── On its "?" sheet ──
  measures: '{faculty} · cambio de fundamental',
  description:
    'El acorde de tónica suena en la guitarra y, debajo, el bajo pasa por cuatro fundamentales. Repítelas en la escalera, en orden y en números romanos: I siempre primero y, después, adonde haya ido la línea. Con la tecla Retroceso borras la última; la línea se valora entera. Tras un fallo, vuelve a sonar más despacio. Así oye quien toca el bajo: no los acordes, sino el suelo que pisan.',

  // ── Before a run ──
  prompt: 'La tónica se mantiene y el bajo toca cuatro fundamentales. Repítelas en orden.',

  // ── The answer is due ──
  question: 'Repite las fundamentales en la escalera, en orden.',
  ladder: @@Repite {n} fundamental|Repite {n} de fundamentales|Repite {n} fundamentales@@,
''')

W(G + 'lit-desk.messages.es.ts',
  "The desk's strips of glass, to a screen reader",
  ['', 'A strip of a desk is `un canal`.'],
  'LitDeskMessages', 'lit-desk', 'i18n:ear-lit-desk', '''\
  equalizer: 'EQ',

  // ── The instrument's name, to a screen reader ──
  atRest: @@{n} canal de la mesa, en reposo|{n} de canales de la mesa, en reposo|{n} canales de la mesa, en reposo@@,
  playing: @@{n} canal de la mesa: suena la mezcla|{n} de canales de la mesa: suena la mezcla|{n} canales de la mesa: suena la mezcla@@,
  renderPlaying: select({
    first: '2 canales de la mesa: suena la primera versión',
    second: '2 canales de la mesa: suena la segunda versión',
  }),
  told: @@{n} canal de la mesa: {answer}|{n} de canales de la mesa: {answer}|{n} canales de la mesa: {answer}@@,
  toldWithLift: @@{n} canal de la mesa: {answer}, {lift}|{n} de canales de la mesa: {answer}, {lift}|{n} canales de la mesa: {answer}, {lift}@@,
''', same=('equalizer',))

W(G + 'lit-discs.messages.es.ts',
  "Stack's discs of light",
  ['', 'The lowest disc has room for nine letters: the root is `fund.`, for', '`fundamental`, beside figures such as `♭3` and `5`.'],
  'LitDiscsMessages', 'lit-discs', 'i18n:ear-lit-discs', '''\
  root: 'fund.',
  semitones: 'semitonos',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Una pila de discos, en reposo',
  sounding: 'Una pila de discos: suena el acorde',
  told: @@Una pila de {n} disco: {chord}|Una pila de {n} de discos: {chord}|Una pila de {n} discos: {chord}@@,
''')

W(G + 'lit-orbs.messages.es.ts',
  "The orbs of a progression, to a screen reader",
  ['', 'An orb is `luz`, as every lamp the app lights.'],
  'LitOrbsMessages', 'lit-orbs', 'i18n:ear-lit-orbs', '''\
  // ── The instrument's name, to a screen reader ──
  atRest: @@{n} luz, en reposo|{n} de luces, una por acorde, en reposo|{n} luces, una por acorde, en reposo@@,
  sounding: @@{n} luz: suena el acorde {chord}|{n} de luces, una por acorde: suena el acorde {chord}|{n} luces, una por acorde: suena el acorde {chord}@@,
  told: @@{n} luz, a la altura de su fundamental: {progression}|{n} de luces, cada una a la altura de su fundamental: {progression}|{n} luces, cada una a la altura de su fundamental: {progression}@@,
''')
