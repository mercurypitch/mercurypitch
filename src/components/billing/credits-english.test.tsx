// ============================================================
// What Settings › Credits says, in English, word for word
// ============================================================
//
// The prices, the guide to what a song costs, the promo codes and the
// donations, in every state each can be in: every line, and every name, in
// order, with the word over the page after a press. How each state is
// reached is src/tests/helpers/credits-states.ts's.
//
// A price and a day stand here the way the browser writes them, since an
// English page leaves them to it: `money` and `day` ask it.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { closeCreditsPage, FAILS, json, openCreditsPage, refused, toasts, } from '@/tests/helpers/credits-server'
import { buying, claiming, CODES, credited, donating, GUIDE, PRICES, redeeming, resending, SUPPORT, } from '@/tests/helpers/credits-states'
import { saidIn } from '@/tests/helpers/said-in'
import { creditCosts } from './credit-cost-model'
import { DonatePanel } from './DonatePanel'
import { PricingPanel } from './PricingPanel'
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

beforeEach(openCreditsPage)
afterEach(() => {
  cleanup()
  closeCreditsPage()
  cloud.url = 'http://api.test'
  vi.mocked(creditCosts).mockReset()
})

const money = (minor: number): string =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'EUR',
  }).format(minor / 100)

const day = (iso: string, year?: 'numeric'): string =>
  new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year,
  })

const NOBODY =
  "Couldn't reach Mercury Pitch's servers. Check your connection and try again."
const NOBODY_FOR_THE_APP =
  "Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update."
const WHY = 'A SENTENCE OF OUR SERVER.'

