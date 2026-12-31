// ============================================================
// The microphone's latency, in Croatian (hr-HR): the wizard that measures it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The name of an output takes no ending, so it stands after a colon or
// behind the noun `izlaz`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicLatencyMessages } from './mic-latency.messages'

export const MESSAGES = registerCatalog('i18n:mic-latency.hr', {
  group: 'Provjera latencije mikrofona',
  title: 'Latencija mikrofona',
  close: 'Zatvori provjeru latencije',

  // ── Before a run ──
  intro: plural({
    one: 'Uređaju treba trenutak da pusti zvuk i još jedan da ga čuje. Zbog tog kašnjenja ton koji otpjevaš stiže kasno u odnosu na melodiju, a rezultat to pripisuje tebi. Ova provjera pušta {n}\u00a0klik kroz zvučnik, čeka da ga mikrofon čuje i mjeri\u00a0kašnjenje.',
    few: 'Uređaju treba trenutak da pusti zvuk i još jedan da ga čuje. Zbog tog kašnjenja ton koji otpjevaš stiže kasno u odnosu na melodiju, a rezultat to pripisuje tebi. Ova provjera pušta {n}\u00a0klika kroz zvučnik, čeka da ih mikrofon čuje i mjeri\u00a0kašnjenje.',
    other:
      'Uređaju treba trenutak da pusti zvuk i još jedan da ga čuje. Zbog tog kašnjenja ton koji otpjevaš stiže kasno u odnosu na melodiju, a rezultat to pripisuje tebi. Ova provjera pušta {n}\u00a0klikova kroz zvučnik, čeka da ih mikrofon čuje i mjeri\u00a0kašnjenje.',
  }),
  speakers:
    'Pusti zvuk na zvučnik, a ne na slušalice: mikrofon mora čuti klikove. Neka glasnoća bude srednja. Provjera traje nekoliko sekundi, a dotle nemoj pjevati ni\u00a0govoriti.',
  tvNote:
    'Ako zvuk ide na televizor, drži ovaj uređaj blizu zvučnika televizora i isključi automatsku glasnoću, ako je televizor ima: ona može prigušiti\u00a0klikove.',
  current: 'Za ovaj ulaz sad vrijedi {latency}.',
  currentOnRoute:
    'Za ovaj ulaz sad vrijedi {latency}. Izlaz zvuka:\u00a0{route}.',
  currentNotOnRoute:
    'Za ovaj ulaz sad vrijedi {latency}. Izlaz zvuka: {route}, još nije izmjereno. Ako sad izmjeriš, nova vrijednost vrijedit će samo za taj\u00a0izlaz.',
  start: 'Pokreni',
  clear: 'Ukloni ispravak',

  // ── During a run ──
  listening: 'Mikrofon sluša. Na trenutak nemoj\u00a0pjevati.',

  // ── After a run ──
  roundTrip: '{latency} tamo i\u00a0natrag',
  matched: plural({
    one: 'Prepoznati klikovi: {hits}\u00a0od\u00a0{n}, raspršenost {spread}\u00a0ms. Velika raspršenost znači da je bilo bučno i da se mjerenje isplati\u00a0ponoviti.',
    few: 'Prepoznati klikovi: {hits}\u00a0od\u00a0{n}, raspršenost {spread}\u00a0ms. Velika raspršenost znači da je bilo bučno i da se mjerenje isplati\u00a0ponoviti.',
    other:
      'Prepoznati klikovi: {hits}\u00a0od\u00a0{n}, raspršenost {spread}\u00a0ms. Velika raspršenost znači da je bilo bučno i da se mjerenje isplati\u00a0ponoviti.',
  }),
  matchedNoSpread: plural({
    one: 'Prepoznati klikovi: {hits}\u00a0od\u00a0{n}. Velika raspršenost znači da je bilo bučno i da se mjerenje isplati\u00a0ponoviti.',
    few: 'Prepoznati klikovi: {hits}\u00a0od\u00a0{n}. Velika raspršenost znači da je bilo bučno i da se mjerenje isplati\u00a0ponoviti.',
    other:
      'Prepoznati klikovi: {hits}\u00a0od\u00a0{n}. Velika raspršenost znači da je bilo bučno i da se mjerenje isplati\u00a0ponoviti.',
  }),
  useThis: 'Primijeni',
  measureAgain: 'Izmjeri ponovo',
  tryAgain: 'Pokušaj ponovo',

  // ── A run that went wrong ──
  nothingRecorded:
    'Mikrofon ništa nije čuo. Provjeri ga i pokušaj\u00a0ponovo.',
  noMicrophone:
    'Mikrofon se nije uključio. Dopusti pristup mikrofonu i pokušaj\u00a0ponovo.',
  moved:
    'Zvuk je nakon tog mjerenja prešao na drugi izlaz. Ponovi mjerenje na izlazu koji ćeš koristiti dok\u00a0pjevaš.',
  notHeard:
    'Mikrofon nije čuo klikove. Pusti zvuk na zvučnik umjesto na slušalice, pojačaj ga i provjeri je li mikrofon\u00a0uključen.',
  tooFewHits:
    'U buci je prepoznato samo nekoliko klikova. Obično pomogne tiše mjesto ili malo jači\u00a0zvuk.',
  outOfRange:
    'Brojke se ne slažu: mikrofon je vjerojatno neki drugi zvuk čuo kao klik. Isplati se izmjeriti\u00a0ponovo.',
  noNumber: 'Mjerenje nije dalo upotrebljivu\u00a0vrijednost.',
  notHeardTv:
    'Mikrofon nije čuo klikove. Provjeri ide li zvuk iz televizora dovoljno glasno, drži ovaj uređaj blizu zvučnika televizora i pokušaj\u00a0ponovo.',
  notHeardSpeaker:
    'Mikrofon nije čuo klikove. Provjeri ide li zvuk iz vanjskog zvučnika dovoljno glasno i pokušaj\u00a0ponovo.',
  tooFewHitsTv:
    'Iz televizora se jasno čulo samo nekoliko klikova. Drži ovaj uređaj blizu zvučnika televizora, isključi automatsku glasnoću televizora (često se zove „Auto Volume” ili „AI Sound”) i pokušaj\u00a0ponovo.',
  tooFewHitsSpeaker:
    'Iz vanjskog zvučnika se jasno čulo samo nekoliko klikova. Drži ovaj uređaj blizu njega, malo pojačaj zvuk i pokušaj\u00a0ponovo.',
  theTv: 'Televizor',
  theSpeaker: 'Vanjski zvučnik',
  tooLate: select({
    airplay:
      '{from} pušta zvuk oko {seconds}\u00a0s kasnije. Uz toliko kašnjenje ne može se pjevati, pa nijedna vrijednost nije spremljena. Ako na televizor ide samo zvuk, radije uključi „Zrcaljenje zaslona”: ono šalje sliku zajedno sa zvukom, i to mnogo\u00a0brže.',
    hdmi: '{from} pušta zvuk oko {seconds}\u00a0s kasnije. Uz toliko kašnjenje ne može se pjevati, pa nijedna vrijednost nije spremljena. Uključi na televizoru način rada za igre, ako ga ima, i pokušaj\u00a0ponovo.',
    bluetooth:
      '{from} pušta zvuk oko {seconds}\u00a0s kasnije. Uz toliko kašnjenje ne može se pjevati, pa nijedna vrijednost nije spremljena. Radije koristi ugrađeni zvučnik ili vanjski na\u00a0kabel.',
  }),

  // ── Notices, once the panel closes ──
  set: 'Latencija mikrofona za ovaj ulaz:\u00a0{number}\u00a0ms.',
  setOnRoute:
    'Latencija mikrofona za ovaj ulaz i izlaz {route}:\u00a0{number}\u00a0ms.',
  cleared: 'Ispravak latencije mikrofona je\u00a0uklonjen.',
  clearedOnRoute:
    'Uklonjen je ispravak latencije mikrofona za izlaz\u00a0{route}.',
} satisfies Translation<MicLatencyMessages>)
