import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as LaunchGiftStore from './launch-gift-store'

interface Offer {
  code: string
  credits: number
  expiresAt: string | null
  offer?: { goal: number; deadline: string; bonusCredits: number } | null
}

/** The launch offer's terms for a claim made on NOW's day. */
const TERMS = {
  goal: 5,
  deadline: '2026-11-03T23:59:59.999Z',
  bonusCredits: 30,
}

const LAUNCH: Offer = {
  code: 'LAUNCH',
  credits: 5,
  expiresAt: '2027-01-01T23:59:59.000Z',
}
const NOW = Date.parse('2026-10-20T12:00:00.000Z')
const MINUTE = 60_000

const mocks = vi.hoisted(() => ({
  signedIn: true,
  accountId: 'user-1' as string | null,
  fetchBillingMe: vi.fn(),
  redeemPromoCode: vi.fn(),
  trackEvent: vi.fn(),
  showNotification: vi.fn(),
  loadFeaturedPromo: vi.fn(async () => {}),
  offer: null as Offer | null,
}))

vi.mock('@/db/services/auth-service', () => ({
  hasValidToken: () => mocks.signedIn,
  currentAccountId: () => mocks.accountId,
}))
vi.mock('@/db/services/billing-service', () => ({
  fetchBillingMe: mocks.fetchBillingMe,
  redeemPromoCode: mocks.redeemPromoCode,
}))
vi.mock('./billing-store', () => ({ refreshBalance: () => {} }))
vi.mock('@/lib/analytics', () => ({ trackEvent: mocks.trackEvent }))
vi.mock('./notifications-store', () => ({
  showNotification: mocks.showNotification,
}))
vi.mock('./promo-store', () => ({
  offeredPromo: () => mocks.offer,
  loadFeaturedPromo: mocks.loadFeaturedPromo,
}))

function me(claims: { code: string; credits: number; claimedAt: string }[]) {
  return {
    creditBalance: claims.reduce((sum, claim) => sum + claim.credits, 0),
    entitlements: [],
    redeemedPromos: claims.map((claim) => claim.code),
    promoClaims: claims,
    stripeConfigured: true,
  }
}

function claimedAgo(ms: number, credits = 5) {
  return {
    code: 'LAUNCH',
    credits,
    claimedAt: new Date(NOW - ms).toISOString(),
  }
}

const CONFIRMED = { upgraded: true, verified: true }

async function freshStore(): Promise<typeof LaunchGiftStore> {
  vi.resetModules()
  return import('./launch-gift-store')
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
  localStorage.clear()
  mocks.signedIn = true
  mocks.accountId = 'user-1'
  mocks.offer = LAUNCH
  mocks.fetchBillingMe.mockResolvedValue(me([]))
})

describe('the claims of the account signed in here', () => {
  it('knows nothing until /me has answered', async () => {
    const store = await freshStore()
    expect(store.giftClaimed()).toBe(false)
    expect(store.giftWaiting()).toBeNull()
  })

  it('knows the code on offer is claimed once /me lists it', async () => {
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(3 * 60 * MINUTE)]))
    const store = await freshStore()

    await store.syncPromoClaims(CONFIRMED)

    expect(store.giftClaimed()).toBe(true)
    expect(store.giftWaiting()).toBeNull()
  })

  it('offers the one-tap claim to a confirmed account that has not claimed', async () => {
    const store = await freshStore()

    await store.syncPromoClaims(CONFIRMED)

    expect(store.giftClaimed()).toBe(false)
    expect(store.giftWaiting()).toEqual(LAUNCH)
  })

  it('offers no claim to an account whose email is not confirmed', async () => {
    const store = await freshStore()

    await store.syncPromoClaims({ upgraded: true, verified: false })

    expect(store.giftWaiting()).toBeNull()
  })

  it('forgets the account at sign-out, without asking /me', async () => {
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(3 * 60 * MINUTE)]))
    const store = await freshStore()
    await store.syncPromoClaims(CONFIRMED)

    mocks.signedIn = false
    await store.syncPromoClaims(null)

    expect(store.giftClaimed()).toBe(false)
    expect(mocks.fetchBillingMe).toHaveBeenCalledTimes(1)
  })

  it('never asks /me for an anonymous account', async () => {
    const store = await freshStore()
    await store.syncPromoClaims({ upgraded: false, verified: false })
    expect(mocks.fetchBillingMe).not.toHaveBeenCalled()
  })
})

