// ============================================================
// The native onboarding with Cloud, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OnboardingCloudMessages } from './onboarding.cloud.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-cloud.de', {
  doorSongLine:
    'Deine Songs ohne Originalgesang, mit Text und deiner Tonhöhe im Bild.',
} satisfies Translation<OnboardingCloudMessages>)
