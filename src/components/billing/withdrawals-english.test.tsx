// ============================================================
// What canceling a credit purchase says, in English, word for word
// ============================================================
//
// The packs that can still be canceled, the form for one of them, what the
// answer says and where each refund stands: every line, in order. How each
// state is reached is src/tests/helpers/withdrawal-states.ts's. These are
// sentences a buyer holds us to, so every one of them is written out here.
//
// An amount and a day stand here the way the browser writes them, since an
// English page leaves them to it: `money` and `day` ask it.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { closeCreditsPage, FAILS, json, openCreditsPage, } from '@/tests/helpers/credits-server'
import { saidIn } from '@/tests/helpers/said-in'
import { canceled, choosing, confirming, listing, MAILS, PACKS, REFUNDS, } from '@/tests/helpers/withdrawal-states'
import { PurchaseWithdrawals } from './PurchaseWithdrawals'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

beforeEach(openCreditsPage)
afterEach(() => {
  cleanup()
  closeCreditsPage()
})

const draw = (): void => {
  render(() => <PurchaseWithdrawals />)
}
const said = (): string[] => saidIn(screen.getByTestId('withdrawals'))

const money = (minor: number): string =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'EUR',
  }).format(minor / 100)

const day = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

const BOUGHT = day('2026-10-09')
const UNTIL = day('2026-10-23')
const CANCELED = day('2026-10-12')

const TITLE = 'Cancel a credit purchase'
const MAY_CANCEL = 'You can cancel a pack within 14 days of buying it.'
const MAY_CANCEL_UNUSED =
  "You can cancel a pack within 14 days of buying it and get back the price of the credits you haven't used."

/** The line under a pack, and what the form says before its button. */
const EACH: Record<keyof typeof PACKS, [row: string, before: string]> = {
  'credits left': [
    `126 of 140 credits unused. Refund ${money(1800)}, until ${UNTIL}.`,
    `We'll take the 126 unused credits off your balance and refund ${money(1800)} to the card or account you paid with.`,
  ],
  'credits left, and a bonus': [
    `126 of 140 credits unused. Refund ${money(1800)}, until ${UNTIL}.`,
    `We'll take the 126 unused credits and the 30 bonus credits that came with it off your balance and refund ${money(1800)} to the card or account you paid with.`,
  ],
  'one of each': [
    `1 of 1 credits unused. Refund ${money(1800)}, until ${UNTIL}.`,
    `We'll take the 1 unused credit and the 1 bonus credit that came with it off your balance and refund ${money(1800)} to the card or account you paid with.`,
  ],
  'credits left, and no price on record': [
    `126 of 140 credits unused. Refund the price of those credits, until ${UNTIL}.`,
    "We'll take the 126 unused credits off your balance and refund the price of those credits to the card or account you paid with.",
  ],
  'the whole price': [
    `0 of 140 credits unused. Refund ${money(2000)}, the whole price, until ${UNTIL}.`,
    `We'll refund ${money(2000)}, the whole price, to the card or account you paid with.`,
  ],
  'the whole price, and a bonus': [
    `0 of 140 credits unused. Refund ${money(2000)}, the whole price, until ${UNTIL}.`,
    `We'll take the 2 bonus credits that came with it off your balance and refund ${money(2000)}, the whole price, to the card or account you paid with.`,
  ],
  'what an earlier refund left': [
    `126 of 140 credits unused. Refund ${money(1200)}, what's left after an earlier refund, until ${UNTIL}.`,
    `We'll take the 126 unused credits off your balance and refund ${money(1200)}, what's left after an earlier refund, to the card or account you paid with.`,
  ],
  'the whole price, not on record': [
    `126 of 140 credits unused. Refund the price, less any earlier refund, until ${UNTIL}.`,
    "We'll take the 126 unused credits off your balance and refund the price, less any earlier refund, to the card or account you paid with.",
  ],
  'the whole price, from an older server': [
    `126 of 140 credits unused. Refund the price, less any earlier refund, until ${UNTIL}.`,
    "We'll take the 126 unused credits off your balance and refund the price, less any earlier refund, to the card or account you paid with.",
  ],
  'what an earlier refund left, all used': [
    `0 of 140 credits unused. Refund ${money(1200)}, what's left after an earlier refund, until ${UNTIL}.`,
    `We'll refund ${money(1200)}, what's left after an earlier refund, to the card or account you paid with.`,
  ],
  'the whole price, not on record, all used': [
    `0 of 140 credits unused. Refund the price, less any earlier refund, until ${UNTIL}.`,
    "We'll refund the price, less any earlier refund, to the card or account you paid with.",
  ],
  'all used': [
    `0 of 140 credits unused. Refund ${money(1800)}, until ${UNTIL}.`,
    `We'll refund ${money(1800)} to the card or account you paid with.`,
  ],
  'all used, and no price on record': [
    `0 of 140 credits unused. Refund the price of those credits, until ${UNTIL}.`,
    "We'll refund the price of those credits to the card or account you paid with.",
  ],
}

