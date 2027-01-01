// ============================================================
// Every state of Settings › Credits: prices, codes and support
// ============================================================
//
// The panel with its prices, the card with the promo codes and the donation
// tiers, each by the way a person comes to it. credits-english.test.tsx holds
// each one to its words and credits-pseudo.test.tsx turns the language under
// it, and both go by these lists, so neither can leave out a state the other
// has.
//
// The server's own words, a plan's name, its badge and its perks, are here in
// capitals: they are data, and the same in every language.

import { fireEvent, screen } from '@solidjs/testing-library'
import type { FeaturedPromo, LaunchOffer } from '@/db/services/billing-service'
import type { Answer, State } from './credits-server'
import { holding, json, noWords, onOffer, pending, press, routes, settled, signedIn, type, } from './credits-server'

// ------------------------------------------------------------
// The prices
// ------------------------------------------------------------

const plan = (over: object): object => ({
  id: 'plan',
  kind: 'pack',
  label: 'PLAN',
  description: null,
  unit: null,
  amount: null,
  currency: 'eur',
  credits: null,
  badge: null,
  purchasable: false,
  ...over,
})

const TIERS = [
  plan({
    id: 'tier-ondevice',
    label: 'DEVICE',
    description: 'IN YOUR BROWSER',
    unit: 'SONG',
    amount: 0,
  }),
  plan({ id: 'tier-runpod-cpu', label: 'CPU', unit: 'SONG' }),
  plan({ id: 'tier-runpod-gpu', label: 'GPU', unit: 'SONG', credits: 1 }),
  plan({ id: 'tier-three', label: 'THREE', credits: 3 }),
  plan({ id: 'tier-money', label: 'MONEY', badge: 'NEW', amount: 250 }),
]

const PACKS = [
  plan({
    id: 'pack-starter',
    label: 'STARTER',
    amount: 500,
    credits: 30,
    purchasable: true,
    reference: { amount: 450, date: '2026-09-10' },
  }),
  plan({
    id: 'pack-stage',
    label: 'STAGE',
    badge: 'BEST',
    amount: 123456,
    credits: 1,
    purchasable: true,
  }),
  plan({ id: 'pack-later', label: 'LATER' }),
]

const DONATIONS = [
  plan({
    id: 'sup-fund',
    label: 'CHIME',
    badge: 'THANKS',
    amount: 300,
    entitlementDays: 30,
    perks: ['A BACKGROUND', 'A BADGE'],
    purchasable: true,
    reference: { amount: 300, date: '2026-09-10' },
  }),
  plan({
    id: 'sup-extras',
    label: 'CHORUS',
    amount: 900,
    entitlementDays: 90,
  }),
  plan({
    id: 'sup-day',
    label: 'DAY',
    amount: 100,
    entitlementDays: 1,
    purchasable: true,
  }),
  plan({ id: 'sup-voice', label: 'ANTHEM', amount: 1000, entitlementDays: 45 }),
  plan({
    id: 'sup-custom',
    label: 'CUSTOM',
    customAmount: true,
    entitlementDays: 30,
    purchasable: true,
  }),
  plan({
    id: 'sup-custom-2',
    label: 'CUSTOM TWO',
    customAmount: true,
    entitlementDays: 60,
  }),
  plan({
    id: 'sup-custom-day',
    label: 'CUSTOM DAY',
    customAmount: true,
    entitlementDays: 1,
  }),
  plan({
    id: 'sup-custom-days',
    label: 'CUSTOM DAYS',
    customAmount: true,
    entitlementDays: 45,
  }),
  plan({ id: 'sup-none', label: 'NO PERKS', amount: 200 }),
]

const SHOP = {
  currency: 'eur',
  tiers: TIERS,
  packs: PACKS,
  uvrModelCredits: { roformer: 1, 'demucs-6s': 2 },
  stripeConfigured: true,
  priceLists: [
    {
      path: '/api/billing/price-list.csv',
      publishedAt: '2026-10-14T09:00:00Z',
    },
    { path: '/api/billing/old.csv', publishedAt: '2026-09-25T22:30:00Z' },
  ],
}

/** What the prices are asked for and answered with. */
const prices = (shop: object = {}): Answer => json({ ...SHOP, ...shop })

