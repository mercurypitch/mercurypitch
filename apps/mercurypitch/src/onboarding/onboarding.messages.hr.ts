// ============================================================
// The native onboarding, in Croatian (hr-HR): Merc's first note
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Merc is a man in Croatian: `Nisam čuo`, `Nisam uspio`. The singer never
// has a gender: `Tvoj glas: bas`, and not `Ti si bas`. A sung note is a
// `ton`, and what the singer hits is `čist`, `prenizak` or `previsok`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OnboardingMessages } from './onboarding.messages'

export const MESSAGES = registerCatalog('i18n:onboarding.hr', {
  title: 'Tvoj prvi ton',
  skip: 'Preskoči',
  stepOf: 'Korak {step}\u00a0od\u00a0{steps}',

  // ── The first note ──
  hello: 'Bok, ja sam Merc.',
  startHere: 'Kreni odavde: soba Pjevanje.',
  ask: 'Otpjevaj mi jedan ton, bilo koji.',
  example: 'Primjer',
  hearExample: 'Poslušaj primjer',
  sing: 'Otpjevaj ton',
  listens: 'Dok pjevaš, Merc te sluša i na zaslonu crta visinu tvog tona.',
  opening: 'Uključivanje mikrofona',
  listening: 'Mikrofon uključen. Dodirni za kraj',
  micListening: 'Mikrofon uključen',
  stopsItself: 'Sam se isključuje. Ne moraš ništa dodirnuti.',
  hold: 'Drži ga tako.',
  holdLonger: 'Drži ga još malo.',
  comeCloser: 'Ne čujem jasan ton. Dođi malo bliže.',
  anyNote: 'Može bilo koji ton. Samo reci „aaa” i drži ga.',
  missed: 'Nisam čuo nijedan ton. Dodirni mikrofon i pokušaj ponovo.',
  gotIt: 'To je to',
  findRange: 'Pronađi moj raspon',
  // `Ponovo izmjeri raspon` is 161.0 px of Inter 600 at 15 px, and beside
  // Share a 320 px phone leaves it 153: this is 139.5.
  findRangeAgain: 'Izmjeri raspon opet',
  skipped: 'Nema problema. Otpjevajmo onda jednu frazu.',
  skippedToKeep: 'Tu je kad god poželiš.',
  withoutMic: 'Nastavi bez mikrofona',
  micOff: 'Ne čujem te. Mikrofon je isključen u postavkama.',
  micStillOff: 'I dalje je isključen. Uključi „Mikrofon” u postavkama.',
  micFailed: 'Mikrofon se nije uključio. Možda ga koristi druga aplikacija.',
  micStillFailed:
    'Još nije uključen. Zatvori drugu aplikaciju pa pokušaj ponovo.',
  voicePromise: select({
    phone: 'Tvoj glas ostaje na ovom telefonu.',
    iPad: 'Tvoj glas ostaje na ovom iPadu.',
    tablet: 'Tvoj glas ostaje na ovom tabletu.',
  }),
  heard: select({ a: 'To je {note}.', an: 'To je {note}.' }),
  noteMeaning: 'Tvoj ton se zove {note}. Viši tonovi imaju veće brojeve.',

  // ── The range ──
  rangeTitle: 'Tvoj raspon',
  rangeOffer: 'Pronađi svoj raspon i\u00a0otkrij otisak glasa',
  slideDown:
    'Kreni blizu glasa kojim govoriš. Klizi prema dolje dok glas ide sam od sebe.',
  slideUp: 'Sad klizi prema gore dok glas ide sam od sebe.',
  slideUpDeep:
    'Sad klizi prema gore i stani prije nego što se glas stanji ili pukne.',
  slideDownNudge: 'Otpjevaj „uuu” na tonu koji ti leži pa klizi prema dolje.',
  slideUpNudge: 'Otpjevaj „uuu” na istom tonu pa klizi prema gore.',
  listenFirst: 'Prvo poslušaj pa probaj ti.',
  mercsTurnSing: 'Sad pjeva Merc. Dodirni i pjevaj odmah',
  unheard: 'To nisam uspio pratiti. Dodirni mikrofon i klizi na „uuu”.',
  narrow:
    'Glas je ostao blizu jednog tona. Dodirni mikrofon i klizi još dalje.',
  seeVoice: 'Prikaži moj glas',
  rangeLine: 'Od {low} do {high}. To je danas tvoj raspon.',
  rangeMeaning: 'Od tvog najnižeg do najvišeg tona: {span}.',

  spanUnder: 'manje od oktave',
  spanWhole: select({
    '1': 'oko jedne oktave',
    '2': 'oko dvije oktave',
    '3': 'oko tri oktave',
    '4': 'oko četiri oktave',
    '5': 'oko pet oktava',
    '6': 'oko šest oktava',
    '7': 'oko sedam oktava',
    '8': 'oko osam oktava',
    '9': 'oko devet oktava',
    '10': 'oko deset oktava',
  }),
  spanWholeMany: plural({
    one: 'oko {n}\u00a0oktave',
    few: 'oko {n}\u00a0oktave',
    other: 'oko {n}\u00a0oktava',
  }),
  spanAndHalf: select({
    '1': 'oko oktave i\u00a0pol',
    '2': 'oko dvije i\u00a0pol oktave',
    '3': 'oko tri i\u00a0pol oktave',
    '4': 'oko četiri i\u00a0pol oktave',
    '5': 'oko pet i\u00a0pol oktava',
    '6': 'oko šest i\u00a0pol oktava',
    '7': 'oko sedam i\u00a0pol oktava',
    '8': 'oko osam i\u00a0pol oktava',
    '9': 'oko devet i\u00a0pol oktava',
    '10': 'oko deset i\u00a0pol oktava',
  }),
  spanAndHalfMany: plural({
    one: 'oko {n}\u00a0i\u00a0pol oktave',
    few: 'oko {n}\u00a0i\u00a0pol oktave',
    other: 'oko {n}\u00a0i\u00a0pol oktava',
  }),

  // ── The reveal ──
  revealTitle: 'Tvoj glas',
  voiceType: select({
    Bass: 'Tvoj glas: bas',
    'Bass-baritone': 'Tvoj glas: bas-\u2060bariton',
    Baritone: 'Tvoj glas: bariton',
    Tenor: 'Tvoj glas: tenor',
    Alto: 'Tvoj glas: alt',
    'Mezzo-soprano': 'Tvoj glas: mezzosopran',
    Soprano: 'Tvoj glas: sopran',
  }),
  rangeSubline: '{low}\u00a0do\u00a0{high} · {span}',
  twinLabel: 'Tvoj glas blizanac',
  twinMeaning: 'Poznati glas s\u00a0rasponom poput\u00a0tvog.',
  voiceprint: 'To je tvoj otisak glasa. Mijenja se s\u00a0vježbanjem.',
  keepVoiceprint: 'Spremi moj otisak glasa',
  singWithMerc: 'Otpjevaj frazu koju pjeva Merc',
  continue: 'Nastavi',
  share: 'Podijeli',
  shareTitle: 'Moj otisak glasa',
  // The twin's name after a colon: it never takes an ending.
  shareTwin: 'Moj glas blizanac: {twin}.',
  shareRange: 'Moj raspon: od {low} do {high}.',
  linkCopied: 'Poveznica je kopirana.',
  shareFailed: 'Izbornik za dijeljenje se nije otvorio.',

  // ── The sung line ──
  lineTitle: 'Otpjevaj jednu frazu',
  lineAsk: 'Prvo poslušaj pa otpjevaj za\u00a0mnom.',
  lineAskAgain: 'Evo još jednom. Poslušaj pa otpjevaj za\u00a0mnom.',
  lineGo: 'Tek počinješ? Poslušaj je nekoliko puta ili kreni s\u00a0tri tona.',
  threeGo: 'Tri tona, svaki sljedeći malo niži. Slušaj ih koliko god želiš.',
  lineHow: 'Prvo pjeva Merc, onda si ti na redu.',
  singLine: 'Otpjevaj frazu',
  singBack: 'Sad otpjevaj ti',
  hearAgain: 'Poslušaj opet',
  threeNotes: 'Tri tona',
  wholeLine: 'Cijela fraza',
  mercsTurn: 'Sad pjeva Merc',
  humAlong: 'Ako želiš, pjevuši uz njega. Ovaj dio se ne boduje.',
  turnNext: 'Odmah nakon toga si ti na redu.',
  getReady: 'Pripremi se',
  getReadyStop: 'Pripremi se. Dodirni za kraj',
  lineUnheard: 'To nisam čuo. Dodirni mikrofon i\u00a0otpjevaj za\u00a0mnom.',
  again: 'Još jednom',
  tryThree: 'Probaj tri tona',
  // The noun in front: one sentence serves every count.
  lineScore: plural({
    one: 'Čisti tonovi:\u00a0{hit}\u00a0od\u00a0{n}',
    few: 'Čisti tonovi:\u00a0{hit}\u00a0od\u00a0{n}',
    other: 'Čisti tonovi:\u00a0{hit}\u00a0od\u00a0{n}',
  }),

  allClean: select({
    '0': 'Nijedan ton.',
    '1': 'Jedan ton, i\u00a0čist je.',
    '2': 'Oba tona su\u00a0čista.',
    '3': 'Sva tri tona su\u00a0čista.',
    '4': 'Sva četiri tona su\u00a0čista.',
    '5': 'Svih pet tonova je\u00a0čisto.',
    '6': 'Svih šest tonova je\u00a0čisto.',
    '7': 'Svih sedam tonova je\u00a0čisto.',
    '8': 'Svih osam tonova je\u00a0čisto.',
    '9': 'Svih devet tonova je\u00a0čisto.',
    '10': 'Svih deset tonova je\u00a0čisto.',
  }),
  allCleanMany: plural({
    one: 'Svaki od {n}\u00a0tona je\u00a0čist.',
    few: 'Sva {n}\u00a0tona su\u00a0čista.',
    other: 'Svih {n}\u00a0tonova je\u00a0čisto.',
  }),
  // `Podigni ih` and `spusti ih` say which way, which `ispod` and `iznad`
  // alone would not. The verdicts agree with `ton`.
  nearlyHairFlat: 'Skoro svi. Ostali su za dlaku preniski.',
  nearlyFlat: 'Skoro svi. Ostali su preniski. Ciljaj više.',
  nearlyHairSharp: 'Skoro svi. Ostali su za dlaku previsoki.',
  nearlySharp: 'Skoro svi. Ostali su previsoki. Ciljaj niže.',
  nearlyUnsung: 'Skoro svi. Ostali su prošli bez tebe.',
  nearlyMixed: 'Skoro svi. Za ostale poslušaj još jednom.',
  startHighFlat: 'Dobar početak. Na visokim tonovima ciljaj malo više.',
  startFlatLittle: plural({
    one: 'Dobar početak. Jedan ton je prenizak. Ciljaj malo više.',
    few: 'Dobar početak. Neki tonovi su preniski. Ciljaj malo više.',
    other: 'Dobar početak. Neki tonovi su preniski. Ciljaj malo više.',
  }),
  startFlat: plural({
    one: 'Dobar početak. Jedan ton je prenizak. Ciljaj više.',
    few: 'Dobar početak. Neki tonovi su preniski. Ciljaj više.',
    other: 'Dobar početak. Neki tonovi su preniski. Ciljaj više.',
  }),
  startSharpLittle: plural({
    one: 'Dobar početak. Jedan ton je previsok. Ciljaj malo niže.',
    few: 'Dobar početak. Neki tonovi su previsoki. Ciljaj malo niže.',
    other: 'Dobar početak. Neki tonovi su previsoki. Ciljaj malo niže.',
  }),
  startSharp: plural({
    one: 'Dobar početak. Jedan ton je previsok. Ciljaj niže.',
    few: 'Dobar početak. Neki tonovi su previsoki. Ciljaj niže.',
    other: 'Dobar početak. Neki tonovi su previsoki. Ciljaj niže.',
  }),
  startUnsung: plural({
    one: 'Dobar početak. Jedan ton je prošao bez tebe. Otpjevaj svaki.',
    few: 'Dobar početak. Neki tonovi su prošli bez tebe. Otpjevaj svaki.',
    other: 'Dobar početak. Neki tonovi su prošli bez tebe. Otpjevaj svaki.',
  }),
  startMixed: 'Dobar početak. Poslušaj još jednom pa ponovi ton po\u00a0ton.',
  // The voice wakes up: the everyday word for a warm-up is an engine's.
  warmingUp: 'Glas ti se još budi. Pokušaj još jednom.',
  warmingUpLine: 'Glas ti se još budi. Probaj prvo tri tona.',

  // ── What to do next ──
  nextTitle: 'Pjevanje je više od intonacije',
  nextSays:
    'Važni su i dah, boja glasa, ritam i osjećaj. Sve to razvijaš vježbama i\u00a0pjesmama.',
  doorWarmUp: 'Upjevaj se',
  doorWarmUpLine: plural({
    one: 'Dah, boja glasa i stabilan ton: oko\u00a0{n}\u00a0min.',
    few: 'Dah, boja glasa i stabilan ton: oko\u00a0{n}\u00a0min.',
    other: 'Dah, boja glasa i stabilan ton: oko\u00a0{n}\u00a0min.',
  }),
  doorEar: 'Vježbaj sluh',
  doorEarLine: 'Bolje ćeš čuti tonove i ritam, pa i bolje pjevati.',
  doorSong: 'Pjevaj karaoke',
  doorSongLine: 'Prati tekst i gledaj visinu svog tona dok pjevaš.',
  allRooms: 'Pogledaj sve sobe',
} satisfies Translation<OnboardingMessages>)
