// ============================================================
// The First note demo's tooltips, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:first-note-demo.it', {
  band: 'La canzone arriva fino all’entrata del canto e conta gli ultimi quattro battiti.',
  turn: 'Poi entra sulla prima nota del canto, ascoltando solo la band.',
  low: 'Questa entrata era un\u00a0tono sotto la prima nota del canto.',
  sings: 'La voce non ha mai trovato la nota. Ascolta: la canta Merc.',
  lands: 'La prima nota del canto, tenuta nella fascia di luce: trovata.',
} satisfies Translation<FirstNoteDemoMessages>)
