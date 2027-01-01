// ============================================================
// Billing service (client) tests
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatSupporterExpiry } from '@/components/billing/billing-days'
import { formatTierPrice } from '@/components/billing/tier-price'
import * as AuthService from '@/db/services/auth-service'
import type { Pricing, PricingPlan } from '@/db/services/billing-service'
import { fetchAppGift, fetchFeaturedPromo, fetchPricing, isTierSoon, redeemPromoCode, startCheckout, stashExpectedCredits, supporterPlanId, takeExpectedCredits, withModelCredits, } from '@/db/services/billing-service'
import * as UserService from '@/db/services/user-service'
import { formatPrice, referencePriceLine } from '@/lib/price-format'
import { UVR_MODEL_CREDIT_MULTIPLIERS } from '../../workers/db-worker/src/billing-core'

/** Derived from the multiplier map so adding a registry model doesn't break
 *  these tests — what's under test is the derivation, not the model list. */
const creditsFor = (base: number): Record<string, number> =>
  Object.fromEntries(
    Object.entries(UVR_MODEL_CREDIT_MULTIPLIERS).map(([m, mult]) => [
      m,
      base * mult,
    ]),
  )

afterEach(() => {
  vi.restoreAllMocks()
})

describe('withModelCredits', () => {
  const gpuTier = (credits: number | null): PricingPlan => ({
    id: 'tier-runpod-gpu',
    kind: 'tier',
    label: 'Cloud GPU',
    description: null,
    unit: 'song',
    amount: null,
    currency: 'eur',
    credits,
    badge: null,
    purchasable: false,
  })
  const basePricing = (over: Partial<Pricing>): Pricing => ({
    currency: 'eur',
    tiers: [],
    packs: [],
    stripeConfigured: false,
    ...over,
  })

  it('keeps server-provided uvrModelCredits untouched', () => {
    const served = basePricing({
      uvrModelCredits: { mdx: 5, roformer: 9, karaoke: 9, ensemble: 12 },
    })
    expect(withModelCredits(served).uvrModelCredits).toEqual({
      mdx: 5,
      roformer: 9,
      karaoke: 9,
      ensemble: 12,
    })
  })

  it('derives costs from the GPU tier base when the backend predates the field', () => {
    const legacy = basePricing({ tiers: [gpuTier(1)] })
    expect(withModelCredits(legacy).uvrModelCredits).toEqual(creditsFor(1))
  })

  it('yields zero costs when the GPU tier is unmetered or absent', () => {
    expect(withModelCredits(basePricing({})).uvrModelCredits).toEqual(
      creditsFor(0),
    )
    expect(
      withModelCredits(basePricing({ tiers: [gpuTier(null)] })).uvrModelCredits,
    ).toEqual(creditsFor(0))
  })
})

describe('referencePriceLine', () => {
  it('writes the day out, and the amount as the price is written', () => {
    expect(
      referencePriceLine({
        currency: 'eur',
        reference: { amount: 123456, date: '2027-01-05' },
      }),
    ).toBe(`Price on 5 January 2027: ${formatPrice(123456, 'eur')}`)
  })

  it('says nothing without one: abroad, or from an older worker', () => {
    expect(referencePriceLine({ currency: 'eur' })).toBeNull()
    expect(referencePriceLine({ currency: 'eur', reference: null })).toBeNull()
  })
})

describe('formatPrice', () => {
  it('renders Soon / Free / a currency amount', () => {
    expect(formatPrice(null, 'eur')).toBe('Soon')
    expect(formatPrice(0, 'eur')).toBe('Free')
    expect(formatPrice(800, 'eur')).toContain('8')
  })
})

describe('formatTierPrice / isTierSoon', () => {
  it('shows a live credit-priced tier as its per-song cost, not "Soon"', () => {
    // GPU tier: no money price, priced in credits.
    const gpu = { amount: null, credits: 1, currency: 'eur' }
    expect(formatTierPrice(gpu)).toBe('1 credit')
    expect(isTierSoon(gpu)).toBe(false)
  })

  it('pluralizes multi-credit tiers', () => {
    expect(formatTierPrice({ amount: null, credits: 3, currency: 'eur' })).toBe(
      '3 credits',
    )
  })

  it('renders the free tier as "Free"', () => {
    const free = { amount: 0, credits: null, currency: 'eur' }
    expect(formatTierPrice(free)).toBe('Free')
    expect(isTierSoon(free)).toBe(false)
  })

  it('renders an unlaunched tier (no price, no credits) as "Soon"', () => {
    const soon = { amount: null, credits: null, currency: 'eur' }
    expect(formatTierPrice(soon)).toBe('Soon')
    expect(isTierSoon(soon)).toBe(true)
  })

  it('falls back to the money price for a money-priced tier', () => {
    expect(
      formatTierPrice({ amount: 500, credits: null, currency: 'eur' }),
    ).toContain('5')
  })
})

