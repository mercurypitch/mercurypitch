// ============================================================
// What the launch offer and the supporter's badge say, word for word
// ============================================================
//
// The offer's count of used credits in each of its three forms, the sheet
// that says it is earned, and the badge of somebody who gave: every line and
// every name, in order. The states are src/tests/helpers/credits-states.ts's.
//
// Then the prices and the days that are left to the browser, in one that
// writes them the Croatian way: an English page has always shown those, with
// their stop and the sentence's own after it.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { browserIn } from '@/tests/helpers/browser-in'
import { closeCreditsPage, openCreditsPage, } from '@/tests/helpers/credits-server'
import { CODES, PRICES, STANDS, SUPPORT, SUPPORTERS, } from '@/tests/helpers/credits-states'
import { saidIn } from '@/tests/helpers/said-in'
import { canceled, choosing, PACKS, REFUNDS, } from '@/tests/helpers/withdrawal-states'
import { DonatePanel } from './DonatePanel'
import { LaunchOfferProgress } from './LaunchOfferProgress'
import { LaunchOfferRewardSheet } from './LaunchOfferRewardSheet'
import { PricingPanel } from './PricingPanel'
import { PromoCodeCard } from './PromoCodeCard'
import { PurchaseWithdrawals } from './PurchaseWithdrawals'
import { SupporterBadge } from './SupporterBadge'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock(
  '@/stores/promo-store',
  async () => (await import('@/tests/helpers/credits-server')).promoStore,
)

beforeEach(openCreditsPage)
afterEach(() => {
  cleanup()
  closeCreditsPage()
})

const said = (id: string): string[] => saidIn(screen.getByTestId(id))

describe('the launch offer, word for word', () => {
  const LINE =
    'Use all 5 by 23 October and your next pack comes with 30 extra credits.'
  const LONG =
    'Use all 12 by 23 October and your next pack comes with 30 extra credits.'
  const REWARD = 'Your next pack comes with 30 extra credits.'

  const BLOCK: Record<keyof typeof STANDS, string[]> = {
    'on the way': ['Launch credits', '2 of 5 used', LINE],
    'on a long way': ['Launch credits', '2 of 12 used', LONG],
    there: ['Launch credits', 'All 5 used', `${REWARD} See the packs`],
  }
  const ROW: Record<keyof typeof STANDS, string[]> = {
    'on the way': [
      `tip: ${LINE}`,
      'Launch credits',
      '2 of 5 used',
      `2 of 5 used. ${LINE}`,
    ],
    'on a long way': [
      `tip: ${LONG}`,
      'Launch credits',
      '2 of 12 used',
      `2 of 12 used. ${LONG}`,
    ],
    there: [
      `tip: ${REWARD}`,
      '30 extra credits on your next pack',
      'See the packs',
    ],
  }

  describe.each(Object.entries(STANDS))('%s', (state, offer) => {
    const stand = state as keyof typeof STANDS

    it('in a block', () => {
      render(() => <LaunchOfferProgress offer={offer} onSeePacks={vi.fn()} />)

      expect(said('launch-offer-progress')).toEqual(BLOCK[stand])
    })

    it('in the options sheet', () => {
      render(() => (
        <LaunchOfferProgress offer={offer} compact onSeePacks={vi.fn()} />
      ))

      expect(said('launch-offer-progress')).toEqual(BLOCK[stand])
    })

    it('in a row of the header', () => {
      render(() => (
        <LaunchOfferProgress offer={offer} inline onSeePacks={vi.fn()} />
      ))

      expect(said('launch-offer-progress')).toEqual(ROW[stand])
    })
  })

  it('where the packs are on the page already', () => {
    render(() => <LaunchOfferProgress offer={STANDS.there} />)

    expect(said('launch-offer-progress')).toEqual([
      'Launch credits',
      'All 5 used',
      REWARD,
    ])
  })

  it('on the sheet that says it is earned', () => {
    render(() => (
      <LaunchOfferRewardSheet offer={STANDS.there} onSeePacks={vi.fn()} />
    ))

    expect(said('launch-offer-reward')).toEqual([
      'Not now',
      'picture: ',
      'All 5 used',
      REWARD,
      'See the packs',
    ])
  })
})