const row = (name: keyof typeof PACKS): string[] => [
  `PLUS pack, bought ${BOUGHT}`,
  EACH[name][0],
  'Withdraw from contract here',
]
const lead = (name: keyof typeof PACKS): string =>
  PACKS[name].basis === 'unused' ? MAY_CANCEL_UNUSED : MAY_CANCEL

/** The form for one pack. */
const form = (name: keyof typeof PACKS, error: string[] = []): string[] => [
  'Your name',
  'Purchase',
  `PLUS pack, ${name === 'one of each' ? '1 credit' : '140 credits'}, bought ${BOUGHT}`,
  'Email for the confirmation',
  EACH[name][1],
  ...error,
  'Confirm withdrawal',
  'Keep my purchase',
]

const PAID_WITH = 'to the card or account you paid with.'
const SAID_OF: Record<keyof typeof REFUNDS, string> = {
  refunded: `${money(1800)} refunded ${PAID_WITH}`,
  'refunded, the amount not known': `Your refund refunded ${PAID_WITH}`,
  started: `We've started a refund of ${money(1800)} ${PAID_WITH}`,
  'started, the amount not known': `We've started a refund of what you paid ${PAID_WITH}`,
  'started for the whole price, the amount not known': `We've started a refund of what you paid, less any earlier refund, ${PAID_WITH}`,
  'nothing to refund': 'There was nothing left to refund.',
  'to come': `We'll refund ${money(1800)} within 14 days.`,
  'to come, the amount not known':
    "We'll refund what you paid for those credits within 14 days.",
  'to come for the whole price, the amount not known':
    "We'll refund what you paid, less any earlier refund, within 14 days.",
}

describe('canceling a credit purchase, word for word', () => {
  it('every pack that can be canceled, in one list', async () => {
    await listing(...Object.values(PACKS))(draw)

    expect(said()).toEqual([
      TITLE,
      MAY_CANCEL,
      ...Object.keys(PACKS).flatMap((name) => row(name as keyof typeof PACKS)),
    ])
  })

  it.each(Object.entries(PACKS))('the form for %s', async (state, pack) => {
    await choosing(pack)(draw)

    const name = state as keyof typeof PACKS
    expect(said()).toEqual([TITLE, lead(name), ...row(name), ...form(name)])
  })

  it('every purchase canceled already, in one list', async () => {
    await canceled(...Object.values(REFUNDS))(draw)

    expect(said()).toEqual([
      TITLE,
      'name: Cancelled purchases',
      ...Object.values(SAID_OF).map(
        (refund) => `PLUS pack cancelled on ${CANCELED}. ${refund}`,
      ),
    ])
  })

  const MAILED: Record<keyof typeof MAILS, string> = {
    sent: "We've sent a confirmation to singer@example.test.",
    'refused for good':
      "We couldn't email this confirmation to singer@example.test. Your cancellation still counts, and we'll contact you about it.",
    'given up':
      "We couldn't email this confirmation to singer@example.test. Your cancellation still counts, and we'll contact you about it.",
    'on its way':
      "Your confirmation email to singer@example.test hasn't gone out yet. We'll keep trying.",
  }

  it.each(Object.entries(MAILS))(
    'canceled, and the mail %s',
    async (state, statement) => {
      await confirming(json({ statement }))(draw)

      expect(said()).toEqual([
        TITLE,
        "We've received your cancellation",
        `${MAILED[state as keyof typeof MAILS]} ${SAID_OF.refunded}`,
        MAY_CANCEL_UNUSED,
        ...row('credits left'),
      ])
    },
  )

  it.each(Object.entries(REFUNDS))(
    'canceled, and the refund %s',
    async (state, statement) => {
      await confirming(json({ statement }))(draw)

      expect(said()[2]).toBe(
        `${MAILED.sent} ${SAID_OF[state as keyof typeof REFUNDS]}`,
      )
    },
  )

  const NOT_SENT =
    "We couldn't send your cancellation. Try again, or reply to your purchase email."
  const FAILED: Record<keyof typeof FAILS, string> = {
    'our server says why': 'A SENTENCE OF OUR SERVER.',
    'a gateway answers': NOT_SENT,
    'our server says nothing': "We couldn't send it. Try again.",
    'nobody is there':
      "Couldn't reach Mercury Pitch's servers. Check your connection and try again.",
  }

  it.each(Object.entries(FAILS))(
    'a cancellation that did not go: %s',
    async (way, fail) => {
      await confirming(fail)(draw)

      expect(said()).toEqual([
        TITLE,
        MAY_CANCEL_UNUSED,
        ...row('credits left'),
        ...form('credits left', [FAILED[way as keyof typeof FAILS]]),
      ])
    },
  )
})
