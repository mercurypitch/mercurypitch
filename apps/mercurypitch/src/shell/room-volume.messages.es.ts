// ============================================================
// The room's volume hint, in Spanish (es-ES)
// ============================================================

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomVolumeMessages } from './room-volume.messages'

export const MESSAGES = registerCatalog('i18n:room-volume.es', {
  silent: 'El volumen está a cero. Súbelo.',
  low: 'Sube el volumen para oír las notas.',
} satisfies Translation<RoomVolumeMessages>)
