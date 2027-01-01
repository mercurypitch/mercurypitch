// ============================================================
// Every state of canceling a credit purchase
// ============================================================
//
// The packs that can still be canceled, the form for one of them, what the
// answer says and where each refund stands. withdrawals-english.test.tsx
// holds each to its words and withdrawals-pseudo.test.tsx turns the language
// under it, and both go by these lists, so neither can leave out a case the
// other has. A pack's name comes from the server and is here in capitals.

import { fireEvent, screen } from '@solidjs/testing-library'
import type { CancellablePack, WithdrawalStatement, } from '@/db/services/billing-service'
import type { Answer, State } from './credits-server'
import { ADDRESS, holding, json, press, routes, settled, signedIn, type, } from './credits-server'

const pack = (over: Partial<CancellablePack>): CancellablePack => ({
  purchaseId: 'purchase-1',
  packLabel: 'PLUS',
  purchasedAt: '2026-10-09T23:30:00.000Z',
  deadline: '2026-10-23',
  basis: 'unused',
  paidCredits: 140,
  unusedCredits: 126,
  bonusCredits: 0,
  refund: { amountMinor: 1800, currency: 'eur', priceMinor: 2000 },
  ...over,
})

/** A pack by what is left of it and by the terms it was sold on. */
export const PACKS = {
  'credits left': pack({}),
  'credits left, and a bonus': pack({ bonusCredits: 30 }),
  'one of each': pack({ paidCredits: 1, unusedCredits: 1, bonusCredits: 1 }),
  'credits left, and no price on record': pack({ refund: null }),
  'the whole price': pack({
    basis: 'full',
    unusedCredits: 0,
    refund: { amountMinor: 2000, currency: 'eur', priceMinor: 2000 },
  }),
  'the whole price, and a bonus': pack({
    basis: 'full',
    unusedCredits: 0,
    bonusCredits: 2,
    refund: { amountMinor: 2000, currency: 'eur', priceMinor: 2000 },
  }),
  'what an earlier refund left': pack({
    basis: 'full',
    refund: { amountMinor: 1200, currency: 'eur', priceMinor: 2000 },
  }),
  'the whole price, not on record': pack({ basis: 'full', refund: null }),
  'the whole price, from an older server': pack({
    basis: 'full',
    refund: { amountMinor: 2000, currency: 'eur' },
  }),
  // Nothing is left of it that the balance could lose.
  'what an earlier refund left, all used': pack({
    basis: 'full',
    unusedCredits: 0,
    refund: { amountMinor: 1200, currency: 'eur', priceMinor: 2000 },
  }),
  'the whole price, not on record, all used': pack({
    basis: 'full',
    unusedCredits: 0,
    refund: null,
  }),
  'all used': pack({ unusedCredits: 0 }),
  'all used, and no price on record': pack({ unusedCredits: 0, refund: null }),
} satisfies Record<string, CancellablePack>

const statement = (
  over: Partial<WithdrawalStatement>,
): WithdrawalStatement => ({
  id: 'statement-1',
  purchaseId: 'purchase-1',
  packLabel: 'PLUS',
  submittedAt: '2026-10-12T23:30:00.000Z',
  email: ADDRESS,
  unusedCredits: 126,
  bonusCredits: 0,
  basis: 'unused',
  refundMinor: 1800,
  currency: 'eur',
  refundStatus: 'refunded',
  stripeRefundStatus: 'succeeded',
  mailStatus: 'sent',
  ...over,
})

const started = { stripeRefundStatus: 'pending' } as const
const unknown = { refundMinor: null } as const
const owed = { refundStatus: 'pending', stripeRefundStatus: null } as const

/** A canceled purchase, by where its refund stands. */
export const REFUNDS = {
  refunded: statement({}),
  'refunded, the amount not known': statement(unknown),
  started: statement(started),
  'started, the amount not known': statement({ ...started, ...unknown }),
  'started for the whole price, the amount not known': statement({
    ...started,
    ...unknown,
    basis: 'full',
  }),
  'nothing to refund': statement({ refundMinor: 0, refundStatus: 'none' }),
  'to come': statement(owed),
  'to come, the amount not known': statement({ ...owed, ...unknown }),
  'to come for the whole price, the amount not known': statement({
    ...owed,
    ...unknown,
    basis: 'full',
  }),
} satisfies Record<string, WithdrawalStatement>

/** What the answer says of the mail that confirms it. */
export const MAILS = {
  sent: statement({ mailStatus: 'sent' }),
  'refused for good': statement({ mailStatus: 'refused' }),
  'given up': statement({ mailStatus: 'gave-up' }),
  'on its way': statement({ mailStatus: null }),
} satisfies Record<string, WithdrawalStatement>

async function card(
  draw: () => void,
  packs: CancellablePack[],
  statements: WithdrawalStatement[] = [],
): Promise<void> {
  signedIn()
  holding(0)
  routes.set(
    'GET /api/billing/withdrawals',
    json({ mode: 'refund_unused', email: ADDRESS, packs, statements }),
  )
  draw()
  await settled()
}

/** The packs that can still be canceled, listed. */
export const listing =
  (...packs: CancellablePack[]): State =>
  (draw) =>
    card(draw, packs)

/** The form that cancels one, opened on it. */
export const choosing =
  (...packs: CancellablePack[]): State =>
  async (draw) => {
    await card(draw, packs)
    await press('withdraw-link')
  }

/** The purchases canceled already, listed. */
export const canceled =
  (...statements: WithdrawalStatement[]): State =>
  (draw) =>
    card(draw, [], statements)

/** A pack canceled with the button, and what comes of it. */
export const confirming =
  (answer: Answer): State =>
  async (draw) => {
    await choosing(PACKS['credits left'])(draw)
    routes.set('POST /api/billing/withdrawals', answer)
    type('withdrawal-name', 'Alex')
    fireEvent.submit(screen.getByTestId('withdrawal-form'))
    await settled()
  }
