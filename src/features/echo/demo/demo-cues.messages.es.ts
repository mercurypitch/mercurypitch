// ============================================================
// The Echo demo's tooltips, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// "I" is Merc.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:echo-demo.es', {
  call: 'Primero canto yo la frase. Cada círculo es una nota.',
  early: 'Demasiado pronto. Espera a mi última nota.',
  flat: 'Por debajo, y su estrella no se enciende. Cántala un poco más aguda.',
  lands: 'En la nota: su estrella se enciende.',
  joins: 'Todas las notas afinadas. La frase se une al cielo.',
  score: 'Cada nota afinada cuenta.',
} satisfies Translation<EchoDemoMessages>)
