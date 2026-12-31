// ============================================================
// A passkey that did not work, the messages
// ============================================================
//
// TRANSLATOR NOTE. A passkey signs in with a face, a finger or the screen's
// lock, in a window of the browser's own. When that window comes back with
// nothing, the website says one of these, in red: under the sign-in form, in
// the strip over Home, and in Settings, where a passkey is made. Use the word
// Google and Apple use for a passkey in your language.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The visitor closed the browser's window, or left it open too long.
  cancelled: 'That was cancelled.',
  // Making a second passkey on the same device.
  already: 'This device already has a passkey for your account.',
  // The website is open at an address its passkeys are not for.
  address: 'Passkeys are not available on this address.',
  // The browser came back without one: from making it, and from signing in.
  none: select({
    created: 'No passkey was created',
    offered: 'No passkey was offered',
  }),
  // Nothing better is known.
  failed: 'That did not work.',
} as const

export type WebauthnMessages = typeof EN

export const WEBAUTHN = /* @__PURE__ */ defineCopy('i18n:webauthn', EN, {
  es: () => import('./webauthn.messages.es'),
  de: () => import('./webauthn.messages.de'),
  fr: () => import('./webauthn.messages.fr'),
  it: () => import('./webauthn.messages.it'),
  hr: () => import('./webauthn.messages.hr'),
})
