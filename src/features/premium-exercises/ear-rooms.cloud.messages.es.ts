// ============================================================
// The Ear rooms with Cloud, in Spanish (es-ES): the Premium tag
// ============================================================
//
// Premium is a tier's name, written the same in Spanish.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarRoomsCloudMessages } from './ear-rooms.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-rooms-cloud.es',
  { premium: 'Premium' } satisfies Translation<EarRoomsCloudMessages>,
  { sameAsEnglish: ['premium'] },
)
