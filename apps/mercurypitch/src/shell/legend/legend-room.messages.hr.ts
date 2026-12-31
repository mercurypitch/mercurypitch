// ============================================================
// The Legend room, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// The melody is `melodija`, and the upright line on the stage `crta`. A take
// is a `pokušaj`. Founder is a name with no gender and no ending.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LegendRoomMessages } from './legend-room.messages'

export const MESSAGES = registerCatalog('i18n:legend-room.hr', {
  // ── The door, before it has a Legend to show ──
  loading: 'Učitavanje melodije\u00a0Legend',
  failedLead: 'Melodija Legend se nije učitala.',
  failedRest: 'Provjeri vezu i\u00a0pokušaj\u00a0ponovo.',
  tryAgain: 'Pokušaj ponovo',
  // As the More sheet's row says it (more.messages.hr.ts).
  none: 'Trenutačno nema melodije\u00a0Legend.',

  // ── The Legend that is running ──
  notesOn: plural({
    one: '{n}\u00a0ton · {note}',
    few: '{n}\u00a0tona · {note}',
    other: '{n}\u00a0tonova · {note}',
  }),
  notesFromTo: plural({
    one: '{n}\u00a0ton · {low} do\u00a0{high}',
    few: '{n}\u00a0tona · {low} do\u00a0{high}',
    other: '{n}\u00a0tonova · {low} do\u00a0{high}',
  }),
  poster: 'Melodija: {notes}',
  takesStillCount: 'Pri kraju: pokušaji se još kratko\u00a0računaju',
  hearLine: 'Poslušaj melodiju',
  stopLine: 'Zaustavi melodiju',
  hearOriginal: 'Poslušaj izvornu\u00a0pjesmu',
  range: select({
    above:
      'Ova melodija je iznad tvog raspona ({voice}): pothvat za neki drugi glas. Ako želiš, ipak je otpjevaj. Boduje se onako kako je\u00a0zapisana.',
    below:
      'Ova melodija je ispod tvog raspona ({voice}): pothvat za neki drugi glas. Ako želiš, ipak je otpjevaj. Boduje se onako kako je\u00a0zapisana.',
  }),

  asksFor: 'potrebno',
  founderScore: 'Founder',
  yourBest: 'tvoj rekord',

  // Counted people are `osoba`, and the verb takes its form from the number.
  sang: plural({
    one: 'Otpjevala ju je {n}\u00a0osoba',
    few: 'Otpjevale su je {n}\u00a0osobe',
    other: 'Otpjevalo ju je {n}\u00a0osoba',
  }),
  completed: plural({
    one: '{n}\u00a0ju je svladala',
    few: '{n}\u00a0su je svladale',
    other: '{n}\u00a0ju je svladalo',
  }),
  counts: '{sang}, a\u00a0{completed}',

  // ── The board ──
  board: 'Tablica',
  founder: 'Founder',
  you: 'Ti',
  // The switch by its own words, as the Account screen has it.
  notRanked:
    'Tvoj rekord: {best}\u00a0%, ali nije na tablici. Da se pojavi na njoj, uključi „Prikaži moje ime na tablicama” na stranici\u00a0Račun.',
  beatFounder: 'Founder je iza tebe: tvoj rekord je {best}\u00a0%',
  bestInTop: plural({
    one: 'Tvoj rekord: {best}\u00a0%, među prvih {top}\u00a0% od\u00a0{n}\u00a0osobe',
    few: 'Tvoj rekord: {best}\u00a0%, među prvih {top}\u00a0% od\u00a0{n}\u00a0osobe',
    other:
      'Tvoj rekord: {best}\u00a0%, među prvih {top}\u00a0% od\u00a0{n}\u00a0osoba',
  }),

  // ── The past Legends ──
  // The name takes no plural, so the heading says the noun, and `Završena`
  // agrees with it.
  past: 'Prijašnje melodije',
  closed: 'Završena',
  closedOn: 'Završena {date}',
  podium: 'Postolje za melodiju „{title}”',
  nameWithheld: 'Ime je skriveno',

  // ── The two buttons, and what stands over them ──
  singIt: 'Otpjevaj',
  signInToSing: 'Prijavi se i\u00a0otpjevaj melodiju',
  practice: 'Vježbaj',
  buttonsNote:
    '„Otpjevaj” objavljuje jedan pokušaj na tablici, a\u00a0„Vježbaj” nikad ne bilježi\u00a0ništa.',
  nowOnBoard:
    'Od sada tvoji rezultati idu na tablicu. Dodirni „Otpjevaj” i\u00a0kreni.',
  savingLast: 'Slanje tvog zadnjeg\u00a0rezultata',

  // ── The question before a first take for the board ──
  consentTitle: 'Pjevati za\u00a0tablicu?',
  consentBody:
    'Pokušaj za\u00a0tablicu stavlja ime s\u00a0tvog računa i\u00a0tvoj rezultat na javnu tablicu ove melodije Legend, a\u00a0oni ostaju na njezinom postolju i\u00a0kad se tablica zaključi. „Prikaži moje ime na tablicama” možeš isključiti kad god želiš na stranici Račun, a\u00a0tada i\u00a0prošla postolja skrivaju tvoje\u00a0ime.',
  consentPractice:
    'Radije ne? Otpjevaj je za\u00a0vježbu: na tablicu se ništa ne\u00a0upisuje.',
  // As the Account screen says it of the same switch.
  consentFailed: 'Izbor nije spremljen. Pokušaj\u00a0ponovo.',
  // The Account screen's switch, word for word.
  consentYes: 'Prikaži moje ime na\u00a0tablicama',
  consentNo: 'Vježbaj bez\u00a0rangiranja',
  consentLater: 'Ne sada',

  // ── The take ──
  // The chip has 33 characters drawn, so a take for the board is named by the
  // board alone, beside its opposite, practice.
  getReady: select({
    ranked: 'Tablica · Pripremi\u00a0se',
    practice: 'Vježbanje · Pripremi\u00a0se',
  }),
  rankedLit: plural({
    one: 'Tablica · {lit}\u00a0od\u00a0{n}\u00a0tona',
    few: 'Tablica · {lit}\u00a0od\u00a0{n}\u00a0tona',
    other: 'Tablica · {lit}\u00a0od\u00a0{n}\u00a0tonova',
  }),
  practiceLit: plural({
    one: 'Vježbanje · {lit}\u00a0od\u00a0{n}\u00a0tona',
    few: 'Vježbanje · {lit}\u00a0od\u00a0{n}\u00a0tona',
    other: 'Vježbanje · {lit}\u00a0od\u00a0{n}\u00a0tonova',
  }),
  // Of two numbers, so the noun comes first and agrees with neither. It
  // brings a colon, so a full stop goes before it.
  lit: plural({
    one: 'Čisti tonovi: {lit}\u00a0od\u00a0{n}',
    few: 'Čisti tonovi: {lit}\u00a0od\u00a0{n}',
    other: 'Čisti tonovi: {lit}\u00a0od\u00a0{n}',
  }),
  stage: '{title}. {lit}',
  stageNoTitle: 'Melodija Legend. {lit}',
  startsOn:
    'Melodija počinje na\u00a0{note}. Otpjevaj svaki ton kad crta dođe do\u00a0njega.',
  singEach: 'Otpjevaj svaki ton kad crta dođe do\u00a0njega.',
  asWritten: 'Svi pjevaju iste tonove, kako su\u00a0zapisani',
  end: 'Završi i\u00a0pogledaj\u00a0rezultat',
  stop: 'Zaustavi',
  micDenied:
    'Mikrofon je isključen za ovu aplikaciju. Dopusti ga u\u00a0postavkama pa pokušaj\u00a0ponovo.',
  back: 'Natrag na\u00a0Legend',

  // ── The result ──
  practiceTake: 'Vježbanje',
  state: select({
    practice: 'Bez rangiranja',
    saving: 'Slanje rezultata…',
    posted: 'Rezultat je objavljen',
    failed: 'Rezultat nije objavljen',
  }),
  asks: 'Potrebno: {target}\u00a0%.',
  asksReached: 'Potrebno: {target}\u00a0%. Cilj je\u00a0dosegnut.',
  badge: 'Značka ove melodije je\u00a0tvoja.',
  savingTake: 'Slanje tvog\u00a0rezultata',
  notSignedIn:
    'Prijavi se da tvoji rezultati idu na tablicu. Ovaj pokušaj nije\u00a0zabilježen.',
  notPosted:
    'Tvoj rezultat nije objavljen. Otpjevaj melodiju ponovo kad\u00a0god\u00a0želiš.',
  signIn: 'Prijavi se',
  practiceStays: 'Vježbanje ne ide na\u00a0tablicu.',

  take: 'Tvoj pokušaj. {lit}',
  // `{lit}` ends in a figure, and a full stop would make it an ordinal.
  takeMissed: 'Tvoj pokušaj. {lit}; {misses}',
  missedOne: select({
    flat: '{note}: promašen ton, prenisko',
    sharp: '{note}: promašen ton, previsoko',
    unsung: '{note}: ton nije\u00a0otpjevan',
    unsteady: '{note}: promašen ton, nestabilno',
  }),
  missedTwo: '{first}, {second}',
  missedMany: plural({
    one: '{n}\u00a0promašen ton: {first}, {second} i\u00a0još\u00a0{more}',
    few: '{n}\u00a0promašena tona: {first}, {second} i\u00a0još\u00a0{more}',
    other:
      '{n}\u00a0promašenih tonova: {first}, {second} i\u00a0još\u00a0{more}',
  }),
  // Four adverbs, so none agrees with a letter.
  missedNote: select({
    flat: '{note}\u00a0prenisko',
    sharp: '{note}\u00a0previsoko',
    unsung: '{note}\u00a0nije\u00a0otpjevan',
    unsteady: '{note}\u00a0nestabilno',
  }),

  merc: select({
    'beat-founder': 'Sad Founder gleda u\u00a0tvoja\u00a0leđa.',
    completed: 'Ovaj pokušaj je na\u00a0tablici.',
    attempted: 'Pokušaj je na tablici. Svaki te\u00a0jača.',
  }),
} satisfies Translation<LegendRoomMessages>)
