// ============================================================
// The security check, the messages: when it cannot run
// ============================================================
//
// TRANSLATOR NOTE. Signing in and a few other forms ask the browser to pass
// a security check first (Cloudflare's Turnstile), which shows as a small
// box and usually passes by itself. These notes show under the form when
// it cannot: the browser cannot run it, it did not pass, or its box never
// loaded. "Signing in" is the singer signing in to their account.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The browser cannot run the check at all.
  unsupported:
    "This browser can't run the security check. Try another browser.",
  // The check ran and did not pass.
  failed: "The security check didn't go through. Close this and try again.",
  // The check's box never loaded.
  unavailable:
    'The verification widget could not load. An ad blocker or a strict network can cause this. Signing in may still fail until it is allowed.',
} as const

export type TurnstileMessages = typeof EN

export const TURNSTILE = /* @__PURE__ */ defineCopy('i18n:turnstile', EN, {
  es: () => import('./turnstile.messages.es'),
  de: () => import('./turnstile.messages.de'),
  fr: () => import('./turnstile.messages.fr'),
  it: () => import('./turnstile.messages.it'),
  hr: () => import('./turnstile.messages.hr'),
})
