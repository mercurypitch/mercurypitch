// ============================================================
// The Karaoke room's stage, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The voice in the song is `vokal`, `izvorni vokal` where one switches it off
// or on; the singer's own voice is `glas`, and its line `linija`. `Ponovo` is
// `tryAgain` in its short form: it also stands beside `Odustani`, in 149 px
// for the two.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStageMessages } from './karaoke-stage.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-stage.hr', {
  // ── The song on its way ──
  curtain: 'Zastor se diže…',
  almostReady: 'Još samo malo…',
  reaching: 'Otvaranje zbirke\u00a0pjesama',
  downloading: 'Preuzimanje',
  downloaded: '{loaded} od\u00a0{total}',
  decoding: 'Dekodiranje zvuka',
  loadingSong: 'Učitavanje pjesme',

  // ── A song that cannot play ──
  tryAgain: 'Ponovo',
  chooseSong: 'Druga pjesma',
  stemsLost:
    'Trake pjesme se nisu učitale. Možda više nisu na ovom\u00a0uređaju.',
  loadFailed: 'Trake pjesme se\u00a0nisu\u00a0učitale',
  loadFailedWhy: 'Trake pjesme se nisu učitale: {reason}',
  tooBig: select({
    phone:
      'Ova pjesma je prevelika da bi je ovaj telefon učitao\u00a0odjednom.',
    iPad: 'Ova pjesma je prevelika da bi je ovaj iPad učitao\u00a0odjednom.',
    tablet:
      'Ova pjesma je prevelika da bi je ovaj tablet učitao\u00a0odjednom.',
  }),
  updateSystem:
    'Od verzije {system}\u00a026 pjesma se učitava dok svira. Otvori „Postavke”, „Općenito”, „Ažuriranje softvera” i ažuriraj {system}. Ili odaberi drugu\u00a0pjesmu.',
  updateWebView:
    'S novijom verzijom aplikacije Android System WebView pjesma se učitava dok svira. Ažuriraj tu aplikaciju u trgovini Google\u00a0Play. Ili odaberi drugu\u00a0pjesmu.',
  chooseOther: 'Odaberi drugu\u00a0pjesmu.',

  // ── The song’s line, at the top ──
  untitled: 'Tvoja pjesma',
  openSongs: '{title}. Otvori popis pjesama',

  // ── The lyrics ──
  findingLyrics: 'Traženje teksta…',
  noLyrics: 'Još nema sinkroniziranog teksta',
  noLyricsHint: 'Potraži ga na stranici LRCLIB ili dodaj\u00a0svoj.',
  orAdd: 'ili dodaj svoj tekst',
  linesTimed: 'Tekst je sinkroniziran s\u00a0vokalom',

  // ── The ribbon ──
  ribbon: 'Visina tvog tona uživo: zeleno znači da si na\u00a0tonu',
  findingNotes: 'Traženje nota u vokalu:\u00a0{percent}',
  tooLong: select({
    phone:
      'Ova pjesma je preduga da bi ovaj telefon pronašao njezine note. Glazba i tekst rade i\u00a0bez\u00a0njih.',
    iPad: 'Ova pjesma je preduga da bi ovaj iPad pronašao njezine note. Glazba i tekst rade i\u00a0bez\u00a0njih.',
    tablet:
      'Ova pjesma je preduga da bi ovaj tablet pronašao njezine note. Glazba i tekst rade i\u00a0bez\u00a0njih.',
  }),

  // ── The controls ──
  vocals: 'Uključi ili isključi izvorni vokal (povuci za promjenu glasnoće)',
  vocalsBack: 'Vrati izvorni vokal',
  vocalsOut: 'Isključi izvorni vokal i pjevaj\u00a0ti',
  mic: 'Uključi ili isključi mikrofon',
  micOn:
    'Mikrofon je uključen: vrpca prati visinu tvog tona. Dodirni da ga\u00a0isključiš.',
  micOff: 'Pjevaj u mikrofon i gledaj kako tvoja linija prati\u00a0note',
  musicLevel: 'Glasnoća glazbe',
  musicPercent: plural({
    one: '{n}\u00a0posto',
    few: '{n}\u00a0posto',
    other: '{n}\u00a0posto',
  }),
  musicTip: select({
    phone:
      'Glasnoća glazbe: povuci da je pojačaš ako ju je tvoj telefon\u00a0stišao',
    iPad: 'Glasnoća glazbe: povuci da je pojačaš ako ju je tvoj iPad\u00a0stišao',
    tablet:
      'Glasnoća glazbe: povuci da je pojačaš ako ju je tvoj tablet\u00a0stišao',
  }),
  toStart: 'Natrag na početak pjesme',
  toStartTip: 'Natrag na početak (dodirni opet za prethodnu\u00a0pjesmu)',
  play: 'Pusti',
  pause: 'Pauza',
  nextSong: 'Sljedeća pjesma',

  // ── Notices ──
  micQuietens: select({
    phone:
      'Dok je mikrofon uključen, uklanjanje buke na tvom telefonu stišava matricu. Ponovo je pojačaj gumbom za glazbu, pokraj\u00a0mikrofona.',
    iPad: 'Dok je mikrofon uključen, uklanjanje buke na tvom iPadu stišava matricu. Ponovo je pojačaj gumbom za glazbu, pokraj\u00a0mikrofona.',
    tablet:
      'Dok je mikrofon uključen, uklanjanje buke na tvom tabletu stišava matricu. Ponovo je pojačaj gumbom za glazbu, pokraj\u00a0mikrofona.',
  }),
  micUnavailable: 'Mikrofon nije dostupan',
  micLost: 'Mikrofon više nije povezan.',
  musicStopped:
    'Glazba je stala. Za nastavak dodirni gumb za\u00a0reprodukciju.',
  keyUnavailable:
    'Tonalitet se trenutačno ne može promijeniti, pa pjesma svira u izvornom\u00a0tonalitetu.',
} satisfies Translation<KaraokeStageMessages>)
