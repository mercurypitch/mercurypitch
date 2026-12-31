// ============================================================
// The room's volume hint, in Croatian (hr-HR): "turn it up"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomVolumeMessages } from './room-volume.messages'

export const MESSAGES = registerCatalog('i18n:room-volume.hr', {
  silent: 'Glasnoća je na nuli. Pojačaj zvuk.',
  low: 'Pojačaj zvuk da čuješ\u00a0tonove.',
} satisfies Translation<RoomVolumeMessages>)
