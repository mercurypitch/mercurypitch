// ============================================================
// The native onboarding with Cloud, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OnboardingCloudMessages } from './onboarding.cloud.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-cloud.it', {
  doorSongLine:
    'Le tue canzoni senza la voce originale, con il testo e la tua intonazione sullo schermo.',
} satisfies Translation<OnboardingCloudMessages>)
