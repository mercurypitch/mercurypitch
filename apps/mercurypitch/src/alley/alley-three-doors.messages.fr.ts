// ============================================================
// The rooms alley with three doors, in French (fr-FR): its welcome's line
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). Alike
// to `subline` in alley.messages.fr.ts, with the no-break space that keeps the
// Ear Lab's name on one line.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyThreeDoorsMessages } from './alley-three-doors.messages'

export const MESSAGES = registerCatalog('i18n:alley-three-doors.fr', {
  subline: 'Ouvert ce soir\u00a0: Chant, Karaoke et l’Ear\u00a0Lab.',
} satisfies Translation<AlleyThreeDoorsMessages>)
