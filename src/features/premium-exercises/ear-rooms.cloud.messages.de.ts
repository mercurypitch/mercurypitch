// ============================================================
// The Ear rooms with Cloud, in German (de-DE): the Premium tag
// ============================================================
//
// Premium is a tier's name, written the same in German.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarRoomsCloudMessages } from './ear-rooms.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-rooms-cloud.de',
  { premium: 'Premium' } satisfies Translation<EarRoomsCloudMessages>,
  { sameAsEnglish: ['premium'] },
)