describe('fetchPricing', () => {
  it('returns null when no API base is configured', async () => {
    expect(await fetchPricing('')).toBeNull()
  })

  it('fetches pricing from the given base (deriving model costs when absent)', async () => {
    const body = {
      currency: 'eur',
      tiers: [],
      packs: [],
      stripeConfigured: false,
    }
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve(body),
    } as Response)
    expect(await fetchPricing('https://api.test')).toEqual({
      ...body,
      uvrModelCredits: creditsFor(0),
    })
  })

  it('throws on a non-ok response', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Server Error',
    } as Response)
    await expect(fetchPricing('https://api.test')).rejects.toThrow(
      'Failed to load pricing',
    )
  })
})

describe('fetchFeaturedPromo', () => {
  const LAUNCH = {
    code: 'LAUNCH',
    credits: 5,
    expiresAt: '2027-01-01T23:59:59.000Z',
  }

  function answer(body: unknown, ok = true) {
    return vi.spyOn(global, 'fetch').mockResolvedValue({
      ok,
      status: ok ? 200 : 503,
      json: () => Promise.resolve(body),
    } as Response)
  }

  it('returns the code the server features', async () => {
    const fetchSpy = answer({ promo: LAUNCH })
    expect(await fetchFeaturedPromo('https://api.test')).toEqual(LAUNCH)
    expect(fetchSpy.mock.calls[0]?.[0]).toBe(
      'https://api.test/api/billing/promo/featured',
    )
  })

  it('returns an offer that never ends', async () => {
    answer({ promo: { ...LAUNCH, expiresAt: null } })
    expect(await fetchFeaturedPromo('https://api.test')).toEqual({
      ...LAUNCH,
      expiresAt: null,
    })
  })

  it('keeps the launch offer terms the server states beside the code', async () => {
    const offer = {
      goal: 5,
      deadline: '2026-10-28T23:59:59.999Z',
      bonusCredits: 30,
    }
    answer({ promo: { ...LAUNCH, offer } })
    expect(await fetchFeaturedPromo('https://api.test')).toEqual({
      ...LAUNCH,
      offer,
    })
  })

  it.each([
    ['a deadline that does not parse', { deadline: 'soon' }],
    ['no bonus', { bonusCredits: 0 }],
    ['a fractional goal', { goal: 2.5 }],
  ])('keeps the code and drops offer terms with %s', async (_label, bad) => {
    const offer = {
      goal: 5,
      deadline: '2026-10-28T23:59:59.999Z',
      bonusCredits: 30,
      ...bad,
    }
    answer({ promo: { ...LAUNCH, offer } })
    expect(await fetchFeaturedPromo('https://api.test')).toEqual({
      ...LAUNCH,
      offer: null,
    })
  })

  it('returns null when nothing is featured', async () => {
    answer({ promo: null })
    expect(await fetchFeaturedPromo('https://api.test')).toBeNull()
  })

  it('does not ask when no API is configured', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch')
    expect(await fetchFeaturedPromo('')).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it.each([
    ['a server error', () => answer({ promo: LAUNCH }, false)],
    [
      'a network failure',
      () =>
        vi
          .spyOn(global, 'fetch')
          .mockRejectedValue(new TypeError('Failed to fetch')),
    ],
    [
      'credits that are not a number',
      () => answer({ promo: { ...LAUNCH, credits: 'five' } }),
    ],
    ['zero credits', () => answer({ promo: { ...LAUNCH, credits: 0 } })],
    ['an empty code', () => answer({ promo: { ...LAUNCH, code: '' } })],
    [
      'an end date that does not parse',
      () => answer({ promo: { ...LAUNCH, expiresAt: 'soon' } }),
    ],
  ])('returns null instead of throwing on %s', async (_label, arrange) => {
    arrange()
    await expect(fetchFeaturedPromo('https://api.test')).resolves.toBeNull()
  })
})

describe('startCheckout', () => {
  it('posts the planId and returns the checkout url', async () => {
    const spy = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ url: 'https://stripe.test/session' }),
    } as Response)

    const url = await startCheckout('pack-plus', 'https://api.test')
    expect(url).toBe('https://stripe.test/session')

    const [calledUrl, init] = spy.mock.calls[0]
    expect(calledUrl).toBe('https://api.test/api/billing/checkout')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(init?.body as string)).toEqual({ planId: 'pack-plus' })
  })

  it('surfaces the server error message', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 409,
      statusText: 'Conflict',
      json: () => Promise.resolve({ error: 'This plan is not available yet' }),
    } as Response)
    await expect(startCheckout('p', 'https://api.test')).rejects.toThrow(
      'This plan is not available yet',
    )
  })

  it('throws when no API is configured', async () => {
    await expect(startCheckout('p', '')).rejects.toThrow('not available')
  })
})

