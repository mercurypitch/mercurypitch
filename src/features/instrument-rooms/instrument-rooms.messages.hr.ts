// ============================================================
// The Piano and Guitar rooms of the phone app, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// song of these two rooms is a `skladba`, one part of it a `traka`, and what
// the English marks is counted: `broji se`. The names out of a player's file
// take no ending, so they stand after a colon or, in quotation marks, behind
// their own noun; a bar's number is an ordinal, `12. takt`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { InstrumentRoomsMessages } from './instrument-rooms.messages'

export const MESSAGES = registerCatalog('i18n:instrument-rooms.hr', {
  // ── The door ──
  piano: 'Klavir',
  guitar: 'Gitara',
  pianoPromise:
    'Otvori skladbu i sviraj je dok note padaju. Jednom rukom ili\u00a0objema.',
  guitarPromise:
    'Otvori tabulaturu i sviraj je takt po takt. Soba sluša i broji pogođene\u00a0note.',
  // Whole sentences: `Prati: …` would have no subject.
  pianoReads: select({
    keys: 'Soba prati tipke na zaslonu ili tvoj klavir, preko\u00a0mikrofona.',
    cable:
      'Soba prati tipke na zaslonu, tvoju klavijaturu spojenu kabelom ili tvoj klavir, preko\u00a0mikrofona.',
  }),
  guitarReads: 'Soba prati tvoju gitaru\u00a0mikrofonom.',
  sends: select({
    phone: 'Ništa se ne šalje. Datoteka ostaje na\u00a0telefonu.',
    iPad: 'Ništa se ne šalje. Datoteka ostaje na\u00a0iPadu.',
    tablet: 'Ništa se ne šalje. Datoteka ostaje na\u00a0tabletu.',
  }),
  pickSong: 'Odaberi skladbu',
  carryOnWith: 'Nastavi: {song}, takt\u00a0{bar}',

  // ── The songs: a sheet with three groups ──
  songs: 'Skladbe',
  carryOn: 'Nastavi',
  inTheRoom: 'U sobi',
  yourFiles: 'Tvoje datoteke',
  openFile: 'Otvori datoteku',
  guitarFiles: 'Datoteka Guitar\u00a0Pro',
  pianoFiles: 'Datoteka MIDI ili Guitar\u00a0Pro',
  leftAt: '{part}, takt {bar} od\u00a0{bars}',
  bars: plural({
    one: '{n}\u00a0takt',
    few: '{n}\u00a0takta',
    other: '{n}\u00a0taktova',
  }),
  // `dodano` is the file's: with one part and with five it stays as it is.
  partsAdded: plural({
    one: '{n}\u00a0traka, dodano {date}',
    few: '{n}\u00a0trake, dodano {date}',
    other: '{n}\u00a0traka, dodano {date}',
  }),
  moreFor: 'Opcije za skladbu „{song}”',
  remove: 'Ukloni iz sobe',

  // ── Reading a file: a card over the room ──
  reading: 'Učitavanje datoteke „{file}”',
  found: '{parts}, {bars}',
  parts: plural({
    one: '{n}\u00a0traka',
    few: '{n}\u00a0trake',
    other: '{n}\u00a0traka',
  }),
  stayedShut: 'Datoteka se nije otvorila: {file}',
  whatItIs: select({
    // Said in the Guitar room alone.
    midi: 'Ovo je datoteka MIDI. U njoj ne piše na kojoj se žici i polju svira.',
    musicxml: 'Ovo je datoteka MusicXML.',
    other: 'Ta vrsta datoteke se ovdje ne može otvoriti.',
    'no-notes': 'U njoj nema nijedne note.',
    'no-strings': 'U njoj nema nijedne trake s\u00a0tabulaturom.',
    damaged: 'Datoteka nije potpuna. Možda je oštećena.',
    'too-slow': 'Učitavanje je trajalo predugo.',
    'too-big': 'Datoteka je prevelika za ovu sobu.',
  }),
  guitarOpens:
    'Ova soba otvara datoteke Guitar\u00a0Pro (.gp, .gp3, .gp4, .gp5 i\u00a0.gpx).',
  pianoOpens:
    'Ova soba otvara datoteke MIDI (.mid) i Guitar\u00a0Pro (.gp, .gp3, .gp4, .gp5 i\u00a0.gpx).',
  cancel: 'Odustani',
  // Of the file: `datoteku`.
  pickAnother: 'Odaberi drugu',
  notKept:
    'Nema više prostora za skladbu „{song}”. Sad je možeš svirati, ali poslije je više neće\u00a0biti.',

  // ── Which part, which hands: a sheet before a song ──
  whichPart: '{song}: koja traka?',
  partLine: '{tuning}, {notes}',
  partCapo: '{tuning}, kapodaster na {fret}.\u00a0polju, {notes}',
  notes: plural({
    one: '{n}\u00a0nota',
    few: '{n}\u00a0note',
    other: '{n}\u00a0nota',
  }),
  underneath: 'Pratnja',
  hearPart: 'Pusti traku „{part}”',
  play: 'Sviraj',
  playPart: 'Sviraj traku „{part}”',
  whichHands: 'Koja ruka svira?',
  left: 'Lijeva',
  both: 'Obje',
  right: 'Desna',
  leftHand: 'Lijeva ruka',
  bothHands: 'Obje ruke',
  rightHand: 'Desna ruka',
  bass: 'Bas',
  drums: 'Bubnjevi',
  handLine: '{part}, {notes}',

  // ── The stage ──
  barOf: 'Takt {bar} od\u00a0{bars}',
  // The noun in front: behind the number it would change with it.
  landed: plural({
    one: 'Pogođeno:\u00a0{n}',
    few: 'Pogođeno:\u00a0{n}',
    other: 'Pogođeno:\u00a0{n}',
  }),
  songAndPart: '{song} · {part}',
  chipToSongs: '{songAndPart}. Dodirni za drugu skladbu',
  options: 'Opcije sobe',
  pause: 'Pauza',
  stop: 'Zaustavi i pogledaj rezultat',
  speed: select({
    '1': 'Brzina: izvorna',
    '0.75': 'Brzina: tri četvrtine izvorne',
    '0.5': 'Brzina: pola izvorne',
  }),
  noteNames: 'Imena tonova',
  octaveDown: 'Oktava dolje',
  octaveUp: 'Oktava gore',
  keyRange: '{from}-\u2060{to}',
  keys: 'Tipke klavira',
  noSound: 'Nema zvuka. Ponovo pokreni\u00a0skladbu.',
  stopListening: 'Isključi mikrofon',
  listen: 'Uključi mikrofon',
  speaker: select({
    drums: 'Zvučnik: samo\u00a0bubnjevi',
    none: 'Zvučnik:\u00a0isključen',
  }),
  notListening: 'Soba ne sluša.',
  micBusy: 'Mikrofon koristi neka druga aplikacija.',
  guitarStill: 'Skladba svira, ali ništa se ne\u00a0broji.',
  pianoStill:
    'Ako sviraš na tipkama na zaslonu, tvoji tonovi se svejedno\u00a0broje.',
  settings: 'Postavke',
  followsOnly: select({
    hands: 'Mikrofon prati samo jednu ruku\u00a0odjednom.',
    part: 'Ovdje se preklapa previše tonova, pa ih mikrofon ne može\u00a0pratiti.',
  }),

  // ── Paused: a plate over the stage ──
  pausedAt: 'Pauza u {bar}.\u00a0taktu',
  backTo: 'Natrag na {bar}.\u00a0takt',
  playFrom: 'Sviraj od {bar}.\u00a0takta',
  fromTheTop: 'Sviraj ispočetka',

  // ── After a run ──
  ofAsked: '{landed} od {asked}',
  notesLanded: select({
    '1': 'pogođene note',
    '0.75': 'pogođene note, na tri četvrtine izvorne\u00a0brzine',
    '0.5': 'pogođene note, na pola izvorne\u00a0brzine',
  }),
  since: '{by} u odnosu na krug od {date}',
  sameAs: 'Isto kao u krugu od {date}',
  // `tada`: the speed is that earlier run's, not the one just played.
  sinceAt: select({
    '1': '{by} u odnosu na krug od {date}, tada na izvornoj\u00a0brzini',
    '0.75':
      '{by} u odnosu na krug od {date}, tada na tri četvrtine izvorne\u00a0brzine',
    '0.5': '{by} u odnosu na krug od {date}, tada na pola izvorne\u00a0brzine',
  }),
  caught: 'Najteži takt:\u00a0{bar}',
  caughtCount: 'Pogođeno: {landed} od\u00a0{asked}',
  cleanest: 'Najčišći taktovi:\u00a0{from}-\u2060{to}',
  allOf: 'Pogođeno: {n} od\u00a0{n}',
  playBar: 'Sviraj {bar}.\u00a0takt',
  playAgain: 'Ponovi krug',
  addHand: select({
    left: 'Dodaj lijevu ruku',
    right: 'Dodaj desnu ruku',
  }),
  nothingMarked: 'Ništa se nije brojilo',
  pianoUnmarked: select({
    heard:
      'Nijedna tipka nije pritisnuta i nijedan ton nije stigao do\u00a0mikrofona.',
    shut: 'Nijedna tipka nije pritisnuta, ni ovdje ni na\u00a0klavijaturi.',
  }),
  guitarUnmarked: select({
    heard: 'Nijedan ton nije stigao do\u00a0mikrofona.',
    shut: 'Soba nije slušala.',
  }),

  // ── The options: a sheet behind the gear ──
  practice: 'Vježbanje',
  songSpeed: 'Brzina',
  hearMine: 'Pusti moju traku',
  onlyInEars: 'Samo na slušalicama dok soba\u00a0sluša',
  hands: 'Ruke',
  part: 'Traka',
  change: 'Promijeni',
  cable: 'Klavijatura s\u00a0kabelom',
  connect: 'Poveži',
  pickerSheet: 'Odaberi sobu',
  yourRoom: 'Tvoja soba',
  pickerCaption: 'Soba je slika iza tvojih\u00a0skladbi.',
  picked: 'Odabrana soba: {room}.',
} satisfies Translation<InstrumentRoomsMessages>)
