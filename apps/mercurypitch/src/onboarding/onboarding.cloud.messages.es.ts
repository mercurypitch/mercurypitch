// ============================================================
// The native onboarding with Cloud, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OnboardingCloudMessages } from './onboarding.cloud.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-cloud.es', {
  doorSongLine:
    'Una canción tuya sin la voz original, con la letra y tu tono en pantalla.',
} satisfies Translation<OnboardingCloudMessages>)