describe('saying the gift landed', () => {
  it('says a fresh claim once, and counts it once', async () => {
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(2 * MINUTE)]))
    const store = await freshStore()

    await store.syncPromoClaims(CONFIRMED)
    await store.syncPromoClaims(CONFIRMED)

    expect(mocks.showNotification).toHaveBeenCalledTimes(1)
    expect(mocks.showNotification).toHaveBeenCalledWith(
      '5 credits added. Try one in Karaoke Night.',
      'success',
    )
    expect(mocks.trackEvent).toHaveBeenCalledTimes(1)
    expect(mocks.trackEvent).toHaveBeenCalledWith('promo_claimed')
  })

  it('says nothing when the sign-in claimed nothing', async () => {
    // Already claimed on a deleted account, the code full, an address another
    // account holds: the worker claims nothing, and /me lists no claim.
    mocks.fetchBillingMe.mockResolvedValue(me([]))
    const store = await freshStore()

    await store.syncPromoClaims(CONFIRMED)

    expect(mocks.showNotification).not.toHaveBeenCalled()
    expect(mocks.trackEvent).not.toHaveBeenCalled()
  })

  it('says a claim once across a reload of the page', async () => {
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(2 * MINUTE)]))
    const first = await freshStore()
    await first.syncPromoClaims(CONFIRMED)
    expect(mocks.showNotification).toHaveBeenCalledTimes(1)

    // A reload is a new module over the same localStorage, still inside the
    // half hour in which the claim is news.
    vi.setSystemTime(NOW + 5 * MINUTE)
    const reloaded = await freshStore()
    await reloaded.syncPromoClaims(CONFIRMED)

    expect(mocks.showNotification).toHaveBeenCalledTimes(1)
    expect(mocks.trackEvent).toHaveBeenCalledTimes(1)
    expect(reloaded.giftClaimed()).toBe(true)
  })

  it('stays quiet about a claim the singer has had for hours', async () => {
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(31 * MINUTE)]))
    const store = await freshStore()

    await store.syncPromoClaims(CONFIRMED)

    expect(mocks.showNotification).not.toHaveBeenCalled()
    expect(mocks.trackEvent).not.toHaveBeenCalled()
  })

  it('stays quiet about a claim made with the Claim button', async () => {
    const store = await freshStore()
    store.recordPromoClaim(claimedAgo(0))
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(0)]))

    await store.syncPromoClaims(CONFIRMED)

    expect(mocks.showNotification).not.toHaveBeenCalled()
    expect(mocks.trackEvent).toHaveBeenCalledTimes(1)
    expect(store.giftClaimed()).toBe(true)
  })

  // Owner decision, 14 October 2026: the claim toasts stay short. The offer
  // is said under the gift before the claim, and by the tracker after it.
  it.each(['counting', 'lapsed', 'used', 'unlocked'])(
    'adds nothing about the offer when /me reports it %s',
    async (state) => {
      mocks.fetchBillingMe.mockResolvedValue({
        ...me([claimedAgo(2 * MINUTE)]),
        offer: { state, used: 5, ...TERMS },
      })
      const store = await freshStore()

      await store.syncPromoClaims(CONFIRMED)

      expect(mocks.showNotification).toHaveBeenCalledWith(
        '5 credits added. Try one in Karaoke Night.',
        'success',
      )
    },
  )

  it('leaves the offer out of the confirm link toast while it counts', async () => {
    mocks.fetchBillingMe.mockResolvedValue({
      ...me([claimedAgo(MINUTE)]),
      offer: { state: 'counting', used: 0, ...TERMS },
    })
    const store = await freshStore()

    expect(await store.confirmedGiftMessage()).toBe(
      'Email confirmed. 5 credits added.',
    )
  })

  it('lets the confirm link say it, in its own words, and only once', async () => {
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(MINUTE)]))
    const store = await freshStore()

    const confirmed = store.confirmedGiftMessage()
    const synced = store.syncPromoClaims(CONFIRMED)
    const [message] = await Promise.all([confirmed, synced])

    expect(message).toBe('Email confirmed. 5 credits added.')
    expect(mocks.showNotification).not.toHaveBeenCalled()
    expect(mocks.trackEvent).toHaveBeenCalledTimes(1)
  })

  // Account holders see credits here, so the toasts say credits, and one
  // credit is one credit: "1 credits added" read as a typo.
  it.each([
    [1, 'Email confirmed. 1 credit added.'],
    [5, 'Email confirmed. 5 credits added.'],
  ])('names a %i-credit claim in the confirm toast', async (credits, says) => {
    mocks.offer = { ...LAUNCH, credits }
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(MINUTE, credits)]))
    const store = await freshStore()

    expect(await store.confirmedGiftMessage()).toBe(says)
  })

  it.each([
    [1, '1 credit added. Try one in Karaoke Night.'],
    [5, '5 credits added. Try one in Karaoke Night.'],
  ])('names a %i-credit claim in the sign-in toast', async (credits, says) => {
    mocks.offer = { ...LAUNCH, credits }
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(MINUTE, credits)]))
    const store = await freshStore()

    await store.syncPromoClaims(CONFIRMED)

    expect(mocks.showNotification).toHaveBeenCalledWith(says, 'success')
  })

  // Guitar Night and Drum Night spend a credit on their own band split, so
  // each says that instead of sending the player to Karaoke Night.
  it.each([
    [1, '1 credit added. One line for one credit.'],
    [5, '5 credits added. A line for 5.'],
  ])(
    'lets a room say what a %i-credit claim does there',
    async (credits, says) => {
      mocks.offer = { ...LAUNCH, credits }
      mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(MINUTE, credits)]))
      const store = await freshStore()

      await store.syncPromoClaims(CONFIRMED, (n) =>
        n === 1 ? 'One line for one credit.' : `A line for ${n}.`,
      )

      expect(mocks.showNotification).toHaveBeenCalledWith(says, 'success')
    },
  )

  it.each([
    [1, '1 credit added. Try one in Karaoke Night.'],
    [5, '5 credits added. Try one in Karaoke Night.'],
  ])('names a %i-credit claim made with one tap', async (credits, says) => {
    mocks.offer = { ...LAUNCH, credits }
    mocks.redeemPromoCode.mockResolvedValue({
      code: 'LAUNCH',
      creditsGranted: credits,
    })
    const store = await freshStore()

    await store.claimGiftNow()

    expect(mocks.showNotification).toHaveBeenCalledWith(says, 'success')
  })

  it('leaves the plain confirm toast when the link opened signed out', async () => {
    mocks.signedIn = false
    const store = await freshStore()

    expect(await store.confirmedGiftMessage()).toBeNull()
    expect(mocks.fetchBillingMe).not.toHaveBeenCalled()
  })
})

