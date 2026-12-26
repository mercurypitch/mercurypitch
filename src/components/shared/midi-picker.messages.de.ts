// ============================================================
// The MIDI song pickers, in German (de-DE): the song bar, its list, tracks
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). To
// score is `werten`, to hear `hören`, and a drum's hit `der Schlag`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerMessages } from './midi-picker.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker.de', {
  // ── The song bar ──
  chooseSong: 'Song oder Melodie wählen',
  mixerToggle: 'Mixer ein- oder ausblenden',
  tracks: 'Spuren',
  importTitle: 'MIDI-Datei importieren (oder auf diesen Bildschirm ziehen)',
  importMidi: 'MIDI importieren',

  // ── The track dock: each track's buttons, by their tips ──
  setScored: 'Spur „{track}“ werten',
  scored: 'Diese Spur läuft und wird gewertet',
  drumNoScore:
    'Die Schlagzeugspur bleibt erhalten; in dieser Tonhöhenansicht lässt sie sich nicht werten',
  showNotes: 'Noten der Spur einblenden',
  hideNotes: 'Noten der Spur ausblenden',
  scoredVisible: 'Die gewertete Spur ist immer zu sehen',
  drumHits:
    'Die Schläge des Schlagzeugs bleiben erhalten, sind in dieser Tonhöhenansicht aber nicht zu sehen',
  muteAudio: 'Spur stummschalten',
  unmuteAudio: 'Spur wieder einschalten',
  scoredAudio: 'Die gewertete Spur lässt sich nicht stummschalten',
  drumPlayback:
    'In dieser Tonhöhenansicht lässt sich das Schlagzeug nicht abspielen',

  // ── The list of songs ──
  selectSong: 'Wähle einen Song',
  close: 'Schließen',
  imported: 'Importierte MIDI-Dateien',
  library: 'Bibliothek',
  songTracks: plural({ one: '{n} Spur', other: '{n} Spuren' }),
  notes: plural({ one: '{n} Note', other: '{n} Noten' }),
  tempo: '{bpm}\u00a0BPM',
  songFacts: '{tracks} · {notes} · {tempo}',
  melodyFacts: '{notes} · {tempo} · {key}',
  chooseTracks: 'Spuren zum Werten und Hören wählen',
  removeSong: 'Importierten Song löschen',

  // ── The track picker ──
  chooseTracksFor: 'Spuren wählen: {song}',
  explained: '{word}: {what}',
  score: 'Werten',
  scoreSing: 'die Spur, zu der du singst',
  scorePlay: 'die Spur, zu der du spielst (die fallenden Noten)',
  hear: 'Hören',
  hearBacking: 'läuft als Begleitung mit',
  drums: 'Schlagzeug',
  preserved: 'Bleibt erhalten',
  trackNotes: plural({
    one: '{instrument} · {n} Note',
    other: '{instrument} · {n} Noten',
  }),
  trackHits: plural({
    one: '{instrument} · {n} Schlag',
    other: '{instrument} · {n} Schläge',
  }),
  loadSong: 'Song laden',
} satisfies Translation<MidiPickerMessages>)
