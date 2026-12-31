// ============================================================
// The onboarding with Cloud, in Croatian (hr-HR): a song of one's own
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OnboardingCloudMessages } from './onboarding.cloud.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-cloud.hr', {
  doorSongLine:
    'Tvoje pjesme bez izvornog vokala, s tekstom i visinom tvog tona na\u00a0zaslonu.',
} satisfies Translation<OnboardingCloudMessages>)