describe('a sign-up made beside the gift', () => {
  it('says the gift waits for the confirm link, in the words the ask used', async () => {
    const store = await freshStore()
    expect(store.signUpGiftMessage()).toBe(
      'Confirm your email to get up to 5 free song separations.',
    )
  })

  it('adds what using the gift earns while the server states an offer', async () => {
    mocks.offer = { ...LAUNCH, offer: TERMS }
    const store = await freshStore()
    expect(store.signUpGiftMessage()).toBe(
      'Confirm your email to get up to 5 free song separations. Use all 5 by 3 November and your next credit pack comes with 30 extra credits.',
    )
  })

  it('leaves the offer out once its day has passed', async () => {
    mocks.offer = { ...LAUNCH, offer: TERMS }
    vi.setSystemTime(Date.parse(TERMS.deadline) + 1)
    const store = await freshStore()
    expect(store.signUpGiftMessage()).toBe(
      'Confirm your email to get up to 5 free song separations.',
    )
  })

  it('names a one-credit gift in the singular', async () => {
    mocks.offer = { ...LAUNCH, credits: 1 }
    const store = await freshStore()
    expect(store.signUpGiftMessage()).toBe(
      'Confirm your email to get 1 free song separation.',
    )
  })

  it('says nothing of credits when none are on offer', async () => {
    mocks.offer = null
    const store = await freshStore()
    expect(store.signUpGiftMessage()).toBeNull()
  })

  it('hears the gift ran out when it did before the link was opened', async () => {
    const store = await freshStore()
    store.signUpGiftMessage()
    mocks.offer = null

    expect(await store.confirmedGiftMessage()).toBe(
      'The launch gift has run out. Your account is ready.',
    )
    expect(mocks.trackEvent).not.toHaveBeenCalled()
  })

  it('hears it ran out after a Google sign-up too, once', async () => {
    const store = await freshStore()
    store.rememberGiftOffered(LAUNCH)
    mocks.offer = null

    await store.syncPromoClaims(CONFIRMED)
    await store.syncPromoClaims(CONFIRMED)

    expect(mocks.showNotification).toHaveBeenCalledTimes(1)
    expect(mocks.showNotification).toHaveBeenCalledWith(
      'The launch gift has run out. Your account is ready.',
      'info',
    )
  })

  it('hears nothing of a run-out while the code is still on offer', async () => {
    // This address claimed it on an account since deleted: nothing to say.
    const store = await freshStore()
    store.signUpGiftMessage()

    expect(await store.confirmedGiftMessage()).toBeNull()
    expect(mocks.showNotification).not.toHaveBeenCalled()
  })

  it('waits for an unconfirmed account rather than calling it run out', async () => {
    const store = await freshStore()
    store.rememberGiftOffered(LAUNCH)
    mocks.offer = null

    await store.syncPromoClaims({ upgraded: true, verified: false })

    expect(mocks.showNotification).not.toHaveBeenCalled()
  })

  it('forgets a promise more than two weeks old', async () => {
    const store = await freshStore()
    store.rememberGiftOffered(LAUNCH, NOW - store.GIFT_EXPECTED_MS - MINUTE)
    mocks.offer = null

    expect(await store.confirmedGiftMessage()).toBeNull()
  })
})

