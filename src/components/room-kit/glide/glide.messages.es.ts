// ============================================================
// The glide rooms' shared words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A no-break space stands before every per cent sign.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlideMessages } from './glide.messages'

export const MESSAGES = registerCatalog('i18n:glide.es', {
  newBest: 'Nueva mejor marca',
  bestPct: 'Mejor: {best}\u00a0%',
  litLine: '{pct}\u00a0% iluminado',
} satisfies Translation<GlideMessages>)
