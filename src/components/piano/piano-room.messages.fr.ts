// ============================================================
// The Piano room, in French (fr-FR): the page, its canvas and its options
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// options say what the Sing room's say (sing-options.messages.fr.ts), and the
// song list's words are midi-picker.messages.fr.ts's. A song is `le morceau`
// here, and `la chanson` in that list, which the Sing room shares.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PianoRoomMessages } from './piano-room.messages'

export const MESSAGES = registerCatalog('i18n:piano-room.fr', {
  // ── The two chips over the notes, on a phone ──
  tempoChip: '{bpm}\u00a0BPM · {zoom}\u00a0%',
  tempoChipName: 'Options de tempo et de lecture',
  chooseSong: 'Choisir un morceau',
  pickSong: 'Choisir un morceau',

  // ── The buttons under the notes, on a phone ──
  startMic: 'Activer le micro',
  singNotes: 'Chanter les notes',
  stopMic: 'Désactiver le micro',
  labels: 'Noms',
  options: 'Options d’entraînement',

  // ── The options sheet: headings, and rows with a control on the right ──
  playback: 'Lecture',
  tempo: 'Tempo {bpm}\u00a0BPM',
  speed: 'Vitesse',
  playMode: 'Mode de lecture',
  once: 'Une fois',
  repeat: 'En boucle',
  cycles: 'Passages ({cycle}/{cycles})',
  // Each press takes one off, or adds one.
  fewerCycles: 'Un passage de moins',
  moreCycles: 'Un passage de plus',
  volume: 'Volume {volume}\u00a0%',
  display: 'Affichage',
  noteLabels: 'Nom des notes',
  zoom: 'Zoom {zoom}\u00a0%',
  input: 'Entrée',
  midiKeyboard: 'Clavier MIDI',
  midiInput: 'Entrée MIDI',

  // ── The track picker, opened from the phone ──
  scoreHint: 'la piste que tu joues',

  // ── The page on a wider screen ──
  // `Guide de piano` would be a book about the instrument.
  guide: 'Piano guidé',
  dropMidi: 'Dépose le fichier MIDI pour le charger',
  dropNotMidi: 'Dépose ici un fichier .mid ou .midi pour le\u00a0charger.',
  preparingNotation: 'Préparation de la partition…',

  // ── Drawn over the falling notes ──
  selectSong: 'Choisis un morceau pour t’entraîner',
  score: 'Score {score}',
  combo: 'Combo ×{combo}\u00a0!',
  hits: '{hit}/{total}  {missed} à côté',
  getReady: 'Prépare-toi…',
  paused: 'En pause',
  bar: 'Mesure {bar}',

  // ── The canvas, for a screen reader ──
  canvas:
    'Piano où les notes tombent. Joue-les avec un clavier MIDI connecté ou avec les touches à l’écran.',
  activeKeys: plural({
    one: '{n}\u00a0touche enfoncée',
    many: '{n} de touches enfoncées',
    other: '{n}\u00a0touches enfoncées',
  }),

  // ── Two notices ──
  backingNotSaved:
    'Ton choix des pistes d’accompagnement vaut pour cette fois, mais il n’a pas pu être gardé.\u00a0Réessaie.',
  songNotRemoved:
    'Le morceau «\u00a0{song}\u00a0» n’a pas pu être supprimé.\u00a0Réessaie.',
} satisfies Translation<PianoRoomMessages>)
