// ============================================================
// One song, in Italian (it-IT)
// ============================================================
//
// The rooms' names stay English, as everywhere (docs/i18n/glossary-it.md,
// section 2). The song's singer is `la voce`, and a note in tune is
// `intonata`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OneSongMessages } from './one-song.messages'

export const MESSAGES = registerCatalog('i18n:one-song.it', {
  label: 'Una canzone, stanza per stanza',

  // ── The bar at the top ──
  soundOn: 'Attiva l’audio',
  soundOff: 'Disattiva l’audio',
  rooms: 'Stanze',
  tab: select({
    sing: 'Canto',
    karaoke: 'Karaoke',
    piano: 'Piano',
    guitar: 'Chitarra',
    drums: 'Batteria',
    party: 'Festa',
    yours: 'Il tuo',
  }),

  // ── A room ──
  room: select({
    sing: 'Canto',
    karaoke: 'Karaoke Night',
    piano: 'Piano Night',
    guitar: 'Guitar Night',
    drums: 'Drum Night',
    party: 'Karaoke Party',
    yours: 'Il tuo brano',
  }),
  title: select({
    sing: 'Una sola parola: oh.',
    karaoke: 'Togli la voce.',
    piano: 'Tocca e\u00a0suona.',
    guitar: 'Suona le corde.',
    drums: 'Batti il ritmo.',
    party: 'Fatti applaudire.',
    yours: 'E ora il tuo brano.',
  }),
  karaokeDone: 'Il palco è\u00a0tuo.',
  instruments: 'Cosa suoni',
  toInstruments: 'Piano, chitarra o batteria',
  afterCookies: 'Rispondi alla domanda sui cookie e la canzone comincia.',

  // ── Sing ──
  turnOn: 'Accendi il microfono',
  opening: 'In attesa del microfono',
  listening: 'Canta. Merc ti ascolta.',
  turnOff: 'Spegni il microfono',
  off: 'Spegni',
  example: 'Ascolta un esempio',
  endExample: 'Ferma l’esempio',
  exampleNote: 'Una voce di esempio.',
  micRefused: 'Il microfono è rimasto spento. Ascolta l’esempio.',
  micTaken: 'Un’altra scheda usa il microfono. Chiudila prima.',
  micSilent: 'Il tuo microfono non dà alcun suono. È\u00a0disattivato?',
  heard: 'Merc ti sente',
  notes: plural({
    one: '{n}\u00a0nota intonata',
    many: '{n}\u00a0note intonate',
    other: '{n}\u00a0note intonate',
  }),
  ringSwitch: 'Nessun suono? Disattiva la modalità silenziosa.',

  // ── Karaoke Night ──
  singer: 'Voce',
  singerVolume: 'Volume della voce',

  // ── Piano, guitar, drums ──
  surface: select({
    piano: 'Suona la nota successiva',
    guitar: 'Suona l’accordo',
    drums: 'Colpisci la grancassa',
  }),
  timing: select({
    on: 'A tempo',
    bitEarly: 'Un po’ in anticipo',
    early: 'In anticipo',
    bitLate: 'Un po’ in ritardo',
    late: 'In ritardo',
  }),

  // ── Karaoke Party ──
  song: 'Una parola',
  scan: 'Gli altri entrano così',
  guests: 'Ospiti di esempio',
  cheer: '{name} esulta',
  parts: 'Le parti del brano',
  part: select({
    voice: 'Voce',
    band: 'Band',
    drums: 'Batteria',
    bass: 'Basso',
    guitar: 'Chitarra',
    piano: 'Piano',
    rest: 'Il resto',
  }),
  free: 'Gratis',
  ways: 'Come si separa il tuo brano',
  way: select({
    here: 'Questo dispositivo',
    studio: 'Qualità da studio',
    parts: 'Band completa',
  }),
  wayDoes: select({
    here: 'Ogni brano che aggiungi, in voce e band.',
    studio: 'Voce e band, separate sui nostri server.',
    parts: 'Sei parti. Disattiva quella che suoni.',
  }),
  credits: plural({ one: '{n}\u00a0credito', other: '{n}\u00a0crediti' }),
  packs: 'I pacchetti di crediti',
  songs: plural({
    one: 'Fino a {n} brano. Paghi una volta.',
    other: 'Fino a {n} brani. Paghi una volta.',
  }),
  getCredits: '{credits} per {price}',
  addSong: 'Aggiungi un brano',
  ourSong: 'Nessun file? Canta il nostro esempio',
} satisfies Translation<OneSongMessages>)
