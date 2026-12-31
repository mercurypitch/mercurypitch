// ============================================================
// Back from Google's sign-in, the messages
// ============================================================
//
// TRANSLATOR NOTE. The visitor signed in on Google's own page and is on the
// website again. One of these stands in the corner of the page for a few
// seconds.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  signedIn: 'Signed in with Google',
  // {reason} is the rest of the line, and starts with a small letter: "that
  // sign-in link expired. Please try signing in again."
  failed: 'Google sign-in failed: {reason}',
} as const

export type GoogleReturnMessages = typeof EN

export const GOOGLE_RETURN = /* @__PURE__ */ defineCopy(
  'i18n:google-return',
  EN,
  {
    es: () => import('./google-return.messages.es'),
    de: () => import('./google-return.messages.de'),
    fr: () => import('./google-return.messages.fr'),
    it: () => import('./google-return.messages.it'),
    hr: () => import('./google-return.messages.hr'),
  },
)
