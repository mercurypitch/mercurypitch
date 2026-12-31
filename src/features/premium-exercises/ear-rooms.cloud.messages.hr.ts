// The Ear rooms with Cloud in Croatian (hr-HR): the Premium tag.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarRoomsCloudMessages } from './ear-rooms.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-rooms-cloud.hr',
  {
    premium: 'Premium',
  } satisfies Translation<EarRoomsCloudMessages>,
  { sameAsEnglish: ['premium'] },
)
