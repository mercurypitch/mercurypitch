// ============================================================
// The alley with three doors, in Spanish (es-ES): its welcome's line
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyThreeDoorsMessages } from './alley-three-doors.messages'

export const MESSAGES = registerCatalog('i18n:alley-three-doors.es', {
  subline: 'Abiertas esta noche: Canto, Karaoke y Ear Lab.',
} satisfies Translation<AlleyThreeDoorsMessages>)
