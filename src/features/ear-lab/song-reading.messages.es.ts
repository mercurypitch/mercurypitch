// ============================================================
// A song being read for the Ear Lab, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A landing is a `nota larga`, a root motion a `cambio de fundamental`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongReadingMessages } from './song-reading.messages'

export const MESSAGES = registerCatalog('i18n:ear-song-reading.es', {
  // ── What the reading is doing now ──
  step: select({
    vocal: 'abriendo la voz',
    instrumental: 'abriendo la instrumental',
    bass: 'abriendo el bajo',
    stems: 'abriendo las pistas',
    notes: 'escuchando la voz',
    chords: 'sacando los acordes',
  }),

  // ── What it found, counted ──
  landings: plural({
    one: '{n} nota larga',
    many: '{n} de notas largas',
    other: '{n} notas largas',
  }),
  phrases: plural({
    one: '{n} frase',
    many: '{n} de frases',
    other: '{n} frases',
  }),
  rootMotions: plural({
    one: '{n} cambio de fundamental',
    many: '{n} de cambios de fundamental',
    other: '{n} cambios de fundamental',
  }),

  // ── Why it could not be read ──
  noStems: 'Esta canción aún no tiene separadas la voz y la instrumental.',
  unreachable:
    'No se ha podido cargar la canción. Comprueba la conexión y vuelve a abrir esta página.',
  unreadable: 'No se ha podido analizar la canción.',

  // ── The song ──
  unnamed: 'Canción {id}',
} satisfies Translation<SongReadingMessages>)
