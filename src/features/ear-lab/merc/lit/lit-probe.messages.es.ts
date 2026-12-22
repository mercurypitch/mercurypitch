// ============================================================
// The glass orb's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LitProbeMessages } from './lit-probe.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-probe.es', {
  atRest: 'Una esfera de cristal sobre la escala',
  cadence: 'Una esfera de cristal, acorde {chord} de 4 de la cadencia',
  ringing: 'Una esfera de cristal; suena la nota',
  told: 'Una esfera de cristal sobre la escala: {degree}',
  home: 'casa',
} satisfies Translation<LitProbeMessages>)
