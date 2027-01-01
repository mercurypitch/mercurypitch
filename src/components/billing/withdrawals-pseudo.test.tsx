// ============================================================
// Canceling a credit purchase, in the pseudo-language
// ============================================================
//
// Every state that withdrawals-english.test.tsx holds to its words, opened in
// English and turned with the page open: a word read once, or one that never
// left the code, would stay in English and show. What does stay is in GIVEN,
// the lawyer's three texts above all.
//
// The walk is held to every message of the panel.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import type * as Defaults from '@/lib/defaults'
import { failureWords } from '@/lib/failure-words'
import { sayFailures } from '@/lib/no-answer-copy'
import { ADDRESS, closeCreditsPage, FAILS, json, openCreditsPage, } from '@/tests/helpers/credits-server'
import { inPseudo, leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { canceled, choosing, confirming, listing, MAILS, PACKS, REFUNDS, } from '@/tests/helpers/withdrawal-states'
import { CONFIRM_WITHDRAWAL_LABEL, WITHDRAW_LINK_LABEL, WITHDRAWAL_RECEIVED, } from '../../../workers/db-worker/src/withdrawal-wording'
import { PURCHASE_WITHDRAWALS } from './purchase-withdrawals.messages'
import { PurchaseWithdrawals } from './PurchaseWithdrawals'
import { WITHDRAWAL_REFUSALS } from './withdrawal-refusals.messages'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('./purchase-withdrawals.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:purchase-withdrawals',
    'PURCHASE_WITHDRAWALS',
    original,
  ),
)

let release = (): void => undefined
beforeEach(() => {
  openCreditsPage()
  release = sayFailures(failureWords)
})
afterEach(() => {
  cleanup()
  release()
  closeCreditsPage()
})

const GIVEN = [
  // The pack's name and the address, which the server knows.
  'PLUS',
  ADDRESS,
  // The days: a page in the pseudo-language writes them as an English one.
  '9 October 2026',
  '12 October 2026',
  '23 October 2026',
  // The lawyer's (workers/db-worker/src/withdrawal-wording.ts).
  WITHDRAW_LINK_LABEL,
  CONFIRM_WITHDRAWAL_LABEL,
  WITHDRAWAL_RECEIVED,
]

const draw = (): void => {
  render(() => <PurchaseWithdrawals />)
}

/** What the panel leaves behind as the language turns under it. */
const left = (): ReturnType<typeof leftBehind> =>
  leftBehind(screen.getByTestId('withdrawals'), GIVEN)

describe('canceling a credit purchase, turned', () => {
  it('every pack that can be canceled, in one list', async () => {
    await listing(...Object.values(PACKS))(draw)

    expect(left()).toEqual(NOTHING)
  })

  it.each(Object.entries(PACKS))('the form for %s', async (_, pack) => {
    await choosing(pack)(draw)

    expect(left()).toEqual(NOTHING)
  })

  it('every purchase canceled already, in one list', async () => {
    await canceled(...Object.values(REFUNDS))(draw)

    expect(left()).toEqual(NOTHING)
  })

  it.each(Object.entries({ ...MAILS, ...REFUNDS }))(
    'just canceled: %s',
    async (_, statement) => {
      await confirming(json({ statement }))(draw)

      expect(left()).toEqual(NOTHING)
    },
  )

  const FAILED: Record<keyof typeof FAILS, () => string> = {
    'our server says why': () => PURCHASE_WITHDRAWALS.notSent,
    'a gateway answers': () => WITHDRAWAL_REFUSALS.cancel_not_sent,
    'our server says nothing': () => PURCHASE_WITHDRAWALS.notSent,
    'nobody is there': () => ACCOUNT_ERRORS.noAnswer,
  }

  it.each(Object.entries(FAILS))(
    'a cancellation that did not go: %s',
    async (way, fail) => {
      await confirming(fail)(draw)

      expect(left()).toEqual(NOTHING)
      expect(screen.getByRole('alert')).toHaveTextContent(
        inPseudo(FAILED[way as keyof typeof FAILS]),
      )
    },
  )
})

describe('the walk', () => {
  it('asked for every message of the panel', () => {
    expect(neverAsked('i18n:purchase-withdrawals')).toEqual([])
  })
})
