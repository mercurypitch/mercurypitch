// ============================================================
// The Guitar room, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A tab is a `tablatura` and a part of it a `pista`, as in the song list
// (midi-picker.messages.es.ts). A song is `Cargada`. The words over the
// strings are in capitals, as all of this view's are.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GuitarRoomMessages } from './guitar-room.messages'

export const MESSAGES = registerCatalog('i18n:guitar-room.es', {
  // ── The song bar's own controls ──
  optionsName: 'Opciones de la guitarra',
  optionsTip: 'Sonido, vista, importar y dispositivos',
  sound: 'Sonido',
  soundName: 'Sonido del instrumento',
  sounds: select({
    'guitar-acoustic': 'Acústica',
    'guitar-electric': 'Eléctrica',
    bass: 'Bajo',
  }),
  view: 'Vista',
  viewName: 'Vista del mástil',
  views: select({
    interactive: 'Mástil',
    hero: 'Práctica',
    '3d': '3D',
  }),
  more: 'Más',
  importGp: 'Importar GP',
  importGpTip:
    'Importar una tablatura de Guitar Pro (o arrástrala a esta pantalla)',
  gpTab: 'Tablatura de Guitar Pro',
  import: 'Importar',
  devices: 'Dispositivos',
  devicesTip: 'Dispositivos de entrada y salida de audio',
  audioDevices: 'Dispositivos de audio',
  open: 'Abrir',

  // ── The line under the song bar, for a Guitar Pro file ──
  loading: 'Cargando {file}…',
  loaded: 'Cargada: {song} ({pitched})',
  loadedWithDrums: 'Cargada: {song} ({pitched}; {drums})',
  // `many` would take `de`, which has no room here.
  pitchedParts: plural({
    one: '{n} pista con notas',
    many: '{n} pistas con notas',
    other: '{n} pistas con notas',
  }),
  drumParts: plural({
    one: '{n} pista de batería conservada',
    many: '{n} de pistas de batería conservadas',
    other: '{n} pistas de batería conservadas',
  }),
  drumsOnly: plural({
    one: 'Importada: {song}. {n} pista de batería conservada, que aquí no suena',
    many: 'Importada: {song}. {n} pistas de batería conservadas, que aquí no suenan',
    other:
      'Importada: {song}. {n} pistas de batería conservadas, que aquí no suenan',
  }),
  noTracks: 'Esta tablatura no tiene pistas que se puedan tocar.',
  failedBecause: 'No se ha cargado: {reason}',
  failed: 'No se ha podido cargar la tablatura',

  // ── A file dragged onto the view ──
  dropToLoad: 'Suelta el archivo MIDI o de Guitar Pro',
  dropOther:
    'Suelta aquí un archivo MIDI (.mid) o de Guitar Pro para cargarlo.',

  // ── The two buttons under a finished run's score ──
  playAgain: 'Tocar otra vez',
  close: 'Cerrar',

  // ── Drawn over the strings in the Practice view ──
  timing: select({
    perfect: 'PERFECTO',
    great: 'MUY BIEN',
    good: 'BIEN',
    miss: 'FALLO',
  }),
  getReady: 'PREPÁRATE',
  paused: 'EN PAUSA',
  finished: 'TERMINADA',
  score: 'Puntos {score}',
} satisfies Translation<GuitarRoomMessages>)
