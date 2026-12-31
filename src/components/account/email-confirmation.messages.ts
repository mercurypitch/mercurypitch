// ============================================================
// Confirming the email in Settings, the messages
// ============================================================
//
// TRANSLATOR NOTE. In the website's Settings, on the account's page, for a
// singer whose email is not confirmed yet: a title, a line and a button that
// sends the email again. The strip at the top of the app asks for the same
// thing (verify-email.messages.ts), so use its words for confirming, for
// sending and for the inbox. The email itself is not the app's and stays in
// English.
//
// `{email}` in `text` is the singer's address, in bold.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // In capitals.
  title: 'Email confirmation',
  text: '{email} is not confirmed yet. The link is in the email we sent; if it never arrived, send a fresh one.',
  resend: 'Resend confirmation email',
  // In the button's place once it was sent, and beside the button when it was
  // not.
  sent: 'Sent. Check your inbox.',
  failed: 'That did not send. Try again in a moment.',
} as const

export type EmailConfirmationMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the web build
 * at 390 by 844: the title 350 px of Inter 600 at 11 px in capitals (7.12 px a
 * character), the button 320 px of Inter 400 at 13 px (6.42), and the line in
 * its place 350 px of Inter 400 at 12 px (5.93).
 */
const BUDGETS = {
  title: 49,
  resend: 49,
  sent: 59,
} as const

export const EMAIL_CONFIRMATION = /* @__PURE__ */ defineCopy(
  'i18n:email-confirmation',
  EN,
  {
    es: () => import('./email-confirmation.messages.es'),
    de: () => import('./email-confirmation.messages.de'),
    fr: () => import('./email-confirmation.messages.fr'),
    it: () => import('./email-confirmation.messages.it'),
    hr: () => import('./email-confirmation.messages.hr'),
  },
  { budgets: BUDGETS },
)
