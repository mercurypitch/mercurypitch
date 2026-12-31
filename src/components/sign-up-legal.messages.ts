// ============================================================
// What a new account accepts, the messages
// ============================================================
//
// TRANSLATOR NOTE. Small print under the buttons that can make an account.
// The two documents it links are in English, so a link's name says which
// document it is and promises no translation of it.

import { defineCopy } from '@/lib/i18n/copy'

// `\u00a0` is a space that no line breaks at.

const EN = {
  // The first stands under "Create account", the second under the buttons for
  // Google and Apple, which can make an account too. {terms} and {notice} are
  // links, named by the two keys after them, in the form these sentences need.
  creating:
    'By creating an account you accept our {terms}. Our {notice} explains what we keep and why.',
  continuing:
    'By continuing, you accept our {terms}. Our {notice} explains what we keep and why.',
  termsLink: 'Terms',
  noticeLink: 'Privacy\u00a0Notice',
} as const

export type SignUpLegalMessages = typeof EN

export const SIGN_UP_LEGAL = /* @__PURE__ */ defineCopy(
  'i18n:sign-up-legal',
  EN,
  {
    es: () => import('./sign-up-legal.messages.es'),
    de: () => import('./sign-up-legal.messages.de'),
    fr: () => import('./sign-up-legal.messages.fr'),
    it: () => import('./sign-up-legal.messages.it'),
    hr: () => import('./sign-up-legal.messages.hr'),
  },
)