describe('the prices, word for word', () => {
  /** The cards on the panel that are read on their own. */
  const CARDS = [
    'withdrawals',
    'promo-code-card',
    'launch-offer-progress',
    'donate-panel',
  ]

  /** What the panel says itself, each of those cards one line of it. */
  const said = (): string[] => {
    const panel = screen.getByTestId('pricing-panel').cloneNode(true) as Element
    for (const id of CARDS) {
      const line = document.createElement('p')
      line.textContent = `(${id})`
      panel.querySelector(`[data-testid="${id}"]`)?.replaceWith(line)
    }
    return saidIn(panel)
  }

  const draw = (): void => {
    render(() => <PricingPanel />)
  }

  const INTRO =
    'On-device separation is free forever. Credits only cover faster server-side processing.'
  const FOOTNOTE =
    "Credits are prepaid and spent per server-side separation. You can cancel a credit purchase within 14 days and get back the price of credits you haven't used. Donations are voluntary and not refundable. See our Terms."
  const WAIVER =
    "Credits are prepaid and spent per server-side separation. They're added the moment you pay, and at checkout you confirm that you then lose your 14-day right to cancel. Donations are voluntary and not refundable. See our Terms."
  const TIERS = [
    'Processing \u2014 pick your default',
    'tip: Use DEVICE for vocal separation',
    'DEVICE',
    'Selected',
    'IN YOUR BROWSER',
    'Free',
    'tip: CPU is coming soon',
    'CPU',
    'Soon',
    'tip: Use GPU for vocal separation',
    'GPUHQ',
    'tip: Studio-quality separation (BS-RoFormer)',
    'from 1 credit / SONG',
    'tip: THREE is coming soon',
    'THREE',
    'from 3 credits',
    'tip: MONEY is coming soon',
    'MONEY',
    'NEW',
    money(250),
    'How credits are spent',
    'Credit packs',
  ]
  const packs = (button: string, plus = ''): string[] => [
    'STARTER',
    money(500),
    `Price on 10 September 2026: ${money(450)}`,
    `30${plus} credits`,
    button,
    'STAGE',
    'BEST',
    money(123456),
    `1${plus} credits`,
    button,
    'LATER',
    'Soon',
    'Credits: Soon',
    'Soon',
  ]
  const LISTS = ['Price list (CSV)', 'Price list of 26 September 2026 (CSV)']
  const shop = (head: string[], ...lines: string[][]): string[] => [
    ...head,
    INTRO,
    ...TIERS,
    ...lines.flat(),
    '(donate-panel)',
    FOOTNOTE,
    ...LISTS,
  ]
  const signedIn = (credits: number): string[] => [
    'Your credits',
    String(credits),
    '(promo-code-card)',
  ]

  const SAYS: Record<keyof typeof PRICES, string[]> = {
    'prices on their way': [
      '(promo-code-card)',
      INTRO,
      'Loading credit options\u2026',
      '(donate-panel)',
      FOOTNOTE,
    ],
    'prices that would not load': [
      '(promo-code-card)',
      INTRO,
      'Credit options are unavailable right now.',
      '(donate-panel)',
      FOOTNOTE,
    ],
    'a visitor': shop(['(promo-code-card)'], packs('Create account')),
    'a singer': shop(signedIn(12), packs('Buy')),
    'a singer on the way to more credits': shop(
      [...signedIn(3), '(launch-offer-progress)'],
      packs('Buy'),
    ),
    'a singer with more credits waiting': shop(
      signedIn(0),
      ['30 extra credits on your next pack'],
      packs('Buy', ' + 30'),
    ),
    'a shop that is closed': shop(signedIn(0), packs('Unavailable')),
    'packs with no way back': shop(
      ['(promo-code-card)'],
      packs('Create account'),
    ).map((line) => (line === FOOTNOTE ? WAIVER : line)),
  }

  it.each(Object.entries(PRICES))('%s', async (state, reach) => {
    await reach(draw)

    expect(said()).toEqual(SAYS[state as keyof typeof PRICES])
  })

  it('a page with no server behind it', async () => {
    cloud.url = ''
    await PRICES['a visitor'](draw)

    expect(said()).toEqual([
      '(promo-code-card)',
      INTRO,
      'Credit packs are coming soon.',
      '(donate-panel)',
      FOOTNOTE,
    ])
  })

  const LONG_SONGS =
    'Up to 12\u00a0minutes, a song counts once. Every\u00a06\u00a0minutes past that, even part of it, counts again.'
  const COSTS: Record<keyof typeof GUIDE, string[]> = {
    'with the full band': [
      'What one song costs',
      '2\u00a0stems',
      '1\u00a0credit',
      'Your voice and the band, apart.',
      'Full band',
      '3\u00a0credits',
      'Voice, drums, bass, guitar, piano and the rest, each on its own.',
      'Long songs',
      LONG_SONGS,
      'A 15-minute song counts twice: 2\u00a0credits as 2\u00a0stems, 6 as the full band.',
      'On this device',
      'Free',
      'A split your own device runs never uses credits.',
      'If a Cloud GPU split fails, or you cancel it before it starts, the credits come back.',
    ],
    'without it': [
      'What one song costs',
      '2\u00a0stems',
      '3\u00a0credits',
      'Your voice and the band, apart.',
      'Long songs',
      LONG_SONGS,
      'A 15-minute song counts twice: 6\u00a0credits as 2\u00a0stems.',
      'On this device',
      'Free',
      'A split your own device runs never uses credits.',
      'If a Cloud GPU split fails, or you cancel it before it starts, the credits come back.',
    ],
  }

  it.each(Object.entries(GUIDE))(
    'what a song costs, %s',
    async (state, reach) => {
      await reach(draw)

      expect(saidIn(screen.getByTestId('credit-cost-guide'))).toEqual(
        COSTS[state as keyof typeof GUIDE],
      )
    },
  )

  it('what a song costs, with one that counts more than twice', async () => {
    vi.mocked(creditCosts).mockReturnValue({
      twoStems: 1,
      fullBand: 3,
      includedMinutes: 12,
      extraBlockMinutes: 6,
      example: { minutes: 20, times: 3, twoStems: 3, fullBand: 9 },
    })
    await GUIDE['with the full band'](draw)

    expect(screen.getByTestId('credit-cost-example').textContent).toBe(
      'A 20-minute song counts 3 times: 3\u00a0credits as 2\u00a0stems, 9 as the full band.',
    )
  })

  const AFTER: Record<keyof typeof FAILS, string[]> = {
    'our server says why': [WHY],
    'a gateway answers': ['Checkout failed: Bad Gateway'],
    'our server says nothing': ['Checkout failed'],
    'nobody is there': [NOBODY_FOR_THE_APP, NOBODY],
  }

  it.each(Object.entries(FAILS))(
    'a pack nobody could buy: %s',
    async (way, fail) => {
      await buying(fail)(draw)

      expect(toasts()).toEqual(AFTER[way as keyof typeof FAILS])
    },
  )
})

