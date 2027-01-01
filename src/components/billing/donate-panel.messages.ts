// ============================================================
// Settings, Credits: the donations, the messages
// ============================================================
//
// TRANSLATOR NOTE. Under the prices, for somebody who wants to give money and
// buy nothing. Each amount is a card with a button. Who gives is a supporter
// for a while and gets perks: small extras, such as a background picture or
// a mark beside the name. What an amount is called and which perks come with it
// comes from our server, the same in every language.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  title: 'Not here for credits? Support the work',
  // The Lab is a page of the website with tools that are still tried out.
  intro:
    'Core singing and practice tools stay free. Supporter status funds the work and adds optional backgrounds, recognition and early Lab access.',
  // In the place of the cards: while they load, and where there are none.
  loading: 'Loading support options…',
  comingSoon: 'Supporter tiers are coming soon.',

  // ── A card ──
  // In the place of the amount, where the giver names it.
  youChoose: 'You choose',
  // How long the perks last. {n} is a number of months, or of days where they
  // make no whole month. With "From" where the giver names the amount: who
  // gives more has them for longer.
  months: plural({ one: '{n} month of perks', other: '{n} months of perks' }),
  days: plural({ one: '{n} day of perks', other: '{n} days of perks' }),
  fromMonths: plural({
    one: 'From {n} month of perks',
    other: 'From {n} months of perks',
  }),
  fromDays: plural({
    one: 'From {n} day of perks',
    other: 'From {n} days of perks',
  }),
  // The button: give, make an account first, or nothing, for an account that
  // we made for a tester.
  donate: 'Donate',
  createAccount: 'Create an account',
  managed: 'Managed account',
  // The payment page did not open, and nobody said why.
  notStarted: 'Could not start the donation',
  // At the foot. "The other channels" are GitHub Sponsors and the like, which
  // stand over this line as links.
  onlyHere:
    'Supporter perks are applied automatically only for donations made here. The other channels cannot tell the app who you are.',
} as const

export type DonatePanelMessages = typeof EN

/**
 * The longest text the one tight slot holds, measured in the web build at 390
 * by 844: two cards stand side by side, and the button in each has 122 px of
 * Inter 600 at 12.8 px (6.25 px a character).
 */
const BUDGETS = {
  donate: 18,
  createAccount: 18,
  managed: 18,
} as const

export const DONATE_PANEL = /* @__PURE__ */ defineCopy(
  'i18n:donate-panel',
  EN,
  {},
  { budgets: BUDGETS },
)
