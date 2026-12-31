// ============================================================
// The alley with three doors, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyThreeDoorsMessages } from './alley-three-doors.messages'

export const MESSAGES = registerCatalog('i18n:alley-three-doors.hr', {
  // As the line with all five rooms begins (alley.messages.hr.ts).
  subline: 'Večeras otvoreno: Pjevanje, Karaoke i\u00a0Ear\u00a0Lab.',
} satisfies Translation<AlleyThreeDoorsMessages>)
