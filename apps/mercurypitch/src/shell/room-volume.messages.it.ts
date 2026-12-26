// ============================================================
// The room's volume hint, in Italian (it-IT): "turn it up"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomVolumeMessages } from './room-volume.messages'

export const MESSAGES = registerCatalog('i18n:room-volume.it', {
  silent: 'Il volume è a zero. Alzalo.',
  low: 'Alza il volume per sentire le\u00a0note.',
} satisfies Translation<RoomVolumeMessages>)