describe("the supporter's badge, word for word", () => {
  const day = (iso: string, year?: 'numeric'): string =>
    new Date(iso).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year,
    })
  const NEXT_YEAR = day('2027-07-23T12:00:00.000Z', 'numeric')
  const THIS_YEAR = day('2026-12-24T12:00:00.000Z')

  const SAYS: Record<keyof typeof SUPPORTERS, [string[], string[]]> = {
    'of a tier, until next year': [
      [`tip: ANTHEM supporter until ${NEXT_YEAR}`, 'ANTHEM supporter'],
      ['ANTHEM supporter', `until ${NEXT_YEAR}. Thank you.`],
    ],
    'of a tier, until a day this year': [
      [`tip: ANTHEM supporter until ${THIS_YEAR}`, 'ANTHEM supporter'],
      ['ANTHEM supporter', `until ${THIS_YEAR}. Thank you.`],
    ],
    'of a tier, for good': [
      ['tip: ANTHEM supporter', 'ANTHEM supporter'],
      ['ANTHEM supporter', 'Thank you.'],
    ],
    'without a tier, until next year': [
      [`tip: Supporter until ${NEXT_YEAR}`, 'Supporter'],
      ['Supporter', `until ${NEXT_YEAR}. Thank you.`],
    ],
    'without a tier, for good': [
      ['tip: Supporter', 'Supporter'],
      ['Supporter', 'Thank you.'],
    ],
  }

  it.each(Object.entries(SUPPORTERS))('%s', (state, [label, expiresAt]) => {
    const [pill, note] = SAYS[state as keyof typeof SUPPORTERS]
    const who = { planId: 'sup-voice', label, expiresAt }
    render(() => (
      <>
        <SupporterBadge {...who} />
        <SupporterBadge {...who} verbose />
      </>
    ))

    expect(said('supporter-badge')).toEqual(pill)
    expect(said('supporter-badge-verbose')).toEqual(note)
  })
})

describe('in a browser that writes the Croatian way', () => {
  beforeEach(() => browserIn('hr'))

  it('the prices, and the days beside them as we write them', async () => {
    await PRICES['a visitor'](() => {
      render(() => <PricingPanel />)
    })

    const packs = screen.getAllByTestId('pricing-pack').flatMap(saidIn)
    expect(packs).toContain('5,00\u00a0€')
    expect(packs).toContain('1.234,56\u00a0€')
    expect(packs).toContain('Price on 10 September 2026: 4,50\u00a0€')
    expect(said('pricing-panel').at(-1)).toBe(
      'Price list of 26 September 2026 (CSV)',
    )
  })

  it('the day a gift was claimed', async () => {
    await CODES['the gift claimed in another year'](() => {
      render(() => <PromoCodeCard />)
    })

    expect(said('promo-code-card')).toContain('Claimed on 24. pro 2025.')
  })

  it('the day a supporter has', async () => {
    await SUPPORT['a supporter'](() => {
      render(() => <DonatePanel />)
    })

    expect(said('donate-supporter-note')).toEqual([
      'ANTHEM supporter',
      'until 23. srp 2027.. Thank you.',
    ])
  })

  it('a purchase that can be canceled', async () => {
    await choosing(PACKS['the whole price'])(() => {
      render(() => <PurchaseWithdrawals />)
    })

    expect(said('withdrawals')).toEqual([
      'Cancel a credit purchase',
      'You can cancel a pack within 14 days of buying it.',
      'PLUS pack, bought 9. listopada 2026.',
      '0 of 140 credits unused. Refund 20,00\u00a0€, the whole price, until 23. listopada 2026..',
      'Withdraw from contract here',
      'Your name',
      'Purchase',
      'PLUS pack, 140 credits, bought 9. listopada 2026.',
      'Email for the confirmation',
      "We'll refund 20,00\u00a0€, the whole price, to the card or account you paid with.",
      'Confirm withdrawal',
      'Keep my purchase',
    ])
  })

  it('a purchase that was canceled', async () => {
    await canceled(REFUNDS['to come'])(() => {
      render(() => <PurchaseWithdrawals />)
    })

    expect(said('withdrawals').at(-1)).toBe(
      "PLUS pack cancelled on 12. listopada 2026.. We'll refund 18,00\u00a0€ within 14 days.",
    )
  })
})
