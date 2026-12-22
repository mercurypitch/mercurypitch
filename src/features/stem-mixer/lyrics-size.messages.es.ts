// ============================================================
// How large the lyrics are: three sizes, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// Each is said of `el tamaño`, so it is masculine. `Medio`, as `Mediano` leaves
// no room for the row's label on a 320 px phone.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LyricsSizeMessages } from './lyrics-size.messages'

export const MESSAGES = registerCatalog('i18n:lyrics-size.es', {
  name: select({ smaller: 'Pequeño', current: 'Medio', bigger: 'Grande' }),
} satisfies Translation<LyricsSizeMessages>)
