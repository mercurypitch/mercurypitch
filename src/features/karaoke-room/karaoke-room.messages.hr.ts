// ============================================================
// The Karaoke room, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// title from the app stands behind `pjesma`, so that the sentence agrees with
// that word; a TV or a speaker stands behind a colon, in the nominative. The
// app writes `{label}` and `{value}` of `songsLeft`, whole.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRoomMessages } from './karaoke-room.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room.hr', {
  // ── The options: the sheet behind the gear ──
  options: 'Opcije sobe Karaoke',

  lyrics: 'Tekst pjesme',
  textSize: 'Veličina teksta',
  showNotes: 'Prikaži note iznad\u00a0teksta',
  hasNotes: 'Note ove pjesme su\u00a0spremne',
  readsNotes: 'Kad ovo uključiš, aplikacija ih traži u\u00a0vokalu',

  playing: 'Reprodukcija',
  playNext: 'Automatski pusti sljedeću\u00a0pjesmu',
  keyHint:
    'Prilagođava pjesmu tvom glasu. Dodirni broj za izvorni\u00a0tonalitet.',
  musicLevelHint: 'Dok pjevaš, podešava se gumbom sa\u00a0zvučnikom',
  resetMusic: 'Vrati glasnoću glazbe na 100\u00a0%',
  reset: 'Vrati',

  besideGear: 'Uz zupčanik',
  besideGearHint: 'Do jedne opcije jednim dodirom',
  pinned: select({
    none: 'Ništa',
    'lyrics-size': 'Veličina teksta',
    notes: 'Note iznad teksta',
    'play-next': 'Automatska reprodukcija',
  }),
  textSizeShown: 'Veličina teksta: {size}',
  songsLeft: '{label}: {value}',
  manageSongs: 'Uredi pjesme',
  manageSongsHint: 'Studio: tvoje grupe, playliste i\u00a0tekstovi',
  allSettings: 'Sve postavke',
  openAllSettings: 'Otvori sve postavke',
  open: 'Otvori',

  // ── The songs: the sheet the song’s title opens ──
  findBySinging: 'Pronađi pjevanjem',
  findBySingingHint: 'Otpjevaj dio pjesme i ona kreće od tog\u00a0mjesta',
  examples: 'Ogledne pjesme',
  examplesNote: select({
    phone: 'Dio aplikacije: sviraju i kad je telefon bez\u00a0interneta.',
    iPad: 'Dio aplikacije: sviraju i kad je iPad bez\u00a0interneta.',
    tablet: 'Dio aplikacije: sviraju i kad je tablet bez\u00a0interneta.',
  }),
  moreFor: 'Opcije za pjesmu „{title}”',
  removeFrom: select({
    phone: 'Izbriši s ovog telefona',
    iPad: 'Izbriši s ovog iPada',
    tablet: 'Izbriši s ovog tableta',
  }),
  untitledSong: 'Bez naslova',

  // ── The room’s pictures: the sheet the room’s name opens ──
  pickerSheet: 'Odaberi svoju sobu za karaoke',
  yourRoom: 'Tvoja soba',
  pickerCaption: select({
    phone:
      'Soba je slika iza tvojih pjesama. Tvoj odabir ostaje na ovom\u00a0telefonu.',
    iPad: 'Soba je slika iza tvojih pjesama. Tvoj odabir ostaje na ovom\u00a0iPadu.',
    tablet:
      'Soba je slika iza tvojih pjesama. Tvoj odabir ostaje na ovom\u00a0tabletu.',
  }),
  picked: 'Odabrana soba: {room}.',

  // ── A song that cannot come on the stage ──
  gone: select({
    phone: 'Pjesma „{title}” više nije na ovom\u00a0telefonu.',
    iPad: 'Pjesma „{title}” više nije na ovom\u00a0iPadu.',
    tablet: 'Pjesma „{title}” više nije na ovom\u00a0tabletu.',
  }),
  remove: 'Ukloni',
  unreadable: select({
    phone:
      'Pjesma „{title}” nije se otvorila na ovom telefonu. Pokušaj ponovo za koji\u00a0trenutak.',
    iPad: 'Pjesma „{title}” nije se otvorila na ovom iPadu. Pokušaj ponovo za koji\u00a0trenutak.',
    tablet:
      'Pjesma „{title}” nije se otvorila na ovom tabletu. Pokušaj ponovo za koji\u00a0trenutak.',
  }),

  // ── A song that stopped by itself ──
  stopped: 'Zvuk je stao.',
  stoppedOnAirPlay: 'Zvuk je išao preko značajke AirPlay i\u00a0stao.',
  stoppedOn:
    'Zvuk je išao preko značajke AirPlay i stao. Uređaj:\u00a0{receiver}.',
  hearItHere: select({
    phone:
      'Ako pjesmu želiš čuti ovdje, otvori Kontrolni centar i pod „AirPlay” odaberi ovaj\u00a0telefon.',
    iPad: 'Ako pjesmu želiš čuti ovdje, otvori Kontrolni centar i pod „AirPlay” odaberi ovaj\u00a0iPad.',
    tablet:
      'Ako pjesmu želiš čuti ovdje, otvori Kontrolni centar i pod „AirPlay” odaberi ovaj\u00a0tablet.',
  }),
  playAgain: 'Pusti ponovo',

  // ── A song that plays over AirPlay ──
  playingOnAirPlay: 'Pjesma svira preko značajke\u00a0AirPlay.',
  playingOn: 'Pjesma svira preko značajke AirPlay. Uređaj:\u00a0{receiver}.',
  lyricsStay: select({
    phone: 'Tekst ostaje na ovom\u00a0telefonu.',
    iPad: 'Tekst ostaje na ovom\u00a0iPadu.',
    tablet: 'Tekst ostaje na ovom\u00a0tabletu.',
  }),
  mirroring:
    'Ako pozornicu želiš na televizoru, otvori Kontrolni centar, dodirni „Zrcaljenje zaslona” pa odaberi svoj\u00a0televizor.',

  // ── The lock screen ──
  unknownArtist: 'Nepoznati izvođač',
} satisfies Translation<KaraokeRoomMessages>)