/** Everything the server names in these lists, the longest first, for a
 *  reader that takes them out of a line one after the other. */
export const SERVER_WORDS = [
  'IN YOUR BROWSER',
  'A BACKGROUND',
  'CUSTOM DAYS',
  'CUSTOM DAY',
  'CUSTOM TWO',
  'NO PERKS',
  'A BADGE',
  'WELCOME',
  'STARTER',
  'ENCORE',
  'DEVICE',
  'CHORUS',
  'ANTHEM',
  'CUSTOM',
  'THANKS',
  'THREE',
  'MONEY',
  'STAGE',
  'LATER',
  'CHIME',
  'SONG',
  'BEST',
  'CPU',
  'GPU',
  'NEW',
  'DAY',
  'ONE',
]

/** The launch offer as an account that is on its way in it has it. */
export const OFFER: LaunchOffer = {
  state: 'counting',
  used: 2,
  goal: 5,
  deadline: '2026-10-23T23:59:59.999Z',
  bonusCredits: 30,
}

/** Where a singer can stand in it, for the parts that show it. */
export const STANDS = {
  'on the way': OFFER,
  'on a long way': { ...OFFER, goal: 12 },
  there: { ...OFFER, state: 'unlocked', used: 5 },
} satisfies Record<string, LaunchOffer>

/** What the badge says of a supporter, by what our server knows. */
export const SUPPORTERS = {
  'of a tier, until next year': ['ANTHEM', '2027-07-23T12:00:00.000Z'],
  'of a tier, until a day this year': ['ANTHEM', '2026-12-24T12:00:00.000Z'],
  'of a tier, for good': ['ANTHEM', null],
  'without a tier, until next year': [null, '2027-07-23T12:00:00.000Z'],
  'without a tier, for good': [' ', null],
} satisfies Record<string, [label: string | null, expiresAt: string | null]>

async function open(
  draw: () => void,
  answer: Answer,
  who: () => void = () => undefined,
): Promise<void> {
  who()
  routes.set('GET /api/billing/pricing', answer)
  draw()
  await settled()
}

const singer =
  (credits: number, rest: object = {}) =>
  (): void => {
    signedIn()
    holding(credits, rest)
  }

/** The panel with the prices. */
export const PRICES = {
  'prices on their way': (draw) => open(draw, pending),
  'prices that would not load': (draw) => open(draw, noWords),
  'a visitor': (draw) => open(draw, prices()),
  'a singer': (draw) => open(draw, prices(), singer(12)),
  'a singer on the way to more credits': (draw) =>
    open(draw, prices(), singer(3, { offer: OFFER })),
  'a singer with more credits waiting': (draw) =>
    open(draw, prices(), singer(0, { offer: { ...OFFER, state: 'unlocked' } })),
  'a shop that is closed': (draw) =>
    open(draw, prices(), singer(0, { stripeConfigured: false })),
  'packs with no way back': (draw) =>
    open(draw, prices({ withdrawal: { mode: 'waiver', days: 14 } })),
} satisfies Record<string, State>

/** A pack a singer presses Buy on, and what comes of it. */
export const buying =
  (answer: Answer): State =>
  async (draw) => {
    await PRICES['a singer'](draw)
    routes.set('POST /api/billing/checkout', answer)
    await press('pricing-buy')
  }

// ------------------------------------------------------------
// The cost guide
// ------------------------------------------------------------

/** What a song costs, opened, by what the band's split costs. */
export const GUIDE = {
  'with the full band': async (draw) => {
    await PRICES['a visitor'](draw)
    await press('credit-cost-chip')
  },
  'without it': async (draw) => {
    await open(draw, prices({ uvrModelCredits: { roformer: 3 } }))
    await press('credit-cost-chip')
  },
} satisfies Record<string, State>

// ------------------------------------------------------------
// The promo codes
// ------------------------------------------------------------

const GIFT: FeaturedPromo = {
  code: 'WELCOME',
  credits: 5,
  expiresAt: null,
  offer: {
    goal: 5,
    deadline: '2026-10-28T23:59:59.999Z',
    bonusCredits: 30,
  },
}

const GIFT_OF_ONE: FeaturedPromo = {
  code: 'ONE',
  credits: 1,
  expiresAt: null,
}

