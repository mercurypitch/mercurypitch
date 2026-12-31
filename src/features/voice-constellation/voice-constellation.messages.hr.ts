// ============================================================
// Voice Constellation, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// A famous singer is a `poznati glas`, and the one that shares a range is the
// `glas blizanac`: the voice is the twin, not the person, so it is masculine
// whoever sings. A portrait that is not revealed is `skriven`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceConstellationMessages } from './voice-constellation.messages'

export const MESSAGES = registerCatalog('i18n:constellation.hr', {
  // ── The top of the page ──
  journey: 'Tvoji spremljeni otisci glasa',
  // The newest match glows on the map: "See where your voice shines".
  title: 'Pogledaj gdje svijetli tvoj glas',
  lede: 'Svaki otisak glasa može ti otkriti glas blizanac. Zadnji spremljeni blizanac sada svijetli, a\u00a0prijašnji su i\u00a0dalje otkriveni. Svi drugi poznati glasovi ovdje ostaju\u00a0skriveni.',

  // ── The panel under it: where the voice is now ──
  status: 'Stanje tvog zviježđa',
  latest: 'Zadnji otisak glasa',
  noMatch: 'Glas blizanac nije\u00a0zabilježen',
  // The names come after a colon, so that none has to take an ending.
  rangeStory: plural({
    one: 'Tvoj zadnji izmjereni raspon ({range}) preklapa se s\u00a0ovom vrstom glasa: {voices}. Vrste glasa su samo okvirni putokaz, a\u00a0ne dijagnoza ni\u00a0poredak.',
    few: 'Tvoj zadnji izmjereni raspon ({range}) preklapa se s\u00a0ovim vrstama glasa: {voices}. Vrste glasa su samo okvirni putokaz, a\u00a0ne dijagnoza ni\u00a0poredak.',
    other:
      'Tvoj zadnji izmjereni raspon ({range}) preklapa se s\u00a0ovim vrstama glasa: {voices}. Vrste glasa su samo okvirni putokaz, a\u00a0ne dijagnoza ni\u00a0poredak.',
  }),
  // `Niže` for what stands below would be "lower" beside a voice.
  rangeNone:
    'Vrste glasa u\u00a0nastavku su samo okvirni putokaz, a\u00a0ne dijagnoza ni\u00a0poredak.',
  savedMatches: plural({
    one: 'spremljen glas blizanac',
    few: 'spremljena glasa blizanca',
    other: 'spremljenih glasova blizanaca',
  }),
  waiting: select({
    loading: 'Provjera spremljene povijesti…',
    error: 'Povijest nije dostupna',
  }),
  waitingText: select({
    loading:
      'Tvoji otkriveni portreti pojavit će se čim se\u00a0učita povijest ovog\u00a0računa.',
    error:
      'Dok se spremljena povijest ne može provjeriti, svi portreti ostaju\u00a0skriveni.',
  }),

  // ── Notices over the map ──
  restoring: 'Učitavanje tvojih glasova\u00a0blizanaca…',
  failedLead: 'Tvoji glasovi blizanci se nisu\u00a0učitali.',
  failedText:
    'Cijelo zviježđe je i\u00a0dalje ovdje, a\u00a0svi portreti ostaju skriveni dok tvoja povijest ne bude\u00a0dostupna.',
  tryAgain: 'Pokušaj ponovo',
  emptyLead: 'Tvoje zviježđe te\u00a0čeka.',
  emptyText: 'Tvoj prvi otisak glasa otkriva tvoj prvi glas\u00a0blizanac.',
  makeVoiceprint: 'Izradi otisak glasa',

  // ── The map ──
  lowToHigh: 'Od dubokih do visokih',
  map: 'Tvoje zviježđe glasova',
  mapKey: 'Značenje boja',
  // Each is a `glas`.
  key: select({
    current: 'Sadašnji',
    past: 'Prijašnji',
    mystery: 'Skriveni',
  }),
  bandRange: '{range} · samo\u00a0okvirno',

  // ── A singer's card on the map ──
  // `Prijašnji glas blizanac` is wider than the pill.
  state: select({
    current: 'Glas blizanac',
    past: 'Prijašnji blizanac',
    unmatched: 'Skriveni portret',
    loading: 'Provjera…',
    error: 'Nedostupno',
  }),
  portrait: select({
    current: '{name}, sadašnji glas blizanac',
    past: '{name}, prijašnji glas blizanac',
  }),
  // A neuter, since a singer's name stands right over it.
  matched: 'Pronađeno {date}',
  hidden: select({
    unmatched: 'Otkriva se spremljenim otiskom\u00a0glasa.',
    loading: 'Provjera tvojih glasova\u00a0blizanaca.',
    error: 'Spremljena povijest nije\u00a0dostupna.',
  }),
  openPortrait: 'Otvori pojedinosti portreta: {name}',

  // ── A portrait's details, over the page ──
  caricature:
    'Karikatura nacrtana na zvjezdanom nebu aplikacije Mercury\u00a0Pitch: {name}',
  closeDetails: 'Zatvori pojedinosti portreta',
  matchStory: select({
    current: 'To je glas blizanac prema tvom zadnjem otisku\u00a0glasa.',
    past: 'Ovaj portret je i\u00a0dalje otkriven, zahvaljujući prijašnjem otisku\u00a0glasa.',
  }),
  neighborhood: 'Srodni glasovi',
  referenceRange: 'Raspon za usporedbu',
  broadGuide: 'Samo okvirno',
  revealed: 'Portret otkriven',
  placed:
    'Mercury Pitch svrstava ovaj poznati glas u\u00a0široku skupinu: {voice}. Vrsta glasa je ovdje usporedba iz zabave, a\u00a0ne izmjeren raspon ovog\u00a0glasa.',
  browse: 'Listaj otkrivene portrete',
  previous: 'Prethodni',
  position: plural({
    one: 'Otkriveni portret {position} od\u00a0{n}',
    few: 'Otkriveni portret {position} od\u00a0{n}',
    other: 'Otkriveni portret {position} od\u00a0{n}',
  }),
  next: 'Sljedeći',
  makeAnother: 'Izradi još jedan otisak glasa',
  openingMirror: 'Otvaranje stranice Voice\u00a0Mirror…',

  // ── Matches with a singer the map no longer has ──
  olderEyebrow: 'Izvan ovog izdanja',
  older: 'Glasovi blizanci iz prijašnjih\u00a0izdanja',
  olderText: plural({
    one: 'Ova imena su dio tvoje spremljene povijesti, ali ih nema u\u00a0sadašnjem zviježđu, u\u00a0kojem je {n}\u00a0poznati\u00a0glas.',
    few: 'Ova imena su dio tvoje spremljene povijesti, ali ih nema u\u00a0sadašnjem zviježđu, u\u00a0kojem su {n}\u00a0poznata\u00a0glasa.',
    other:
      'Ova imena su dio tvoje spremljene povijesti, ali ih nema u\u00a0sadašnjem zviježđu, u\u00a0kojem je {n}\u00a0poznatih\u00a0glasova.',
  }),
  olderState: select({
    current: 'Sadašnji glas blizanac',
    past: 'Prijašnji glas blizanac',
  }),

  // ── The gallery on the website, where every portrait is open ──
  galleryEyebrow: 'Javna galerija poznatih glasova',
  gallery: 'Zanimaju li te lica koja su još u\u00a0sjeni?',
  galleryText:
    'Razgledaj sve portrete i\u00a0saznaj kako stranica Voice Mirror izmjereni raspon pretvara u\u00a0usporedbu iz\u00a0zabave.',
  galleryLink: 'Pogledaj cijelu galeriju',
  privacy:
    'Skriveni portreti se ne učitavaju u\u00a0ovom prikazu. O\u00a0tome što se otkriva odlučuju tvoji spremljeni otisci glasa, a\u00a0ne nova\u00a0pretpostavka.',
} satisfies Translation<VoiceConstellationMessages>)
