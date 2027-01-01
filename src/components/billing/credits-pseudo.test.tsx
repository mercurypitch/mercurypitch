// ============================================================
// Settings › Credits, in the pseudo-language
// ============================================================
//
// The prices, the guide to what a song costs, the promo codes and the
// donations: every state that credits-english.test.tsx holds to its words,
// opened in English and turned with the page open. A word read once, as its
// part was made, would stay in English and show, and so would one that never
// left the code. What does stay is in GIVEN, each with its reason.
//
// Then what the corner of the page says after a press, in the language it is
// said in. What our server says in English is not drawn there: the refusals
// it is known by have their lines in billing-refusals.test.ts, and here the
// screen says its own.
//
// The walk is held to every message of the modules it reads.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { Component } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { sayApiUnreachable } from '@/db/api-fetch'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import type * as Defaults from '@/lib/defaults'
import { accountLineWords, failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { sayFailures } from '@/lib/no-answer-copy'
import type { Draw } from '@/tests/helpers/credits-server'
import { closeCreditsPage, FAILS, json, openCreditsPage, settled, toasts, } from '@/tests/helpers/credits-server'
import { buying, CODES, credited, donating, GUIDE, PRICES, redeeming, resending, SERVER_WORDS, SUPPORT, } from '@/tests/helpers/credits-states'
import { inPseudo, leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { saidIn } from '@/tests/helpers/said-in'
import { PACK_FOOTNOTE } from '../../../workers/db-worker/src/withdrawal-wording'
import { creditCosts } from './credit-cost-model'
import { DONATE_PANEL } from './donate-panel.messages'
import { DonatePanel } from './DonatePanel'
import { PRICING_PANEL } from './pricing-panel.messages'
import { PricingPanel } from './PricingPanel'
import styles from './PricingPanel.module.css'
import { PROMO_CODE_CARD } from './promo-code-card.messages'
import { PromoCodeCard } from './PromoCodeCard'

const cloud = vi.hoisted(() => ({ url: 'http://api.test' }))
vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  get API_BASE_URL() {
    return cloud.url
  },
}))
vi.mock('./credit-cost-model', { spy: true })
vi.mock(
  '@/stores/promo-store',
  async () => (await import('@/tests/helpers/credits-server')).promoStore,
)
vi.mock('./pricing-panel.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:pricing-panel',
    'PRICING_PANEL',
    original,
  ),
)
vi.mock('./credit-cost-guide.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:credit-cost-guide',
    'CREDIT_COST_GUIDE',
    original,
  ),
)
vi.mock('./promo-code-card.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:promo-code-card',
    'PROMO_CODE_CARD',
    original,
  ),
)
vi.mock('./donate-panel.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:donate-panel',
    'DONATE_PANEL',
    original,
  ),
)
vi.mock('@/lib/price-format.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:price-format',
    'PRICE_FORMAT',
    original,
  ),
)

const releases: (() => void)[] = []
beforeEach(() => {
  openCreditsPage()
  releases.push(
    sayFailures(failureWords),
    sayApiUnreachable(() => accountLineWords('unreachable')),
  )
})
afterEach(() => {
  cleanup()
  for (const release of releases.splice(0)) release()
  closeCreditsPage()
  cloud.url = 'http://api.test'
  vi.mocked(creditCosts).mockReset()
})

const GIVEN = [
  ...SERVER_WORDS,
  // The days: a page in the pseudo-language writes them as an English one.
  '10 September 2026',
  '26 September 2026',
  '23 October',
  '28 October',
  '9 Oct',
  '24 Dec 2025',
  '23 Jul 2027',
  // In English until they are worded without a dash (catalog-rules.ts).
  'Processing \u2014 pick your default',
  'Supporter perks are applied automatically only for donations made here \u2014 the other channels cannot tell the app who you are.',
  // The lawyer's (workers/db-worker/src/withdrawal-wording.ts), and the link
  // at the end of it.
  ...Object.values(PACK_FOOTNOTE),
  'Terms',
  'Ko-fi',
]

const drawn =
  (Part: Component): Draw =>
  () => {
    render(() => <Part />)
  }

/** What a part of the page leaves behind as the language turns under it. */
const left = (part: string): ReturnType<typeof leftBehind> =>
  leftBehind(screen.getByTestId(part), GIVEN)

type Failure = keyof typeof FAILS

/** What stands in the corner of the page after each way to fail, where the
 *  screen has a line of its own for it. */
const corner = (own: () => string): Record<Failure, (() => string)[]> => ({
  'our server says why': [own],
  'a gateway answers': [own],
  'our server says nothing': [own],
  'nobody is there': [
    () => ACCOUNT_ERRORS.unreachable,
    () => ACCOUNT_ERRORS.noAnswer,
  ],
})

