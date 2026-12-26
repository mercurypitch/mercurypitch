// ============================================================
// The Sing room, in Italian (it-IT): the room, its chips and its sheets
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// photograph behind the line is `la fotografia` where the text explains it,
// and `lo sfondo` on the slider, whose four stops agree with it.
//
// A microphone that is off is `spento`, one that the settings keep off is
// `disattivato`: the second is turned on in the settings, not in the room.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SingRoomMessages } from './sing-room.messages'

export const MESSAGES = registerCatalog('i18n:sing-room.it', {
  // ── The room at rest ──
  restTitle: 'Canticchia. La\u00a0linea\u00a0sei\u00a0tu.',
  restBody:
    'Il microfono resta spento finché non tocchi\u00a0il\u00a0pulsante.',
  singNote: 'Canta una nota',
  continueMelody: 'Continua',

  // ── Before the microphone is asked for ──
  primingTitle: 'La tua voce diventa una\u00a0linea',
  primingBody:
    'Mercury Pitch ti ascolta mentre canti e disegna la tua intonazione sullo schermo. Solo tu puoi sentire la tua\u00a0voce.',
  primingContinue: 'Continua',
  primingArt:
    'Illustrazione: una linea grigia a puntini si sveglia e diventa la linea colorata di una voce, che sale verso destra',

  // ── The microphone refused ──
  deniedTitle:
    'Il microfono è disattivato, quindi questa linea è una demo, non\u00a0la\u00a0tua.',
  deniedBody:
    'Attiva il microfono nelle impostazioni e la linea diventa la tua. Ogni stanza si apre anche\u00a0senza.',
  openSettings: 'Apri le impostazioni',
  exploreRooms: 'Esplora le stanze',
  demoChip: 'Ecco che cosa vedresti',

  // ── The line, for a screen reader ──
  traceSilent:
    'La linea della tua voce, ferma in attesa della prima nota. Il microfono è spento.',
  traceDemo:
    'La linea di una voce, in una demo preregistrata. Il microfono è disattivato.',

  // ── The coach mark, once, under the pitch pill ──
  coachTitle: 'La tua nota',
  coachBody:
    'Lo scarto dalla nota, in\u00a0cent. Tocca e vedi le tue esecuzioni.',

  // ── The chips ──
  noVoice: 'Nessuna voce rilevata',
  // They agree with `la nota`.
  pitchWords: select({
    in: 'intonata',
    flat: 'calante di {cents}',
    sharp: 'crescente di {cents}',
  }),
  heard: '{note}, {words}',
  pill: '{note}, {cents}. {heard}. Tocca per vedere le tue esecuzioni',
  // A mode is masculine, and every other one is `la scala`.
  keyName: select({
    major: '{key} maggiore',
    'natural-minor': '{key} minore naturale',
    'harmonic-minor': '{key} minore armonica',
    'melodic-minor': '{key} minore melodica',
    dorian: '{key} dorico',
    phrygian: '{key} frigio',
    lydian: '{key} lidio',
    mixolydian: '{key} misolidio',
    locrian: '{key} locrio',
    'pentatonic-major': '{key} pentatonica maggiore',
    'pentatonic-minor': '{key} pentatonica minore',
    blues: '{key} blues',
    chromatic: '{key} cromatica',
  }),
  ownScale: '{key} {scale}',
  keyChip: 'Tonalità: {key}. Tocca per cambiarla',
  listening: 'Microfono acceso',
  paused: 'In pausa',
  micOff: 'Microfono spento',
  micListening: 'Microfono acceso. Tocca per spegnerlo',
  micOffListen: 'Microfono spento. Tocca per riaccenderlo',
  micOffStart: 'Microfono spento. Tocca per cantare una nota',
  songChip: 'Melodia: {song}. Tocca per scegliere che cosa farne',

  // ── The melody's sheet, from its chip ──
  songSheet: 'La melodia caricata',
  theMelody: 'La melodia',
  pickSong: 'Scegli una canzone',
  playAgain: 'Riproduci di nuovo',
  changeSong: 'Cambia canzone',
  // Out of the room: the melody stays in the library.
  removeSong: 'Rimuovi',

  // ── The room's sheet, from the room's name at the top ──
  pickerSheet: 'Scegli la tua stanza per il canto',
  pickerTitle: 'La tua stanza',
  pickerCaption:
    'La stanza è la fotografia dietro la tua linea. La tua scelta resta su questo\u00a0dispositivo.',
  picked: 'Stanza scelta: {room}.',
  glassTip: 'Quanto si vede dello sfondo dietro la linea',
  glass: 'Presenza dello sfondo',
  glassStop: select({
    focused: 'Discreto',
    soft: 'Tenue',
    clear: 'Nitido',
    open: 'Pieno',
  }),
  glassValue: '{stop} · presenza dello sfondo: {percent}%',
  glassNote:
    'Alleggerisce i veli sulla fotografia. La linea che canti resta luminosa come\u00a0prima.',
} satisfies Translation<SingRoomMessages>)
