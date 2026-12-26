// ============================================================
// The native onboarding with Cloud, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { OnboardingCloudMessages } from './onboarding.cloud.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-cloud.fr', {
  doorSongLine:
    'Tes chansons sans la voix d’origine, avec les paroles et la hauteur de ta voix à l’écran.',
} satisfies Translation<OnboardingCloudMessages>)