// The header and the confirm banner call these without waiting on them, so a
// failed read must end in no toast, never in an unhandled rejection.
describe('in another language', () => {
  /** The store of a page in German. */
  const german = async (): Promise<typeof LaunchGiftStore> => {
    const store = await freshStore()
    const { loadLocale } = await import('@/lib/i18n/copy')
    const { setAppLocale } = await import('@/lib/i18n/locale')
    await loadLocale('de')
    setAppLocale('de')
    return store
  }
  /** A line without the marks that hold its words together. */
  const plain = (line: unknown): string =>
    String(line)
      .replace(/\u00a0/g, ' ')
      .replace(/\u2060/g, '')

  it('says the gift waits for the confirm link, and what using it earns', async () => {
    mocks.offer = { ...LAUNCH, offer: TERMS }
    const store = await german()
    expect(plain(store.signUpGiftMessage())).toBe(
      'Bestätige deine E-Mail-Adresse, dann kannst du bis zu 5 Songs kostenlos in Gesang und Musik trennen. Nutze alle 5 bis zum 3. November, dann reicht dein nächstes Guthabenpaket für bis zu 30 Songs mehr.',
    )
  })

  it('says the gift landed, and what it does here', async () => {
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(MINUTE)]))
    const store = await german()
    await store.syncPromoClaims({ upgraded: true, verified: true })
    expect(
      mocks.showNotification.mock.calls.map(([line]) => plain(line)),
    ).toEqual([
      'Guthaben für bis zu 5 Songs ist da. Probier es in Karaoke Night aus.',
    ])
  })

  it('says it behind a good confirm link too', async () => {
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(MINUTE)]))
    const store = await german()
    expect(plain(await store.confirmedGiftMessage())).toBe(
      'E-Mail-Adresse bestätigt. Guthaben für bis zu 5 Songs ist da.',
    )
  })

  it('says that others have taken all of it', async () => {
    const store = await german()
    store.signUpGiftMessage()
    mocks.offer = null
    expect(plain(await store.confirmedGiftMessage())).toBe(
      'Das Geschenk zum Start ist vergriffen. Dein Konto ist eingerichtet.',
    )
  })
})

describe('a read that fails', () => {
  it('leaves the header with nothing to say, and no rejection', async () => {
    const store = await freshStore()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mocks.fetchBillingMe.mockRejectedValue(new Error('offline'))

    await expect(store.syncPromoClaims(CONFIRMED)).resolves.toBeUndefined()
    expect(store.giftClaimed()).toBe(false)
    expect(mocks.showNotification).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it('leaves the confirm link its plain toast', async () => {
    const store = await freshStore()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mocks.fetchBillingMe.mockRejectedValue(new Error('offline'))

    await expect(store.confirmedGiftMessage()).resolves.toBeNull()
    // And the next sync is not held back by a confirm that never finished.
    mocks.fetchBillingMe.mockResolvedValue(me([claimedAgo(MINUTE)]))
    await store.syncPromoClaims(CONFIRMED)
    expect(mocks.showNotification).toHaveBeenCalledWith(
      '5 credits added. Try one in Karaoke Night.',
      'success',
    )
    warn.mockRestore()
  })
})
