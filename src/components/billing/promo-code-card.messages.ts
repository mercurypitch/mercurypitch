// ============================================================
// Settings, Credits: the promo codes, the messages
// ============================================================
//
// TRANSLATOR NOTE. A promo code is a word that somebody was given, and it is
// worth free credits. One credit pays our server for one song that it
// separates into the voice and the band. Now and then a code is on offer to
// everybody: then a card names what it gives, with a button that claims it.
//
//   to claim       to take the gift that is on offer
//   to redeem      to type a code and get what it is worth
//   song           taking one song apart. Who has no account yet has not met
//   separation     credits, so the gift is counted in these for them, and in
//                  credits for everybody else
//   Cloud GPU      the name of our server's way to do it
//
// A long song takes more than one credit, so any number above one is "up
// to" that many songs.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  title: 'Promo Codes',
  // A picture that leads to our page on Product Hunt: its tip, and what it
  // shows.
  productHunt: 'MercuryPitch on Product Hunt',

  // ── The line under the title ──
  lead: 'Redeem a promotional code for cloud vocal separation credits.',
  // While a gift is on offer: for who has an account, and for who has none.
  leadGift: plural({
    one: 'Claim {n} free credit for separating songs on the Cloud GPU, or redeem a code you were given.',
    other:
      'Claim {n} free credits for separating songs on the Cloud GPU, or redeem a code you were given.',
  }),
  leadGiftVisitor: plural({
    one: 'Claim {n} free song separation on the Cloud GPU, or redeem a code you were given.',
    other:
      'Claim up to {n} free song separations on the Cloud GPU, or redeem a code you were given.',
  }),

  // ── For who has no account ──
  accountTitle: 'Account Required',
  // One of these, and after it the link that opens the window.
  accountFirst:
    'Create a free account and verify your email to redeem promo codes.',
  accountForGift: plural({
    one: 'Create a free account and verify your email to claim {n} free song separation.',
    other:
      'Create a free account and verify your email to claim up to {n} free song separations.',
  }),
  signUpOrIn: 'Sign up or log in',

  // ── For who has not opened the link in our email yet ──
  confirmTitle: 'Email Verification Required',
  // After it the link, which sends that email again. While it goes out it
  // reads `sending` in verify-email.messages.ts.
  confirmFirst:
    'Please verify your email address before redeeming promo codes.',
  resend: 'Resend verification link',
  // In the corner of the page: it went, or it did not and nobody said why.
  resent: 'Verification email sent! Check your inbox.',
  notResent: 'Failed to send verification email',

  // ── The gift on offer ──
  // What it is, what that buys, and the button.
  gift: plural({ one: '{n} free credit', other: '{n} free credits' }),
  giftBuys: plural({
    one: '{n} song separation on the Cloud GPU',
    other: 'Up to {n} song separations on the Cloud GPU',
  }),
  claim: plural({
    one: 'Claim {n} free credit',
    other: 'Claim {n} free credits',
  }),
  claiming: 'Claiming…',
  // In the button's place, once it is theirs. {day} is short: "9 Oct".
  claimed: 'Claimed',
  claimedOn: 'Claimed on {day}',

  // ── A code to type ──
  // The field's name to a screen reader, and the words in it while it is
  // empty.
  code: 'Promo code',
  codeHint: 'Enter promo code',
  redeem: 'Redeem',
  redeeming: 'Redeeming…',

  // ── What came of it ──
  // Under the field. {code} is the code.
  empty: 'Please enter a promo code.',
  redeemed: plural({
    one: 'Promo code {code} redeemed! +{n} free credit added.',
    other: 'Promo code {code} redeemed! +{n} free credits added.',
  }),
  // The same in the corner of the page.
  added: plural({
    one: '+{n} free credit added to your account!',
    other: '+{n} free credits added to your account!',
  }),
  // It did not work, and nobody said why.
  notRedeemed: 'Failed to redeem promo code',
} as const

export type PromoCodeCardMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 by
 * 844:
 *
 *   codeHint   in the empty field: 171 px of Inter 400 at 13.44 px (7.06 px a
 *              character). On a phone of 320 px it has 101, and the English
 *              loses its last letter there
 *   claim, claiming
 *              the button: 254 px of 600 (6.56)
 *   redeeming  the button beside the field, which never wraps: 134 px of 600,
 *              or 17 letters. On a phone of 320 px it has 64, and the English
 *              goes 22 px past the row, for as long as the code is on its way
 *   redeem     the same button, most of the time. So it is measured on that
 *              phone: 64 px, or nine letters
 */
const BUDGETS = {
  codeHint: 24,
  redeem: 9,
  redeeming: 17,
  claim: 38,
  claiming: 38,
} as const

export const PROMO_CODE_CARD = /* @__PURE__ */ defineCopy(
  'i18n:promo-code-card',
  EN,
  {},
  { budgets: BUDGETS },
)