async function card(
  draw: () => void,
  promo: FeaturedPromo | null,
  who: () => void = () => undefined,
): Promise<void> {
  who()
  onOffer(promo)
  draw()
  await settled()
}

const claimed = (at?: string): object => ({
  redeemedPromos: [GIFT.code],
  promoClaims:
    at === undefined
      ? undefined
      : [{ code: GIFT.code, credits: 5, claimedAt: at }],
})

/** A gift the singer presses Claim on, and what comes of it. */
export const claiming =
  (answer: Answer): State =>
  async (draw) => {
    await card(draw, GIFT, singer(0))
    routes.set('POST /api/billing/promo/redeem', answer)
    await press('claim-promo-btn')
  }

/** A code a singer types, and what comes of it. */
export const redeeming =
  (answer: Answer): State =>
  async (draw) => {
    await card(draw, null, singer(0))
    routes.set('POST /api/billing/promo/redeem', answer)
    type('promo-input', 'ENCORE')
    await press('promo-submit-btn')
  }

/** What a code gives. */
export const credited = (credits: number): Answer =>
  json({
    success: true,
    code: 'ENCORE',
    creditsGranted: credits,
    newBalance: credits,
  })

const unconfirmed = (): void => signedIn({ emailVerified: false })

/** The mail that confirms the address, asked for again. */
export const resending =
  (answer: Answer): State =>
  async (draw) => {
    await card(draw, null, unconfirmed)
    routes.set('POST /api/auth/resend-verification', answer)
    fireEvent.click(screen.getByRole('button'))
    await settled()
  }

/** The card with the promo codes. */
export const CODES = {
  'a visitor, and nothing on offer': (draw) => card(draw, null),
  'a visitor, and the gift': (draw) => card(draw, GIFT),
  'a visitor, and a gift of one': (draw) => card(draw, GIFT_OF_ONE),
  'an address not confirmed yet': (draw) => card(draw, GIFT, unconfirmed),
  'the mail asked for again': resending(pending),
  'a singer, and nothing on offer': (draw) => card(draw, null, singer(0)),
  'a singer, and the gift': (draw) => card(draw, GIFT, singer(0)),
  'a singer, and a gift of one': (draw) => card(draw, GIFT_OF_ONE, singer(0)),
  'the gift being claimed': claiming(pending),
  'the gift claimed this year': (draw) =>
    card(draw, GIFT, singer(5, claimed('2026-10-09T10:00:00.000Z'))),
  'the gift claimed in another year': (draw) =>
    card(draw, GIFT, singer(5, claimed('2025-12-24T10:00:00.000Z'))),
  'the gift claimed on a day nobody kept': (draw) =>
    card(draw, GIFT, singer(5, claimed())),
  'a code taken': redeeming(credited(3)),
  'a code of one credit': redeeming(credited(1)),
  'no code at all': async (draw) => {
    await card(draw, null, singer(0))
    fireEvent.submit(screen.getByTestId('promo-input'))
    await settled()
  },
} satisfies Record<string, State>

// ------------------------------------------------------------
// The donations
// ------------------------------------------------------------

const donations = prices({ donations: DONATIONS })

const supporting = (who: keyof typeof SUPPORTERS): object => {
  const [sourceLabel, expiresAt] = SUPPORTERS[who]
  const source = 'donation:sup-voice'
  return {
    entitlements: [{ feature: 'supporter', source, sourceLabel, expiresAt }],
  }
}

/** A donation a singer presses Donate on, and what comes of it. */
export const donating =
  (answer: Answer): State =>
  async (draw) => {
    await SUPPORT['a singer'](draw)
    routes.set('POST /api/billing/checkout', answer)
    await press('donate-button')
  }

/** The donation tiers, under the packs. */
export const SUPPORT = {
  'tiers on their way': (draw) => open(draw, pending),
  'no tiers': (draw) => open(draw, prices()),
  'a visitor': (draw) => open(draw, donations),
  'a singer': (draw) => open(draw, donations, singer(0)),
  'a tester': (draw) =>
    open(draw, donations, () => signedIn({ isTestAccount: true })),
  'a supporter': (draw) =>
    open(draw, prices(), singer(0, supporting('of a tier, until next year'))),
  'a supporter for good': (draw) =>
    open(draw, prices(), singer(0, supporting('of a tier, for good'))),
} satisfies Record<string, State>
