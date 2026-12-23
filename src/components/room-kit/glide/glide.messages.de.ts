// ============================================================
// The glide rooms' shared words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlideMessages } from './glide.messages'

export const MESSAGES = registerCatalog('i18n:glide.de', {
  newBest: 'Neuer Bestwert',
  bestPct: 'Bestwert {best}\u00a0%',
  litLine: '{pct}\u00a0% leuchten',
} satisfies Translation<GlideMessages>)