describe('the promo codes, word for word', () => {
  const said = (): string[] => saidIn(screen.getByTestId('promo-code-card'))
  const draw = (): void => {
    render(() => <PromoCodeCard />)
  }

  const HUNT = 'MercuryPitch on Product Hunt'
  const card = (
    code: string | null,
    lead: string,
    rest: string[],
  ): string[] => [
    'Promo Codes',
    ...(code === null ? [] : [code]),
    `tip: ${HUNT}`,
    `picture: ${HUNT}`,
    lead,
    ...rest,
  ]
  const LEAD = 'Redeem a promotional code for cloud vocal separation credits.'
  const FIVE =
    'Claim 5 free credits for separating songs on the Cloud GPU, or redeem a code you were given.'
  const ONE =
    'Claim 1 free credit for separating songs on the Cloud GPU, or redeem a code you were given.'
  const OFFER =
    'Use all 5 by 28 October and your next credit pack comes with 30 extra credits.'
  const field = (button = 'Redeem'): string[] => [
    'name: Promo code',
    'hint: Enter promo code',
    button,
  ]
  const GIFT = ['5 free credits', 'Up to 5 song separations on the Cloud GPU']

  const SAYS: Record<keyof typeof CODES, string[]> = {
    'a visitor, and nothing on offer': card(null, LEAD, [
      'Account Required',
      'Create a free account and verify your email to redeem promo codes. Sign up or log in',
    ]),
    'a visitor, and the gift': card(
      'WELCOME',
      'Claim up to 5 free song separations on the Cloud GPU, or redeem a code you were given.',
      [
        'Account Required',
        'Create a free account and verify your email to claim up to 5 free song separations. Sign up or log in',
        OFFER,
      ],
    ),
    'a visitor, and a gift of one': card(
      'ONE',
      'Claim 1 free song separation on the Cloud GPU, or redeem a code you were given.',
      [
        'Account Required',
        'Create a free account and verify your email to claim 1 free song separation. Sign up or log in',
      ],
    ),
    'an address not confirmed yet': card('WELCOME', FIVE, [
      'Email Verification Required',
      'Please verify your email address before redeeming promo codes. Resend verification link',
    ]),
    'the mail asked for again': card(null, LEAD, [
      'Email Verification Required',
      'Please verify your email address before redeeming promo codes. Sending\u2026',
    ]),
    'a singer, and nothing on offer': card(null, LEAD, field()),
    'a singer, and the gift': card('WELCOME', FIVE, [
      ...GIFT,
      OFFER,
      'Claim 5 free credits',
      ...field(),
    ]),
    'a singer, and a gift of one': card('ONE', ONE, [
      '1 free credit',
      '1 song separation on the Cloud GPU',
      'Claim 1 free credit',
      ...field(),
    ]),
    'the gift being claimed': card('WELCOME', FIVE, [
      ...GIFT,
      OFFER,
      'Claiming\u2026',
      ...field('Redeeming\u2026'),
    ]),
    'the gift claimed this year': card('WELCOME', FIVE, [
      ...GIFT,
      `Claimed on ${day('2026-10-09T10:00:00.000Z')}`,
      ...field(),
    ]),
    'the gift claimed in another year': card('WELCOME', FIVE, [
      ...GIFT,
      `Claimed on ${day('2025-12-24T10:00:00.000Z', 'numeric')}`,
      ...field(),
    ]),
    'the gift claimed on a day nobody kept': card('WELCOME', FIVE, [
      ...GIFT,
      'Claimed',
      ...field(),
    ]),
    'a code taken': card(null, LEAD, [
      ...field(),
      'Promo code ENCORE redeemed! +3 free credits added.',
    ]),
    'a code of one credit': card(null, LEAD, [
      ...field(),
      'Promo code ENCORE redeemed! +1 free credit added.',
    ]),
    'no code at all': card(null, LEAD, [
      ...field(),
      'Please enter a promo code.',
    ]),
  }

  it.each(Object.entries(CODES))('%s', async (state, reach) => {
    await reach(draw)

    expect(said()).toEqual(SAYS[state as keyof typeof CODES])
  })

  it.each([
    [1, '+1 free credit added to your account!'],
    [3, '+3 free credits added to your account!'],
  ])('the word after a code of %i', async (credits, word) => {
    await redeeming(credited(credits))(draw)

    expect(toasts()).toEqual([word])
  })

  const REFUSED: Record<keyof typeof FAILS, string> = {
    'our server says why': WHY,
    'a gateway answers': 'Failed to redeem promo code',
    'our server says nothing': 'Failed to redeem promo code',
    'nobody is there': NOBODY,
  }

  it.each(Object.entries(FAILS))(
    'a code nobody took: %s',
    async (way, fail) => {
      await redeeming(fail)(draw)

      const line = REFUSED[way as keyof typeof FAILS]
      expect(said()).toEqual(card(null, LEAD, [...field(), line]))
      expect(toasts().at(-1)).toBe(line)
    },
  )

  it('a gift nobody could claim', async () => {
    await claiming(refused('This promo code has expired.'))(draw)

    expect(said().at(-1)).toBe('This promo code has expired.')
    expect(toasts()).toEqual(['This promo code has expired.'])
  })

  it('a session our server ended', async () => {
    await redeeming(refused('Unauthorized', 401))(draw)

    expect(toasts()).toEqual(['Your session has expired. Please log in again.'])
  })

  it('the word after the mail went again', async () => {
    await resending(json({ ok: true }))(draw)

    expect(toasts()).toEqual(['Verification email sent! Check your inbox.'])
  })

  const RESENT: Record<keyof typeof FAILS, string> = {
    'our server says why': WHY,
    'a gateway answers': 'Resend failed (502)',
    'our server says nothing': 'Resend failed (400)',
    'nobody is there': NOBODY,
  }

  it.each(Object.entries(FAILS))(
    'a mail that did not go: %s',
    async (way, fail) => {
      await resending(fail)(draw)

      expect(toasts().at(-1)).toBe(RESENT[way as keyof typeof FAILS])
    },
  )
})