describe('the prices, turned', () => {
  const draw = drawn(PricingPanel)

  it.each(Object.entries(PRICES))('%s', async (_, reach) => {
    await reach(draw)

    expect(left('pricing-panel')).toEqual(NOTHING)
  })

  it('a page with no server behind it', async () => {
    cloud.url = ''
    await PRICES['a visitor'](draw)

    expect(left('pricing-panel')).toEqual(NOTHING)
  })

  it('the words with a look of their own keep it', async () => {
    await PRICES['a singer with more credits waiting'](draw)
    const panel = screen.getByTestId('pricing-panel')
    const inLook = (look: string): (string | null)[] =>
      [...panel.getElementsByClassName(look)].map((it) => it.textContent)

    expect(inLook(styles.offerPlus)).toEqual(['+ 30', '+ 30'])
    expect(inLook(styles.unit)).toEqual(['from ', ' / SONG', 'from '])

    setAppLocale('en-XA')

    const from = inPseudo(() => PRICING_PANEL.from({ price: '|' })).split('|')
    expect(inLook(styles.offerPlus)).toEqual(['+ 30', '+ 30'])
    expect(inLook(styles.unit)).toEqual([...from, ' / SONG', ...from])
  })

  it.each(Object.entries(GUIDE))('what a song costs, %s', async (_, reach) => {
    await reach(draw)

    expect(left('credit-cost-guide')).toEqual(NOTHING)
  })

  it('what a song costs, with one that counts more than twice', async () => {
    vi.mocked(creditCosts).mockReturnValue({
      twoStems: 1,
      fullBand: 3,
      includedMinutes: 12,
      extraBlockMinutes: 6,
      example: { minutes: 20, times: 3, twoStems: 3, fullBand: 9 },
    })
    await GUIDE['with the full band'](draw)

    expect(left('credit-cost-guide')).toEqual(NOTHING)
  })

  const NOT_STARTED = corner(() => PRICING_PANEL.notStarted)

  it.each(Object.entries(FAILS))(
    'a pack nobody could buy: %s',
    async (way, fail) => {
      setAppLocale('en-XA')

      await buying(fail)(draw)

      expect(toasts()).toEqual(NOT_STARTED[way as Failure].map(inPseudo))
    },
  )
})

describe('the promo codes, turned', () => {
  const draw = drawn(PromoCodeCard)

  it.each(Object.entries(CODES))('%s', async (_, reach) => {
    await reach(draw)

    expect(left('promo-code-card')).toEqual(NOTHING)
  })

  it.each([1, 3])('the word after a code of %i', async (credits) => {
    setAppLocale('en-XA')

    await redeeming(credited(credits))(draw)

    expect(toasts()).toEqual([inPseudo(() => PROMO_CODE_CARD.added(credits))])
  })

  const NOT_REDEEMED = corner(() => PROMO_CODE_CARD.notRedeemed)

  it.each(Object.entries(FAILS))(
    'a code nobody took: %s',
    async (way, fail) => {
      setAppLocale('en-XA')

      await redeeming(fail)(draw)

      const lines = NOT_REDEEMED[way as Failure].map(inPseudo)
      expect(toasts()).toEqual(lines)
      // It stands under the field too.
      const card = saidIn(screen.getByTestId('promo-code-card'))
      expect(card.at(-1)).toBe(lines.at(-1))
    },
  )

  it('a refusal that stands under the field follows the language', async () => {
    await redeeming(FAILS['a gateway answers'])(draw)

    expect(left('promo-code-card')).toEqual(NOTHING)
  })

  it('the word after the mail went again', async () => {
    setAppLocale('en-XA')

    await resending(json({ ok: true }))(draw)

    expect(toasts()).toEqual([inPseudo(() => PROMO_CODE_CARD.resent)])
  })

  const NOT_RESENT: Record<Failure, (() => string)[]> = {
    ...corner(() => ACCOUNT_ERRORS.resendFailed({ status: 400 })),
    'a gateway answers': [() => ACCOUNT_ERRORS.resendFailed({ status: 502 })],
  }

  it.each(Object.entries(FAILS))(
    'a mail that did not go: %s',
    async (way, fail) => {
      setAppLocale('en-XA')

      await resending(fail)(draw)

      expect(toasts()).toEqual(NOT_RESENT[way as Failure].map(inPseudo))
    },
  )

  it('a mail nobody could be asked for', async () => {
    setAppLocale('en-XA')
    await CODES['an address not confirmed yet'](draw)
    cloud.url = ''

    fireEvent.click(screen.getByRole('button'))
    await settled()

    expect(toasts()).toEqual([inPseudo(() => PROMO_CODE_CARD.notResent)])
  })
})

describe('the donations, turned', () => {
  const draw = drawn(DonatePanel)

  it.each(Object.entries(SUPPORT))('%s', async (_, reach) => {
    await reach(draw)

    expect(left('donate-panel')).toEqual(NOTHING)
  })

  const NOT_STARTED = corner(() => DONATE_PANEL.notStarted)

  it.each(Object.entries(FAILS))(
    'a donation that did not start: %s',
    async (way, fail) => {
      setAppLocale('en-XA')

      await donating(fail)(draw)

      expect(toasts()).toEqual(NOT_STARTED[way as Failure].map(inPseudo))
    },
  )
})

describe('the walk', () => {
  it.each([
    'i18n:pricing-panel',
    'i18n:credit-cost-guide',
    'i18n:promo-code-card',
    'i18n:donate-panel',
    'i18n:price-format',
  ])('asked for every message of %s', (id) => {
    expect(neverAsked(id)).toEqual([])
  })
})
