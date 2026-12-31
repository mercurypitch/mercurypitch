// ============================================================
// The Guitar room, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A tab
// is `la tablatura`, a part of it `la traccia`, and a song `il brano`, whose
// participle stands before a colon: `Caricato: …`. The timing words speak of
// `il colpo`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarRoomMessages } from './guitar-room.messages'

export const MESSAGES = registerCatalog('i18n:guitar-room.it', {
  // ── The song bar's own controls ──
  optionsName: 'Opzioni della chitarra',
  optionsTip: 'Suono, vista, importazione e dispositivi',
  sound: 'Suono',
  soundName: 'Suono dello strumento',
  sounds: select({
    'guitar-acoustic': 'Acustica',
    'guitar-electric': 'Elettrica',
    bass: 'Basso',
  }),
  view: 'Vista',
  viewName: 'Vista della tastiera',
  views: select({
    interactive: 'Tastiera',
    hero: 'Allenamento',
    '3d': '3D',
  }),
  more: 'Altro',
  // They stand beside `Importa un MIDI` and its tip (midi-picker.messages
  // .it.ts), and say the same.
  importGp: 'Importa un GP',
  importGpTip:
    'Importa una tablatura Guitar\u00a0Pro (o trascinane una su questo schermo)',
  gpTab: 'Tablatura Guitar\u00a0Pro',
  import: 'Importa',
  devices: 'Dispositivi',
  devicesTip: 'Dispositivi di ingresso e uscita audio',
  audioDevices: 'Dispositivi audio',
  open: 'Apri',

  // ── The line under the song bar, for a Guitar Pro file ──
  loading: 'Caricamento di “{file}”…',
  loaded: 'Caricato: {song} ({pitched})',
  loadedWithDrums: 'Caricato: {song} ({pitched}; {drums})',
  // No `di` at a million: the line has no room, and no tab so many parts.
  pitchedParts: plural({
    one: '{n}\u00a0traccia di note',
    many: '{n}\u00a0tracce di note',
    other: '{n}\u00a0tracce di note',
  }),
  drumParts: plural({
    one: '{n}\u00a0traccia di batteria resta nel brano',
    many: '{n}\u00a0di tracce di batteria restano nel brano',
    other: '{n}\u00a0tracce di batteria restano nel brano',
  }),
  noTracks: 'Questa tablatura non ha tracce da suonare.',
  failedBecause: 'Tablatura non caricata: {reason}',
  failed: 'La tablatura non si è caricata',
  pickedOther:
    'Questo file non è una tablatura. Apri un file Guitar\u00a0Pro o MIDI (.mid).',

  // ── A file dragged onto the view ──
  dropToLoad: 'Trascina qui il file MIDI o Guitar\u00a0Pro',
  dropOther:
    'Trascina qui un file MIDI (.mid) o Guitar\u00a0Pro per\u00a0aprirlo.',

  // ── The two buttons under a finished run's score ──
  playAgain: 'Ricomincia',
  close: 'Chiudi',

  // ── Drawn over the strings in the Practice view ──
  timing: select({
    perfect: 'PERFETTO',
    great: 'OTTIMO',
    good: 'BUONO',
    miss: 'MANCATO',
  }),
  getReady: 'PREPARATI',
  paused: 'IN PAUSA',
  finished: 'FINITO',
  score: 'Punti {score}',
} satisfies Translation<GuitarRoomMessages>)
