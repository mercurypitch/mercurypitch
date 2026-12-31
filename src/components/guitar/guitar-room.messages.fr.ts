// ============================================================
// The Guitar room, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A tab
// is `la tablature`, a part of it `la piste`, and a song `le morceau`, whose
// participle stands before a colon: `Chargé : …`. The song's own title takes
// no article.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarRoomMessages } from './guitar-room.messages'

export const MESSAGES = registerCatalog('i18n:guitar-room.fr', {
  // ── The song bar's own controls ──
  optionsName: 'Options de la guitare',
  optionsTip: 'Son, affichage, importation et appareils',
  sound: 'Son',
  soundName: 'Son de l’instrument',
  sounds: select({
    'guitar-acoustic': 'Acoustique',
    'guitar-electric': 'Électrique',
    bass: 'Basse',
  }),
  view: 'Affichage',
  viewName: 'Affichage du manche',
  views: select({
    interactive: 'Manche',
    hero: 'Entraînement',
    '3d': '3D',
  }),
  more: 'Plus',
  // They stand beside `Importer un MIDI` and its tip (midi-picker.messages
  // .fr.ts), and say the same.
  importGp: 'Importer un GP',
  importGpTip:
    'Importer une tablature Guitar\u00a0Pro (ou en déposer une sur cet écran)',
  gpTab: 'Tablature Guitar\u00a0Pro',
  import: 'Importer',
  devices: 'Appareils',
  devicesTip: 'Appareils d’entrée et de sortie audio',
  audioDevices: 'Appareils audio',
  open: 'Ouvrir',

  // ── The line under the song bar, for a Guitar Pro file ──
  loading: 'Chargement du fichier «\u00a0{file}\u00a0»…',
  loaded: 'Chargé\u00a0: {song} ({pitched})',
  loadedWithDrums: 'Chargé\u00a0: {song} ({pitched}\u00a0; {drums})',
  // No `de` at a million: the line has no room, and no tab so many parts.
  pitchedParts: plural({
    one: '{n}\u00a0piste de notes',
    many: '{n}\u00a0pistes de notes',
    other: '{n}\u00a0pistes de notes',
  }),
  drumParts: plural({
    one: '{n}\u00a0piste de batterie conservée',
    many: '{n} de pistes de batterie conservées',
    other: '{n}\u00a0pistes de batterie conservées',
  }),
  noTracks: 'Cette tablature n’a aucune piste à jouer.',
  failedBecause: 'Tablature non chargée\u00a0: {reason}',
  failed: 'La tablature n’a pas pu être chargée',
  pickedOther:
    'Ce fichier n’est pas une tablature. Ouvre un fichier Guitar\u00a0Pro ou MIDI (.mid).',

  // ── A file dragged onto the view ──
  dropToLoad: 'Dépose le fichier MIDI ou Guitar\u00a0Pro',
  dropOther:
    'Dépose ici un fichier MIDI (.mid) ou Guitar\u00a0Pro pour le\u00a0charger.',

  // ── The two buttons under a finished run's score ──
  playAgain: 'Recommencer',
  close: 'Fermer',

  // ── Drawn over the strings in the Practice view ──
  timing: select({
    perfect: 'PARFAIT',
    great: 'SUPER',
    good: 'BIEN',
    miss: 'MANQUÉ',
  }),
  getReady: 'PRÉPARE-TOI',
  paused: 'EN PAUSE',
  finished: 'TERMINÉ',
  score: 'Score {score}',
} satisfies Translation<GuitarRoomMessages>)
