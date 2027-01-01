// ============================================================
// Confirming the email, the messages: the nudge and what the link did
// ============================================================
//
// TRANSLATOR NOTE. On the website, a strip asks a singer who signed up
// with an email and a password to confirm the address: a link was sent to
// it, and Resend sends another. The email itself is not the app's and
// stays in English. Once the singer opens the link, a note at the bottom
// of the screen says how it went.
//
//   confirm        to prove the address is the singer's by opening the link
//                  in the email
//   Resend         the strip's button; `expired` names it
//
// `{email}` in `line` is the singer's address, in bold.
//
// A row in Settings sends the same email (email-confirmation.messages.ts) and
// reads `sending` here. The strip over Home for somebody who was here before
// (returning-sign-in.messages.ts) has a round button too, and reads `dismiss`.
//
// The button and what takes its place have room for so much (the budgets
// below); the line wraps.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  line: 'Confirm your email: we sent a link to {email}',
  // The button, while it sends, and once it has.
  resend: 'Resend',
  sending: 'Sending…',
  sent: 'Sent. Check your inbox',
  // The round button that hides the strip, and the tip over it.
  dismiss: 'Dismiss',
  dismissTip: 'Dismiss for this session',
  // After the link: it worked, it was too old, or it was no good.
  confirmed: 'Email confirmed. Your account is all set',
  expired: 'That confirmation link has expired. Use Resend to get a fresh one',
  invalid: 'That confirmation link is no longer valid',
  // Our servers refused it just now. The link itself is still good.
  confirmFailed: 'Your email is not confirmed yet. Open the link once more',
  // Resend did not go through, and nothing said why.
  resendFailed: 'Could not resend the email',
} as const

export type VerifyEmailMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in the web build at
 * 390 by 844: on a phone the strip's button is a line of its own, 318 px of
 * Inter 600 at 12.8 px (6.43 px a character). The button in Settings, for
 * `sending`, holds as many: 320 px of Inter 400 at 13 px (6.42).
 */
const BUDGETS = {
  resend: 49,
  sending: 49,
  sent: 49,
} as const

export const VERIFY_EMAIL = /* @__PURE__ */ defineCopy(
  'i18n:verify-email',
  EN,
  {
    es: () => import('./verify-email.messages.es'),
    de: () => import('./verify-email.messages.de'),
    fr: () => import('./verify-email.messages.fr'),
    it: () => import('./verify-email.messages.it'),
    hr: () => import('./verify-email.messages.hr'),
  },
  { budgets: BUDGETS },
)
