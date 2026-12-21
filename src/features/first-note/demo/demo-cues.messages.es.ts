// ============================================================
// First note's demo, in Spanish (es-ES): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:first-note-demo.es', {
  band: 'La canción suena hasta donde entra la voz y cuenta los últimos cuatro tiempos.',
  turn: 'Luego entra en la primera nota de la voz, solo con la banda.',
  low: 'Ha entrado un grado por debajo de la primera nota.',
  sings: 'No ha llegado a la nota. Escucha: Merc la canta.',
  lands:
    'En la primera nota de la voz, y dentro de la franja de luz: ahí está.',
} satisfies Translation<FirstNoteDemoMessages>)
