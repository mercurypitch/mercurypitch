// ============================================================
// The native onboarding with Cloud, the messages: a song of one's own
// ============================================================
//
// TRANSLATOR NOTE. Only a build with Mercury Pitch Cloud shows this: on the
// onboarding's last step, the line under "Sing karaoke", where a singer can
// bring songs they own. A build without Cloud says what its room does with
// the songs that come with the app instead (`doorSongLine` in
// onboarding.messages.ts).
//
// Read only where KARAOKE_IMPORT is on (onboarding-copy.ts), so a build
// without Cloud carries none of these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The song's voice is taken out, so the singer sings over the music; the
  // words follow the song, and the singer's pitch is drawn as they sing.
  doorSongLine:
    'Songs you own, the voice taken out, with the words and your pitch on screen.',
} as const

export type OnboardingCloudMessages = typeof EN

export const ONBOARDING_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:onboarding-cloud',
  EN,
  {
    es: () => import('./onboarding.cloud.messages.es'),
    de: () => import('./onboarding.cloud.messages.de'),
    fr: () => import('./onboarding.cloud.messages.fr'),
    it: () => import('./onboarding.cloud.messages.it'),
    hr: () => import('./onboarding.cloud.messages.hr'),
  },
)