describe('the donations, word for word', () => {
  const draw = (): void => {
    render(() => <DonatePanel />)
  }

  const HEAD = [
    'Not here for credits? Support the work',
    'Core singing and practice tools stay free. Supporter status funds the work and adds optional backgrounds, recognition and early Lab access.',
  ]
  const FOOT = [
    'Ko-fi',
    'Supporter perks are applied automatically only for donations made here \u2014 the other channels cannot tell the app who you are.',
  ]
  const SOON = 'Supporter tiers are coming soon.'
  /** Each tier, with its button by whether it is on sale. */
  const tiers = (onSale: string, notYet: string): string[] => [
    'CHIME',
    'THANKS',
    money(300),
    `Price on 10 September 2026: ${money(300)}`,
    '1 month of perks',
    'A BACKGROUND',
    'A BADGE',
    onSale,
    'CHORUS',
    money(900),
    '3 months of perks',
    notYet,
    'DAY',
    money(100),
    '1 day of perks',
    onSale,
    'ANTHEM',
    money(1000),
    '45 days of perks',
    notYet,
    'CUSTOM',
    'You choose',
    'From 1 month of perks',
    onSale,
    'CUSTOM TWO',
    'Soon',
    'From 2 months of perks',
    notYet,
    'CUSTOM DAY',
    'Soon',
    'From 1 day of perks',
    notYet,
    'CUSTOM DAYS',
    'Soon',
    'From 45 days of perks',
    notYet,
    'NO PERKS',
    money(200),
    notYet,
  ]

  const SAYS: Record<keyof typeof SUPPORT, string[]> = {
    'tiers on their way': [...HEAD, 'Loading support options\u2026', ...FOOT],
    'no tiers': [...HEAD, SOON, ...FOOT],
    'a visitor': [
      ...HEAD,
      ...tiers('Create an account', 'Create an account'),
      ...FOOT,
    ],
    'a singer': [...HEAD, ...tiers('Donate', 'Soon'), ...FOOT],
    'a tester': [...HEAD, ...tiers('Managed account', 'Soon'), ...FOOT],
    'a supporter': [
      ...HEAD,
      'ANTHEM supporter',
      `until ${day('2027-07-23T12:00:00.000Z', 'numeric')}. Thank you.`,
      SOON,
      ...FOOT,
    ],
    'a supporter for good': [
      ...HEAD,
      'ANTHEM supporter',
      'Thank you.',
      SOON,
      ...FOOT,
    ],
  }

  it.each(Object.entries(SUPPORT))('%s', async (state, reach) => {
    await reach(draw)

    expect(saidIn(screen.getByTestId('donate-panel'))).toEqual(
      SAYS[state as keyof typeof SUPPORT],
    )
  })

  const AFTER: Record<keyof typeof FAILS, string[]> = {
    'our server says why': [WHY],
    'a gateway answers': ['Checkout failed: Bad Gateway'],
    'our server says nothing': ['Could not start the donation'],
    'nobody is there': [NOBODY_FOR_THE_APP, NOBODY],
  }

  it.each(Object.entries(FAILS))(
    'a donation that did not start: %s',
    async (way, fail) => {
      await donating(fail)(draw)

      expect(toasts()).toEqual(AFTER[way as keyof typeof FAILS])
    },
  )
})
