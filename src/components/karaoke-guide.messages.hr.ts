// ============================================================
// The karaoke studio's guide, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `theExamples` stands in the accusative that `playsExamples` asks for. A
// word that names a button, a heading or a list stands in „ ”, as it does
// there; the way through the app's screens has its arrows instead.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeGuideMessages } from './karaoke-guide.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-guide.hr', {
  // ── The way through ──
  previousStep: 'Prethodni korak',
  nextStep: 'Sljedeći korak',
  goToStep: 'Prijeđi na {n}.\u00a0korak',
  next: 'Dalje',
  close: 'Zatvori',

  // ── The first step ──
  whatItDoes: 'Čemu služi soba Karaoke',
  playsExamples:
    'U sobi Karaoke pjevaš {examples}. Svaka ima vokal i matricu na dvije odvojene trake, pa možeš isključiti izvorni vokal i zadržati bend. Aplikacija uspoređuje tvoje tonove s pravom melodijom i daje ti\u00a0rezultat.',
  theExamples: 'ogledne pjesme',
  exampleSongs: 'Ogledne pjesme, dio aplikacije',
  splitApart: 'Vokal i matrica na dvije trake',
  lyricsAndScore: 'Tekst, linija tvog glasa i rezultat',
  nothingStreamed: 'Ništa se ne pušta niti preuzima s\u00a0interneta.',
  playOffline: 'Ogledne pjesme sviraju i bez\u00a0interneta.',

  // ── The second step, without Cloud ──
  examplesStep: 'Ogledne pjesme',
  inTheRoom: 'U sobi Karaoke',
  tapTitle: 'Dodirni naslov pjesme',
  tapTitleText:
    'Otvara se popis „Pjesme”, a na njemu je i odjeljak „Ogledne\u00a0pjesme”.',
  pickExample: 'Odaberi oglednu pjesmu',
  pickExampleText: 'Spremna je, zajedno s\u00a0tekstom.',
  inTheStudio: 'Ili odaberi pjesmu u\u00a0studiju',
  inTheStudioText: 'Pjesma se otvara u sobi Karaoke, gdje je\u00a0pjevaš.',

  // ── The third step: singing ──
  singIt: 'Otpjevaj pjesmu',
  muteVocal: 'Isključi izvorni vokal',
  muteVocalText:
    'Dodirni veliki mikrofon na pozornici, desno: izvorni vokal se isključuje, a pjevaš ti. Povuci mikrofon ako želiš da vokal ostane tih, kao oslonac dok učiš\u00a0pjesmu.',
  turnMicOn: 'Uključi mikrofon',
  turnMicOnText:
    'Dok pjevaš, linija tvog glasa se crta preko melodije iz izvornog vokala. Na kraju se rezultat računa ton po\u00a0ton.',
  addLyrics: 'Dodaj tekst',
  addLyricsText:
    'Kad sinkronizirani tekst postoji, soba ga pronalazi sama. Kad ga nema, potraži ga na stranici LRCLIB ili dodaj\u00a0svoj.',

  // ── The last step: finding a song by singing it ──
  findsSong:
    '{name} pronalazi pjesmu kad je pjevaš ili pjevušiš. U studiju se zove {sing}, pod „Prikaz” u opcijama koje otvara zupčanik. Dok je Mercury Sing otvoren u sobi Karaoke, uči prepoznavati svaku pjesmu čije su note\u00a0spremne.',
  tapMic: 'Dodirni mikrofon',
  tapMicText: 'Pjevaj ili pjevuši melodiju nekoliko\u00a0sekundi.',
  pickMatch: 'Odaberi pravu pjesmu',
  pickMatchText: 'Na vrhu su pjesme najsličnije tvojoj\u00a0melodiji.',
  backToRoom: 'Natrag u sobu',
  backToRoomText: 'Odabrana pjesma svira u sobi Karaoke, a pjevaš\u00a0ti.',
  readySetting: 'Priprema pjesama je u\u00a0postavkama.',
  readySettingText:
    'Pod Više → Postavke → Karaoke → Mercury\u00a0Sing odabireš hoće li aplikacija pripremati nove pjesme da ih možeš pronaći\u00a0pjevanjem.',
} satisfies Translation<KaraokeGuideMessages>)
