// ============================================================
// Starting Google's sign-in, the messages
// ============================================================
//
// TRANSLATOR NOTE. The visitor pressed "Continue with Google" on the website,
// and Google's page never opened. The line stands in red where the button is:
// in the sign-in window, in the strip over Home and at Karaoke Night.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  unreachable: 'Could not reach Google sign-in. Try again.',
} as const

export type GoogleSignInMessages = typeof EN

export const GOOGLE_SIGN_IN = /* @__PURE__ */ defineCopy(
  'i18n:google-sign-in',
  EN,
  {
    es: () => import('./google-sign-in.messages.es'),
    de: () => import('./google-sign-in.messages.de'),
    fr: () => import('./google-sign-in.messages.fr'),
    it: () => import('./google-sign-in.messages.it'),
    hr: () => import('./google-sign-in.messages.hr'),
  },
)
