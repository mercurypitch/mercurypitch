// ============================================================
// The Ear Quiz's words, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A round is a `dio`, since a `krug` is a run of the Ear Lab, and in a match
// each is worth a `bod`. A piano step is `poluton`, said once as `od jedne
// tipke klavira do sljedeće`.
//
// The five ears are a tuner's (`štimer` is the thing that shows a note as much
// as whoever tunes a piano), a metronome's, a nightingale's, an orchestra's and
// a cat's (`mačji sluh`: nobody says `sluh mačke`). A drummer or a conductor
// would be a man. A blackbird would be the bird for tunes, but `sluh kosa` is
// also the hearing of somebody's hair.
//
// Whoever sent the link is `druga strana`, a man or a woman alike.
// `Besplatno, bez računa` would be a sale with no receipt, so it is `bez
// prijave`. A value comes in the nominative, so no preposition stands before
// it: `najmanje {low}, a najviše {high}`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarQuizMessages } from './ear-quiz.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-quiz.hr',
  {
    brand: 'MercuryPitch',
    name: 'Kviz za sluh',

    // ── The start ──
    title: 'Kakav sluh imaš?',
    lede: '26\u00a0kratkih zvukova, uz svaki jedno pitanje. Saznaj imaš li sluh štimera, metronoma ili\u00a0slavuja.',
    start: 'Kreni s\u00a0kvizom',
    practical:
      'Uključi zvuk, najbolje uz\u00a0slušalice. Oko\u00a03\u00a0minute, besplatno i\u00a0bez\u00a0prijave.',
    soundless:
      'Ovaj preglednik ne može pustiti zvukove kviza. Pokušaj u\u00a0nekom\u00a0drugom.',
    getsHarder: 'Pitanja su sve teža dok ne promašiš. Dogodi se svima.',
    apart: select({ whole: 'Jedan poluton', half: 'Pola polutona' }),
    apartBy: plural({
      one: '1/{n} polutona',
      few: '1/{n} polutona',
      other: '1/{n} polutona',
    }),
    roundsTitle: 'Tri dijela',
    roundName: select({
      tones: 'Dva tona',
      clicks: 'Šest klikova',
      tune: 'Melodija, dvaput',
    }),
    roundAsks: select({
      tones: 'Koji je viši?',
      clicks: 'Koji je izvan ritma?',
      tune: 'Koji se ton promijenio?',
    }),

    // ── The start, from somebody's link ──
    challengeTitle: 'Je li tvoj sluh bolji?',
    challengeLede:
      'Ovako čuje osoba koja ti je poslala poveznicu. Riješi isti kviz: svaki od tri dijela nosi jedan bod, a\u00a0pobjeđuje tko ih skupi\u00a0više.',
    challengeStart: 'Prihvati izazov',

    // ── A round ──
    roundOf: 'Dio {n} od 3',
    questionOf: 'Pitanje {n} od {all}',
    leave: 'Izađi iz kviza',
    ready: select({
      tones: 'Dva tona. Dodirni viši.',
      clicks:
        'Šest klikova. Jedan od zadnja četiri dolazi prerano ili prekasno.',
      tune: 'Melodija pa ista melodija s jednim promijenjenim tonom.',
    }),
    tuneFirst: 'Evo melodije.',
    tuneSecond: 'Evo je opet, s jednim promijenjenim tonom.',
    ask: select({
      tones: 'Koji je ton viši?',
      clicks: 'Koji je od zadnja četiri klika izvan ritma?',
      tune: 'Koji se ton promijenio?',
    }),
    first: 'Prvi',
    second: 'Drugi',
    clickPad: '{n}.\u00a0klik',
    notePad: '{n}.\u00a0ton',
    yourPick: 'Tvoj odabir',
    theAnswer: 'Rješenje',
    hearAgain: 'Poslušaj opet',
    held: 'Zvuk se ne čuje. Dodirni „Poslušaj opet”.',

    rightTone: select({ first: 'Točno, prvi.', second: 'Točno, drugi.' }),
    wrongTone: select({ first: 'Bio je to prvi.', second: 'Bio je to drugi.' }),
    rightClick: 'Točno, {n}.\u00a0klik.',
    wrongClick: 'Bio je to {n}.\u00a0klik.',
    rightNote: 'Točno, {n}.\u00a0ton.',
    wrongNote: 'Bio je to {n}.\u00a0ton.',
    higherBy: select({
      exact: 'Viši za poluton: od jedne tipke klavira do sljedeće.',
      one: 'Viši za oko jedan poluton.',
      two: 'Viši za oko dva polutona.',
      half: 'Viši za oko pola polutona.',
    }),
    higherByPart: plural({
      one: 'Viši za oko 1/{n} polutona.',
      few: 'Viši za oko 1/{n} polutona.',
      other: 'Viši za oko 1/{n} polutona.',
    }),
    clickCame: select({
      early: 'Došao je {ms}\u00a0ms prerano.',
      late: 'Došao je {ms}\u00a0ms prekasno.',
    }),
    noteWent: select({ up: 'Sad je viši.', down: 'Sad je niži.' }),
    streak: '{n}\u00a0zaredom',
    firstMiss: 'Prvi promašaj se dogodi svima.',

    // ── A reading ──
    readingName: select({
      tones: 'Visina tona',
      clicks: 'Ritam',
      tune: 'Melodije',
    }),
    cents: plural({
      one: '{n}\u00a0cent',
      few: '{n}\u00a0centa',
      other: '{n}\u00a0centi',
    }),
    ms: '{n}\u00a0ms',
    notes: plural({
      one: '{n}\u00a0ton',
      few: '{n}\u00a0tona',
      other: '{n}\u00a0tonova',
    }),
    noTune: 'Manje od 3\u00a0tona',
    noTuneOf: 'manje od 3\u00a0tona',
    about: 'Otprilike {value}',
    orMore: '{value} ili više',
    band: select({
      tones:
        'Vjerojatno najmanje {low}, a\u00a0najviše {high}. Poluton, od jedne tipke klavira do sljedeće, ima 100\u00a0centi.',
      clicks:
        'Vjerojatno najmanje {low}, a\u00a0najviše {high}. Jedna filmska sličica traje 42\u00a0ms.',
    }),
    bandOrMore: select({
      tones:
        'Vjerojatno {low} ili više. Poluton, od jedne tipke klavira do sljedeće, ima 100\u00a0centi.',
      clicks:
        'Vjerojatno {low} ili više. Jedna filmska sličica traje 42\u00a0ms.',
    }),
    easy: select({ tones: 'Velika razlika', clicks: 'Veliko odstupanje' }),
    hard: select({ tones: 'Sitna razlika', clicks: 'Sitno odstupanje' }),
    pitchYou: plural({
      one: 'Čuješ razliku već od 1/{n}\u00a0polutona',
      few: 'Čuješ razliku već od 1/{n}\u00a0polutona',
      other: 'Čuješ razliku već od 1/{n}\u00a0polutona',
    }),
    pitchThey: plural({
      one: 'Čuje razliku već od 1/{n}\u00a0polutona',
      few: 'Čuje razliku već od 1/{n}\u00a0polutona',
      other: 'Čuje razliku već od 1/{n}\u00a0polutona',
    }),
    pitchWideYou: select({
      half: 'Čuješ razliku već od pola\u00a0polutona',
      whole: 'Čuješ razliku od oko jednog polutona',
      wider: 'Čuješ razliku veću od polutona',
    }),
    pitchWideThey: select({
      half: 'Čuje razliku već od pola\u00a0polutona',
      whole: 'Čuje razliku od oko jednog polutona',
      wider: 'Čuje razliku veću od polutona',
    }),
    timingYou: plural({
      one: 'Čuješ kad je klik {n}\u00a0tisućinku sekunde izvan ritma',
      few: 'Čuješ kad je klik {n}\u00a0tisućinke sekunde izvan ritma',
      other: 'Čuješ kad je klik {n}\u00a0tisućinki sekunde izvan ritma',
    }),
    timingThey: plural({
      one: 'Čuje kad je klik {n}\u00a0tisućinku sekunde izvan ritma',
      few: 'Čuje kad je klik {n}\u00a0tisućinke sekunde izvan ritma',
      other: 'Čuje kad je klik {n}\u00a0tisućinki sekunde izvan ritma',
    }),
    timingFarYou: 'Čuješ kad je klik daleko izvan ritma',
    timingFarThey: 'Čuje kad je klik daleko izvan ritma',
    tuneYou: 'Pamtiš melodiju dugu kao {song}',
    tuneThey: 'Može zapamtiti melodiju dugu kao {song}',
    noTuneYou: 'Melodija od tri\u00a0tona zasad ti izmiče',
    noTuneThey: 'Melodija od tri\u00a0tona zasad izmiče',
    song: select({
      '3': '„Bim, bam, bom”',
      '4': '„Bratec Martin”',
      '5': '„A mi djeca čuč”',
      '6': '„Ringe, ringe, raja”',
      '7': '„Mi smo djeca vesela”',
      '8': '„Ide maca oko tebe”',
      '9': '„Radujte se, narodi”',
    }),
    you: 'Ti: {value}',
    them: 'Druga strana: {value}',
    roundWon: select({
      you: 'Bod za tebe',
      them: 'Bod za drugu stranu',
      even: 'Neriješeno',
    }),

    // ── Between rounds ──
    nextUp: select({
      clicks:
        'Sad slijedi šest klikova. Jedan od zadnja četiri dolazi prerano ili prekasno.',
      tune: 'Zadnji dio. Melodiju čuješ dvaput, a drugi put je jedan ton promijenjen.',
    }),
    startRound: 'Kreni na {n}.\u00a0dio',

    // ── The result ──
    earName: select({
      tuner: 'Imaš sluh\nštimera',
      drummer: 'Imaš sluh\nmetronoma',
      mockingbird: 'Imaš sluh\nslavuja',
      bandleader: 'Imaš sluh\norkestra',
      cat: 'Imaš\nmačji sluh',
    }),
    cardName: select({
      tuner: 'Sluh štimera',
      drummer: 'Sluh metronoma',
      mockingbird: 'Sluh slavuja',
      bandleader: 'Sluh orkestra',
      cat: 'Mačji sluh',
    }),
    earWhy: select({
      tuner:
        'Najbolje ti ide visina tona. Čuješ i\u00a0kad se raštima samo jedna\u00a0žica.',
      drummer: 'Najbolje ti ide ritam. Odmah čuješ kad bend počne\u00a0žuriti.',
      mockingbird:
        'Najbolje ti idu melodije. Nakon jednog slušanja već znaš\u00a0refren.',
      bandleader:
        'Visina tona, ritam i\u00a0melodije idu ti podjednako dobro. Čuješ sve instrumente u\u00a0isto\u00a0vrijeme.',
      cat: 'Sva tri dijela brzo su postala teška. I\u00a0mačke sve čuju, ali se prave da ne\u00a0čuju.',
    }),
    match: select({
      win: '{you}\u00a0:\u00a0{them} za tebe.',
      lose: '{them}\u00a0:\u00a0{you} za\u00a0drugu\u00a0stranu.',
      draw: '{you}\u00a0:\u00a0{them}, neriješeno.',
    }),
    rematch: 'Bilo je tijesno. Uzvrat bi mogao završiti drukčije.',
    cardAlt: 'Tvoja kartica s tvoja tri očitanja.',
    share: 'Podijeli',
    copyLink: 'Kopiraj',
    linkDoes: 'Tko otvori tvoju poveznicu, mjeri se s\u00a0tvojim\u00a0sluhom.',
    linkCopied: 'Poveznica je kopirana. Pošalji je nekome tko ima\u00a0sluha.',
    linkFailed: 'Ovaj preglednik nije dopustio kopiranje poveznice. Evo je:',
    playAgain: 'Još jednom',
    shareTitle: 'Moj sluh',
    shareTones: plural({
      one: 'Čujem razliku između dva tona i kad je samo 1/{n} polutona. Je li tvoj sluh bolji? {link}',
      few: 'Čujem razliku između dva tona i kad je samo 1/{n} polutona. Je li tvoj sluh bolji? {link}',
      other:
        'Čujem razliku između dva tona i kad je samo 1/{n} polutona. Je li tvoj sluh bolji? {link}',
    }),
    shareClicks: plural({
      one: 'Čujem kad je klik {n}\u00a0tisućinku sekunde izvan ritma. Je li tvoj sluh bolji? {link}',
      few: 'Čujem kad je klik {n}\u00a0tisućinke sekunde izvan ritma. Je li tvoj sluh bolji? {link}',
      other:
        'Čujem kad je klik {n}\u00a0tisućinki sekunde izvan ritma. Je li tvoj sluh bolji? {link}',
    }),
    shareTune: plural({
      one: 'Čujem jedan promijenjen ton u melodiji od {n}\u00a0tona. Je li tvoj sluh bolji? {link}',
      few: 'Čujem jedan promijenjen ton u melodiji od {n}\u00a0tona. Je li tvoj sluh bolji? {link}',
      other:
        'Čujem jedan promijenjen ton u melodiji od {n}\u00a0tonova. Je li tvoj sluh bolji? {link}',
    }),
    shareCat:
      'Imam mačji sluh: sve čuje, ali se pravi da ne čuje. Je li tvoj bolji? {link}',

    // ── The way into the app ──
    labTitle: select({
      tones: 'Najteži dio: visina\u00a0tona',
      clicks: 'Najteži dio: ritam',
      tune: 'Najteži dio: melodije',
    }),
    labStart: select({
      tones: 'Kreni od visine\u00a0tona',
      clicks: 'Kreni od ritma',
      tune: 'Kreni od melodija',
    }),
    labBody: select({
      tones:
        'Ear Lab postavlja isto pitanje u krugovima od oko jedne minute i čuva svako očitanje. Besplatno i\u00a0bez\u00a0prijave.',
      clicks:
        'Ear Lab pušta istih šest klikova u krugovima od oko jedne minute i čuva svako očitanje. Besplatno i\u00a0bez\u00a0prijave.',
      tune: 'Ear Lab pušta melodije koje ponavljaš dodirom, u krugovima od oko jedne minute, i čuva svako očitanje. Besplatno i\u00a0bez\u00a0prijave.',
    }),
    openDrill: select({
      tones: 'Vježbaj dva\u00a0tona',
      clicks: 'Vježbaj šest\u00a0klikova',
      tune: 'Vježbaj melodije',
    }),
    openLab: 'Pogledaj cijeli Ear\u00a0Lab',

    // ── The card ──
    cardBrand: 'MercuryPitch Kviz za sluh',
    cardWhy: select({
      tuner: 'Čuje i kad se raštima samo jedna žica.',
      drummer: 'Odmah čuje kad bend počne žuriti.',
      mockingbird: 'Nakon jednog slušanja već zna refren.',
      bandleader: 'Čuje sve instrumente u isto vrijeme.',
      cat: 'Sve čuje, ali se pravi da ne čuje.',
    }),
    cardWon: 'Pobjeda u izazovu, {you}\u00a0:\u00a0{them}',
    cardAsk: 'A kakav je tvoj?',
  } satisfies Translation<EarQuizMessages>,
  { sameAsEnglish: ['brand'] },
)
