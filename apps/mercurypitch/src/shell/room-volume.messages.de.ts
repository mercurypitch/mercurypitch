// ============================================================
// The room's volume hint, in German (de-DE): "turn it up"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomVolumeMessages } from './room-volume.messages'

export const MESSAGES = registerCatalog('i18n:room-volume.de', {
  silent: 'Der Ton ist aus. Mach lauter.',
  low: 'Mach lauter, um die Töne zu hören.',
} satisfies Translation<RoomVolumeMessages>)
