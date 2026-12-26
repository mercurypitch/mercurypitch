// ============================================================
// The Ear rooms with Cloud, in Italian (it-IT): the Premium tag
// ============================================================
//
// Premium is a tier's name, written the same in Italian.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarRoomsCloudMessages } from './ear-rooms.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-rooms-cloud.it',
  { premium: 'Premium' } satisfies Translation<EarRoomsCloudMessages>,
  { sameAsEnglish: ['premium'] },
)
