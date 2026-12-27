// ============================================================
// A song the app can finish again, in Italian (it-IT): Cloud's, on a song's
// card
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Three nouns meet on this card: `l’originale` (m), which is the file the
// singer brought, `la canzone` and `la scheda`. So the lines name each instead
// of a pronoun.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeStudioCloudMessages } from './karaoke-studio.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-studio-cloud.it', {
  interrupted: 'Interrotta. Riprova.',

  looking: 'Ricerca dell’originale…',
  lookingText:
    'L’originale viene conservato finché la canzone non è\u00a0pronta.',
  kept: 'L’originale c’è ancora',
  keptText:
    'Elabora di nuovo la canzone per completare le tracce\u00a0karaoke.',
  gone: 'L’originale non c’è più',
  goneText: 'Elimina questa scheda o importa di nuovo la\u00a0canzone.',
} satisfies Translation<KaraokeStudioCloudMessages>)
