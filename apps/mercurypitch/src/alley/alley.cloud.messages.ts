// ============================================================
// The rooms alley with Cloud, the messages: the Karaoke door's line
// ============================================================
//
// TRANSLATOR NOTE. Only a build with Mercury Pitch Cloud shows this: the
// line under the Karaoke door's name, where a singer can bring songs of
// their own. A build without Cloud says what its room does with the songs
// that come with the app instead (`karaokeLine` in alley.messages.ts).
//
// Read only where KARAOKE_IMPORT is on (alley-copy.ts), so a build without
// Cloud carries none of these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Two lines of the card under the door at most, as alley.messages.ts
  // measures its lines.
  karaokeLine: 'Sing your favorite songs.',
} as const

export type AlleyCloudMessages = typeof EN

export const ALLEY_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:alley-cloud',
  EN,
  {
    es: () => import('./alley.cloud.messages.es'),
    de: () => import('./alley.cloud.messages.de'),
    fr: () => import('./alley.cloud.messages.fr'),
    it: () => import('./alley.cloud.messages.it'),
    hr: () => import('./alley.cloud.messages.hr'),
  },
  { budgets: { karaokeLine: 60 } },
)
