// ============================================================
// Long note's demo, in Italian (it-IT): its tooltips and its own words
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Most tooltips stand beside the lantern, 75 to 105 px wide on a phone
// 360 px wide, so no two words are held together that would not fit there.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:long-note-demo.it', {
  // ── The tooltips, in the order they come ──
  // Without `questa`, which would stand alone on the first row.
  lineYours: 'La linea è la tua nota: {note}.',
  lineNote: 'La linea è la nota: {note}.',
  stops: 'Fuori dalla linea, la luce non sale più.',
  breath: 'Se respiri, la nota finisce.',
  fills: 'Resta sulla linea e la luce continua a\u00a0salire.',
  twelve: '12\u00a0secondi sulla linea riempiono mezza lanterna.',
  steady: 'Poi, più la nota è stabile, più la cima si riempie.',
  score: 'Una nota più stabile vale di\u00a0più.',

  // ── The room's own words beside the demo kit's ──
  fast: '4×',
  fastLabel: 'Quattro volte più veloce',
  micHint: 'Tocca il microfono, poi tieni la tua nota.',
} satisfies Translation<LongNoteDemoMessages>)
