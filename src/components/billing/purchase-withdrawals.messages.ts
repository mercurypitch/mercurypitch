// ============================================================
// Canceling a credit purchase, the messages
// ============================================================
//
// TRANSLATOR NOTE. LEGAL, every line of it. Who buys online in the EU may
// change their mind within 14 days. In Settings, Credits a panel lists the
// packs of credits that can still be canceled and what comes back for each,
// takes the cancellation, and says that it arrived and where the refund
// stands. Say what the English says, nothing more and nothing less. A lawyer
// reads your version before it is switched on.
//
// Three texts of the panel are not here: the link on a pack ("Withdraw from
// contract here"), the button that sends it ("Confirm withdrawal") and the
// line that says it arrived ("We've received your cancellation"). They are
// the lawyer's own (workers/db-worker/src/withdrawal-wording.ts) and stay in
// English until that file has them in another language.
//
//   pack           a number of credits, bought for one price. {pack} is what
//                  it is called ("Starter"), the same in every language
//   to cancel      to give a purchase back: the credits go, and the money
//                  comes back
//   to refund      to send back what was paid, the way it came
//   unused credit  one that no song was separated with yet
//   bonus credit   came on top of a pack, for nothing
//
// {money} is a sum ("€5.00") and {day} a day with its year ("3 November
// 2026").

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  title: 'Cancel a credit purchase',

  // ── The packs that can be canceled ──
  // What the right is, over the list. The second is said where every pack in
  // it was bought with the buyer's word that the credits may be used at once:
  // then the ones that were used are paid for.
  canCancel: 'You can cancel a pack within 14 days of buying it.',
  canCancelUnused:
    "You can cancel a pack within 14 days of buying it and get back the price of the credits you haven't used.",
  // A pack in the list: its name and the day, and small under it `unused` and
  // `refundUntil`. {n} is how many credits are unused, of the {paid} that
  // were bought.
  pack: '{pack} pack, bought {day}',
  unused: plural({ other: '{n} of {paid} credits unused.' }),
  // What comes back, and the last day to cancel it.
  refundUntil: select({
    sum: 'Refund {money}, until {day}.',
    whole: 'Refund {money}, the whole price, until {day}.',
    rest: "Refund {money}, what's left after an earlier refund, until {day}.",
    // Where the page does not know the sum.
    price: 'Refund the price, less any earlier refund, until {day}.',
    unused: 'Refund the price of those credits, until {day}.',
  }),

  // ── The form ──
  // The labels over its three fields, and what stands in the second, where a
  // pack is chosen. Until it is opened, that field shows the first 39 letters
  // or so on a phone: let the pack's name be among them.
  name: 'Your name',
  purchase: 'Purchase',
  option: plural({
    one: '{pack} pack, {n} credit, bought {day}',
    other: '{pack} pack, {n} credits, bought {day}',
  }),
  email: 'Email for the confirmation',
  // What the button does, said before it. The five say the same refund as
  // `refundUntil` does.
  willRefund: select({
    sum: "We'll refund {money} to the card or account you paid with.",
    whole:
      "We'll refund {money}, the whole price, to the card or account you paid with.",
    rest: "We'll refund {money}, what's left after an earlier refund, to the card or account you paid with.",
    price:
      "We'll refund the price, less any earlier refund, to the card or account you paid with.",
    unused:
      "We'll refund the price of those credits to the card or account you paid with.",
  }),
  // The same where credits leave the balance too. {taken} is `takenUnused`,
  // `takenBonus`, or the two in `takenBoth`, and each is said here alone, so
  // give it the form your sentence needs.
  willTake: select({
    sum: "We'll take {taken} off your balance and refund {money} to the card or account you paid with.",
    whole:
      "We'll take {taken} off your balance and refund {money}, the whole price, to the card or account you paid with.",
    rest: "We'll take {taken} off your balance and refund {money}, what's left after an earlier refund, to the card or account you paid with.",
    price:
      "We'll take {taken} off your balance and refund the price, less any earlier refund, to the card or account you paid with.",
    unused:
      "We'll take {taken} off your balance and refund the price of those credits to the card or account you paid with.",
  }),
  takenUnused: plural({
    one: 'the {n} unused credit',
    other: 'the {n} unused credits',
  }),
  takenBonus: plural({
    one: 'the {n} bonus credit that came with it',
    other: 'the {n} bonus credits that came with it',
  }),
  takenBoth: '{unused} and {bonus}',
  // The button that closes the form and cancels nothing.
  keep: 'Keep my purchase',
  // It did not go, and nobody said why.
  notSent: "We couldn't send it. Try again.",

  // ── Once it is canceled ──
  // Whether the email that confirms it went. {email} is an address.
  mail: select({
    sent: "We've sent a confirmation to {email}.",
    waiting:
      "Your confirmation email to {email} hasn't gone out yet. We'll keep trying.",
    failed:
      "We couldn't email this confirmation to {email}. Your cancellation still counts, and we'll contact you about it.",
  }),
  // Where the refund stands.
  refund: select({
    // It is on its way. The two after it are for a sum the page does not
    // know: of the whole price, and of the credits that were not used.
    started:
      "We've started a refund of {money} to the card or account you paid with.",
    startedPrice:
      "We've started a refund of what you paid, less any earlier refund, to the card or account you paid with.",
    startedUnused:
      "We've started a refund of what you paid to the card or account you paid with.",
    // It has gone back. The second is for a sum the page does not know.
    done: '{money} refunded to the card or account you paid with.',
    doneUnnamed: 'Your refund refunded to the card or account you paid with.',
    none: 'There was nothing left to refund.',
    // It is still to come, by the last day the law gives us.
    owed: "We'll refund {money} within 14 days.",
    owedPrice:
      "We'll refund what you paid, less any earlier refund, within 14 days.",
    owedUnused: "We'll refund what you paid for those credits within 14 days.",
  }),
  // The list of what was canceled: its name to a screen reader, and a line
  // of it, with `refund` after it.
  history: 'Cancelled purchases',
  cancelled: '{pack} pack cancelled on {day}.',
} as const

export type PurchaseWithdrawalsMessages = typeof EN

export const PURCHASE_WITHDRAWALS = /* @__PURE__ */ defineCopy(
  'i18n:purchase-withdrawals',
  EN,
)
