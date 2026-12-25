// ============================================================
// The Guitar room, in German (de-DE): the page, the notes on the strings
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// tab's `Tabulatur von Guitar Pro` keeps the app's two words out of a
// compound.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarRoomMessages } from './guitar-room.messages'

export const MESSAGES = registerCatalog('i18n:guitar-room.de', {
  // ── The song bar's own controls ──
  optionsName: 'Gitarrenoptionen',
  optionsTip: 'Klang, Ansicht, Import und Geräte',
  sound: 'Klang',
  soundName: 'Klang des Instruments',
  sounds: select({
    'guitar-acoustic': 'Akustikgitarre',
    'guitar-electric': 'E-\u2060Gitarre',
    bass: 'Bass',
  }),
  view: 'Ansicht',
  viewName: 'Griffbrettansicht',
  views: select({
    interactive: 'Griffbrett',
    hero: 'Üben',
    '3d': '3D',
  }),
  more: 'Mehr',
  importGp: 'GP importieren',
  importGpTip:
    'Tabulatur von Guitar Pro importieren (oder auf diesen Bildschirm ziehen)',
  gpTab: 'Tabulatur von Guitar Pro',
  import: 'Importieren',
  devices: 'Geräte',
  devicesTip: 'Audiogeräte für Eingang und Ausgang',
  audioDevices: 'Audiogeräte',
  open: 'Öffnen',

  // ── The line under the song bar, for a Guitar Pro file ──
  loading: '{file} wird geladen\u00a0…',
  loaded: '{song} geladen ({pitched})',
  loadedWithDrums: '{song} geladen ({pitched}; {drums})',
  pitchedParts: plural({
    one: '{n} Spur mit Noten',
    other: '{n} Spuren mit Noten',
  }),
  drumParts: plural({
    one: '{n} Schlagzeugspur bleibt erhalten',
    other: '{n} Schlagzeugspuren bleiben erhalten',
  }),
  noTracks: 'In dieser Tabulatur gibt es keine spielbaren Spuren.',
  failedBecause: 'Tabulatur nicht geladen: {reason}',
  failed: 'Die Tabulatur konnte nicht geladen werden',
  pickedOther:
    'Das ist keine Tabulatur. Öffne eine Datei von Guitar Pro oder eine MIDI-Datei (.mid).',

  // ── A file dragged onto the view ──
  dropToLoad: 'MIDI oder Guitar Pro hier ablegen',
  dropOther:
    'Leg hier eine MIDI-Datei (.mid) oder eine Datei von Guitar Pro ab, um sie zu laden.',

  // ── The two buttons under a finished run's score ──
  playAgain: 'Noch mal spielen',
  close: 'Schließen',

  // ── Drawn over the strings in the Practice view ──
  timing: select({
    perfect: 'PERFEKT',
    great: 'SUPER',
    good: 'GUT',
    miss: 'DANEBEN',
  }),
  getReady: 'BEREITMACHEN',
  paused: 'PAUSIERT',
  finished: 'FERTIG',
  score: 'Punkte {score}',
} satisfies Translation<GuitarRoomMessages>)
