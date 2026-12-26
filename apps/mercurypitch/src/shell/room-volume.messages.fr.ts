// ============================================================
// The room's volume hint, in French (fr-FR): "turn it up"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomVolumeMessages } from './room-volume.messages'

export const MESSAGES = registerCatalog('i18n:room-volume.fr', {
  silent: 'Volume à zéro. Monte le son.',
  low: 'Monte le son pour entendre les notes.',
} satisfies Translation<RoomVolumeMessages>)
