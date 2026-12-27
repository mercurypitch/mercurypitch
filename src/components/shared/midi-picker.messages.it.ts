// ============================================================
// The MIDI song pickers, in Italian (it-IT): the song bar, its list and tracks
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// Sing room picks its songs here too, so a song is `la canzone`, as the
// glossary has it for this list, also where the Piano opens it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerMessages } from './midi-picker.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker.it', {
  // ── The song bar ──
  chooseSong: 'Scegli una canzone o una melodia',
  // The dock has an eye and a loudspeaker for each track, and no volumes.
  mixerToggle: 'Mostra o nascondi le tracce',
  tracks: 'Tracce',
  importTitle: 'Importa un file MIDI (o trascinane uno su questo schermo)',
  importMidi: 'Importa un MIDI',

  // ── The track dock: each track's buttons, by their tips ──
  setScored: 'Scegli “{track}” come traccia valutata',
  scored: 'Traccia valutata in questo momento',
  drumNoScore:
    'La traccia di batteria resta nella canzone, ma la vista delle note non può valutarla',
  showNotes: 'Mostra le note della traccia',
  hideNotes: 'Nascondi le note della traccia',
  scoredVisible: 'La traccia valutata si vede sempre',
  drumHits:
    'I colpi della batteria restano nella canzone, ma la vista delle note non li mostra',
  muteAudio: 'Disattiva l’audio della traccia',
  unmuteAudio: 'Riattiva l’audio della traccia',
  scoredAudio: 'L’audio della traccia valutata non si può disattivare',
  drumPlayback: 'La vista delle note non può riprodurre la batteria',

  // ── The list of songs ──
  selectSong: 'Scegli una canzone',
  close: 'Chiudi',
  imported: 'MIDI importati',
  library: 'Libreria',
  songTracks: plural({
    one: '{n}\u00a0traccia',
    many: '{n}\u00a0di tracce',
    other: '{n}\u00a0tracce',
  }),
  notes: plural({
    one: '{n}\u00a0nota',
    many: '{n}\u00a0di note',
    other: '{n}\u00a0note',
  }),
  tempo: '{bpm}\u00a0BPM',
  songFacts: '{tracks} · {notes} · {tempo}',
  melodyFacts: '{notes} · {tempo} · {key}',
  chooseTracks: 'Scegli la traccia valutata e quelle da far sentire',
  // It is gone from the device, so not `Rimuovi`.
  removeSong: 'Elimina la canzone importata',

  // ── The track picker ──
  chooseTracksFor: 'Scegli le tracce: {song}',
  explained: '{word}: {what}',
  // The words on each track's two boxes. `Valuta` is also what a bank
  // changes, so the first speaks of the track. The second is an order to the
  // room: `Si sente` would be untrue of the scored track, whose box is empty.
  score: 'Valutata',
  scoreSing: 'la traccia che canti',
  scorePlay: 'la traccia che suoni (le note che cadono)',
  hear: 'Fai sentire',
  hearBacking: 'la traccia fa da accompagnamento',
  drums: 'Batteria',
  preserved: 'Conservata',
  trackNotes: plural({
    one: '{instrument} · {n}\u00a0nota',
    many: '{instrument} · {n}\u00a0di note',
    other: '{instrument} · {n}\u00a0note',
  }),
  trackHits: plural({
    one: '{instrument} · {n}\u00a0colpo',
    many: '{instrument} · {n}\u00a0di colpi',
    other: '{instrument} · {n}\u00a0colpi',
  }),
  loadSong: 'Carica la canzone',
} satisfies Translation<MidiPickerMessages>)
