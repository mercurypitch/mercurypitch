// ============================================================
// The rooms alley with three doors, in Italian (it-IT): its welcome's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). Alike
// to `subline` in alley.messages.it.ts, with the no-break space that keeps the
// Ear Lab's name on one line.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyThreeDoorsMessages } from './alley-three-doors.messages'

export const MESSAGES = registerCatalog('i18n:alley-three-doors.it', {
  subline: 'Aperto stasera: Canto, Karaoke e Ear\u00a0Lab.',
} satisfies Translation<AlleyThreeDoorsMessages>)
