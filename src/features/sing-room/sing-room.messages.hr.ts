// ============================================================
// The Sing room, in Croatian (hr-HR): the room, its chips and its sheets
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A major key takes a hyphen (`C-dur`), every other scale a space
// (`D dorski`, `A harmonijski mol`). The picture behind the line is a
// `pozadina`, so the slider's four stops agree with that word.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SingRoomMessages } from './sing-room.messages'

export const MESSAGES = registerCatalog('i18n:sing-room.hr', {
  // ── The room at rest ──
  restTitle: 'Pjevuši. Ta\u00a0linija\u00a0si\u00a0ti.',
  restBody: 'Mikrofon ostaje isključen dok ne dodirneš\u00a0gumb.',
  singNote: 'Otpjevaj ton',
  continueMelody: 'Nastavi',

  // ── Before the microphone is asked for ──
  primingTitle: 'Tvoj glas postaje\u00a0linija',
  primingBody:
    'Mercury Pitch te sluša dok pjevaš i na zaslonu crta visinu tvog tona. Nitko drugi te ne\u00a0čuje.',
  primingContinue: 'Nastavi',
  primingArt:
    'Ilustracija: siva točkasta linija budi se i postaje linija glasa u boji, koja raste udesno',

  // ── The microphone refused ──
  deniedTitle:
    'Mikrofon je isključen, pa ovo nije tvoja linija, nego\u00a0primjer.',
  deniedBody:
    'Uključi mikrofon u postavkama i linija postaje tvoja. Svaka soba se otvara i bez\u00a0njega.',
  openSettings: 'Otvori postavke',
  exploreRooms: 'Razgledaj sobe',
  demoChip: 'Ovako to izgleda dok\u00a0pjevaš',

  // ── The line, for a screen reader ──
  traceSilent: 'Prazna linija glasa čeka tvoj prvi ton. Mikrofon je isključen.',
  traceDemo:
    'Linija glasa iz primjera, snimljena unaprijed. Mikrofon je isključen.',

  // ── The coach mark, once, under the pitch pill ──
  coachTitle: 'Tvoj ton',
  coachBody: 'Koliko odstupa, u centima. Dodirni za svoje izvedbe.',

  // ── The chips ──
  noVoice: 'Ne čuje se glas',
  pitchWords: select({
    in: 'točno na tonu',
    flat: '{cents} prenisko',
    sharp: '{cents} previsoko',
  }),
  heard: '{note}, {words}',
  pill: '{note}, {cents}. {heard}. Dodirni za svoje izvedbe',
  keyName: select({
    major: '{key}-\u2060dur',
    'natural-minor': '{key} prirodni mol',
    'harmonic-minor': '{key} harmonijski mol',
    'melodic-minor': '{key} melodijski mol',
    dorian: '{key} dorski',
    phrygian: '{key} frigijski',
    lydian: '{key} lidijski',
    mixolydian: '{key} miksolidijski',
    locrian: '{key} lokrijski',
    'pentatonic-major': '{key} durska pentatonika',
    'pentatonic-minor': '{key} molska pentatonika',
    blues: '{key} blues',
    chromatic: '{key} kromatska',
  }),
  ownScale: '{key} {scale}',
  keyChip: 'Tonalitet: {key}. Dodirni za promjenu',
  listening: 'Mikrofon uključen',
  paused: 'Pauzirano',
  micOff: 'Mikrofon isključen',
  micListening: 'Mikrofon uključen. Dodirni da ga isključiš',
  micOffListen: 'Mikrofon isključen. Dodirni da ga opet uključiš',
  micOffStart: 'Mikrofon isključen. Dodirni i otpjevaj ton',
  songChip: 'Melodija: {song}. Dodirni za opcije',

  // ── The melody's sheet, from its chip ──
  songSheet: 'Učitana melodija',
  theMelody: 'Melodija',
  pickSong: 'Odaberi pjesmu',
  playAgain: 'Pusti ispočetka',
  changeSong: 'Promijeni pjesmu',
  removeSong: 'Ukloni',

  // ── The room's sheet, from the room's name at the top ──
  pickerSheet: 'Odaberi svoju sobu za pjevanje',
  pickerTitle: 'Tvoja soba',
  pickerCaption:
    'Soba je slika iza tvoje linije. Tvoj odabir ostaje na ovom\u00a0uređaju.',
  picked: 'Odabrana soba: {room}.',
  glassTip: 'Koliko se sobe vidi iza linije',
  glass: 'Vidljivost pozadine',
  glassStop: select({
    focused: 'Prigušena',
    soft: 'Blaga',
    clear: 'Jasna',
    open: 'Puna',
  }),
  glassValue: '{stop}, vidljivost pozadine {percent}\u00a0%',
  glassNote:
    'Stanjuje velove preko slike. Linija koju pjevaš ostaje jednako\u00a0svijetla.',
} satisfies Translation<SingRoomMessages>)