describe('expected-credits stash (checkout round trip)', () => {
  afterEach(() => {
    sessionStorage.clear()
    vi.useRealTimers()
  })

  it('round-trips balanceBefore + credits and clears on take', () => {
    stashExpectedCredits(12, 30)
    expect(takeExpectedCredits()).toBe(42)
    // One-shot: a page refresh of the success return must not re-watch.
    expect(takeExpectedCredits()).toBeNull()
  })

  it('expires an abandoned stash after the TTL', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-18T12:00:00Z'))
    stashExpectedCredits(0, 30)
    vi.setSystemTime(new Date('2026-07-18T14:00:01Z'))
    expect(takeExpectedCredits()).toBeNull()
  })

  it('rejects malformed and non-positive stashes', () => {
    sessionStorage.setItem('pitchperfect_pending_credits', 'not json')
    expect(takeExpectedCredits()).toBeNull()
    sessionStorage.setItem(
      'pitchperfect_pending_credits',
      JSON.stringify({ expectedMin: 0, ts: Date.now() }),
    )
    expect(takeExpectedCredits()).toBeNull()
  })

  it('returns null when nothing was stashed', () => {
    expect(takeExpectedCredits()).toBeNull()
  })
})

describe('formatSupporterExpiry', () => {
  const now = new Date('2026-07-28T00:00:00.000Z')

  // A bare "23 Jul" on a grant running into next year reads as already expired.
  it('includes the year when it differs from the current one', () => {
    expect(formatSupporterExpiry('2027-07-23T00:00:00.000Z', now)).toContain(
      '2027',
    )
  })

  it('omits the year for a same-year expiry', () => {
    expect(
      formatSupporterExpiry('2026-10-12T00:00:00.000Z', now),
    ).not.toContain('2026')
  })

  it('returns empty for missing or unparseable input', () => {
    expect(formatSupporterExpiry(null, now)).toBe('')
    expect(formatSupporterExpiry('', now)).toBe('')
    expect(formatSupporterExpiry('not-a-date', now)).toBe('')
  })
})

describe('supporterPlanId', () => {
  it('reads the tier id out of the grant source', () => {
    expect(supporterPlanId({ source: 'donation:sup-voice' })).toBe('sup-voice')
    expect(supporterPlanId({ source: 'manual' })).toBeNull()
    expect(supporterPlanId(null)).toBeNull()
  })
})

describe('redeemPromoCode', () => {
  it('throws an error if not signed in (missing Authorization header)', async () => {
    vi.spyOn(AuthService, 'requireAuth').mockResolvedValueOnce(true)
    vi.spyOn(UserService, 'getAuthHeaders').mockReturnValueOnce({})

    await expect(
      redeemPromoCode('CODE123', 'https://api.test'),
    ).rejects.toThrow('Please sign in to redeem promo codes.')
  })

  it('maps 401 responses to a friendly session expired message', async () => {
    vi.spyOn(AuthService, 'requireAuth').mockResolvedValueOnce(true)
    vi.spyOn(UserService, 'getAuthHeaders').mockReturnValueOnce({
      Authorization: 'Bearer token',
    })
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: () => Promise.resolve({}),
    } as Response)

    await expect(
      redeemPromoCode('CODE123', 'https://api.test'),
    ).rejects.toThrow('Your session has expired. Please log in again.')
  })

  it('redeems a code successfully', async () => {
    vi.spyOn(AuthService, 'requireAuth').mockResolvedValueOnce(true)
    vi.spyOn(UserService, 'getAuthHeaders').mockReturnValueOnce({
      Authorization: 'Bearer token',
    })
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          success: true,
          code: 'CODE123',
          creditsGranted: 50,
          newBalance: 150,
        }),
    } as Response)

    const result = await redeemPromoCode('CODE123', 'https://api.test')
    expect(result).toEqual({
      success: true,
      code: 'CODE123',
      creditsGranted: 50,
      newBalance: 150,
    })
  })
})

describe('fetchAppGift', () => {
  const GIFT = { songs: 5, endsAt: '2027-01-01T23:59:59.000Z' }

  function answer(body: unknown, ok = true) {
    return vi.spyOn(global, 'fetch').mockResolvedValue({
      ok,
      status: ok ? 200 : 503,
      json: () => Promise.resolve(body),
    } as Response)
  }

  it('returns the app gift the featured answer carries', async () => {
    const fetchSpy = answer({ promo: null, appGift: GIFT })
    expect(await fetchAppGift('https://api.test')).toEqual(GIFT)
    expect(fetchSpy.mock.calls[0]?.[0]).toBe(
      'https://api.test/api/billing/promo/featured',
    )
  })

  it('returns a gift that never ends', async () => {
    answer({ appGift: { songs: 5, endsAt: null } })
    expect(await fetchAppGift('https://api.test')).toEqual({
      songs: 5,
      endsAt: null,
    })
  })

  it.each([
    ['none running', { promo: null, appGift: null }],
    ['an older db-worker', { promo: null }],
    ['no songs', { appGift: { ...GIFT, songs: 0 } }],
    ['a fraction of a song', { appGift: { ...GIFT, songs: 2.5 } }],
    ['an end that does not parse', { appGift: { ...GIFT, endsAt: 'soon' } }],
  ])('returns null for %s', async (_label, body) => {
    answer(body)
    expect(await fetchAppGift('https://api.test')).toBeNull()
  })

  it('returns null when the server fails or the network does', async () => {
    answer({ appGift: GIFT }, false)
    expect(await fetchAppGift('https://api.test')).toBeNull()
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('offline'))
    expect(await fetchAppGift('https://api.test')).toBeNull()
  })
})
