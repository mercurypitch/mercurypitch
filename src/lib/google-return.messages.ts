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
  // They changed their mind on Google's page. It was a choice and no fault.
  canceled: 'Google sign-in was canceled.',
  // They took too long there, or came back by an old page.
  expired:
    'Google sign-in failed: that sign-in link expired. Please try signing in again.',
  // Somebody else's way back was opened here: a link from a message, or
  // another browser's address.
  elsewhere:
    "Google sign-in failed: that sign-in didn't start in this browser, so it wasn't used. Sign in again from here.",
  // {reason} is a sentence of its own ("This account is suspended. ..."), or
  // a code of Google's that nobody can say better, such as "server_error".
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
