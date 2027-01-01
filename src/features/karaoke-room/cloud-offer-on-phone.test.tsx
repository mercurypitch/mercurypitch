// ============================================================
// The offer on a phone whose store account already pays
// ============================================================
//
// It never asks for a second subscription: it says that there is one and how
// to get to the songs. Nothing moves by itself (owner rule D2), so an
// account without it is told that Restore purchase moves it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BillingMe } from '@/db/services/billing-service'

const billing = vi.hoisted(() => ({ me: null as unknown }))
const events = vi.hoisted(() => ({ seen: [] as string[] }))
vi.mock('@/db/services/billing-service', () => ({
  fetchBillingMe: vi.fn(async () => Promise.resolve(billing.me)),
}))
vi.mock('@/db/services/store-subscription-check', () => ({
  checkStoreSubscription: vi.fn(async () => Promise.resolve()),
}))
vi.mock('@/db/services/singer-identity', () => ({
  ensureSingerIdentity: async () => Promise.resolve(true),
}))
vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackEvent: (name: string) => {
    events.seen.push(name)
  },
}))

import { render } from 'solid-js/web'
import { fetchBillingMe } from '@/db/services/billing-service'
import { setAuthToken } from '@/db/services/user-service'
import { EXERCISE_LONG_NOTE_LANTERN } from '@/lib/domain/exercise-contracts'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { registerShellApi } from '@/stores/native-shell-store'
import styles from './cloud-offer.module.css'
import { cloudOfferHeld, openCloudOffer, openRoomOffer, resetCloudOfferForTests, returnToCloudOffer, unaskedRefusal, } from './cloud-offer-store'
import { CloudOffer } from './CloudOffer'
import { awaitSubscription, refreshKaraokeSongs, resetKaraokeSongsForTests, } from './karaoke-songs'
import { askPhonePlan, resetPhonePlanForTests } from './phone-plan'

/** A session's token, as the worker shapes it; nothing here checks it. */
function token(sub: string): string {
  const part = (value: unknown): string => btoa(JSON.stringify(value))
  const exp = Math.floor(Date.now() / 1000) + 86_400
  return `${part({ alg: 'none' })}.${part({ sub, provider: 'apple', exp })}.x`
}
const songs = (subscribed: boolean): BillingMe =>
  ({
    creditBalance: 0,
    entitlements: [],
    stripeConfigured: false,
    songs: {
      left: subscribed ? 20 : 0,
      subscribed,
      renewsAt: subscribed ? '2099-01-01T00:00:00.000Z' : null,
      perPeriod: 20,
      cap: 50,
    },
  }) as unknown as BillingMe

let pays: () => Promise<boolean | null>
const restore = vi.fn(async () => Promise.resolve('restored' as const))
const subscribe = vi.fn(async () => Promise.resolve('cancelled' as const))
const onAccount = vi.fn()
const onSignInFirst = vi.fn()
let undo: (() => void)[] = []

function show(): void {
  const host = document.createElement('div')
  document.body.append(host)
  undo.push(
    render(
      () => <CloudOffer onAccount={onAccount} onSignInFirst={onSignInFirst} />,
      host,
    ),
    () => {
      host.remove()
    },
  )
}
const settle = async (): Promise<void> => {
  for (let i = 0; i < 6; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}
const card = (): HTMLElement | null =>
  document.querySelector('[data-testid="cloud-on-phone"]')
/** The large button, and whether the foot's Restore purchase waits. */
const large = (): string | undefined =>
  card()?.querySelector(`.${styles.subscribe}`)?.textContent?.trim()
const foot = (): HTMLButtonElement | null =>
  card()?.querySelector<HTMLButtonElement>(`.${styles.footer} button`) ?? null
const offer = (): HTMLElement | null =>
  document.querySelector('[data-testid="cloud-offer"]')
const press = (name: string): void => {
  const found = [...document.querySelectorAll('button')].find(
    (button) => button.textContent?.trim() === name,
  )
  if (found === undefined) throw new Error(`no button ${name}`)
  found.click()
}

beforeEach(() => {
  localStorage.clear()
  setAuthToken(null)
  billing.me = null
  events.seen = []
  resetKaraokeSongsForTests()
  resetCloudOfferForTests()
  resetPhonePlanForTests()
  vi.clearAllMocks()
  pays = async () => Promise.resolve(true)
  undo = [
    registerShellApi({
      pushSettings: vi.fn(),
      karaokeSubscription: {
        subscribe,
        restore,
        offer: async () =>
          Promise.resolve({ priceText: '€4.99', title: 'Mercury Pitch Cloud' }),
        phoneSubscribed: async () => pays(),
      } as KaraokeSubscriptionApi,
    }),
  ]
})
afterEach(() => {
  for (const done of undo.reverse()) done()
  resetCloudOfferForTests()
})

describe('with nobody signed in', () => {
  it('says so, and offers the sign-in instead of Subscribe', async () => {
    await askPhonePlan()
    show()
    openCloudOffer('settings')
    await settle()

    expect(offer()).toBeNull()
    expect(card()?.textContent).toContain("You're subscribed")
    expect(card()?.textContent).toContain('Sign in to use your songs.')
    expect(card()?.textContent).not.toContain('Subscribe')
    // Nothing was offered, so nothing is counted as an offer seen.
    expect(events.seen).toEqual([])

    press('Sign in')
    expect(onSignInFirst).toHaveBeenCalledOnce()
    expect(cloudOfferHeld()).toBe(true)
    expect(subscribe).not.toHaveBeenCalled()
  })

  it('has a way on with another account, and Restore purchase', async () => {
    await askPhonePlan()
    show()
    openCloudOffer('settings')
    await settle()

    billing.me = songs(true)
    press('Restore purchase')
    await settle()
    expect(restore).toHaveBeenCalledOnce()
    expect(
      document.querySelector('[data-testid="cloud-subscribed"]'),
    ).not.toBeNull()

    resetCloudOfferForTests()
    resetKaraokeSongsForTests()
    openCloudOffer('settings')
    await settle()
    press('Use another account')
    expect(onAccount).toHaveBeenCalledOnce()
    expect(cloudOfferHeld()).toBe(true)
  })
})

describe('after the sign-in', () => {
  const back = async (me: BillingMe | null): Promise<void> => {
    await askPhonePlan()
    show()
    openCloudOffer('settings')
    await settle()
    press('Sign in')
    billing.me = me
    setAuthToken(token('singer-a'))
    await returnToCloudOffer(true)
    await settle()
  }

  it('the account that has it reads its songs', async () => {
    await back(songs(true))

    expect(card()).toBeNull()
    expect(
      document.querySelector('[data-testid="cloud-subscribed"]')?.textContent,
    ).toContain('20 songs a month are yours.')
  })

  it('an account without it is told where it is, and only its tap moves it', async () => {
    await back(songs(false))

    expect(card()?.textContent).toContain(
      "This account doesn't have it yet. Restore purchase moves it here from any other account.",
    )
    expect(restore).not.toHaveBeenCalled()
    billing.me = songs(true)
    press('Restore purchase')
    await settle()
    expect(restore).toHaveBeenCalledOnce()
  })

  it('nothing is said of the account while our server is silent', async () => {
    await back(null)

    expect(card()?.textContent).not.toContain('another account')
    expect(card()?.textContent).toContain(
      'Our servers could not be reached. Try again in a moment.',
    )
    billing.me = songs(true)
    press('Retry')
    await settle()
    expect(
      document.querySelector('[data-testid="cloud-subscribed"]'),
    ).not.toBeNull()
  })
})

// A tap meant for the button that was there moved the subscription to the
// account just signed in (the second reader's walk, 1 Jan 2027).
describe('Restore purchase never comes up under the finger', () => {
  it('stands at the foot all along, and waits while the account is asked', async () => {
    let answer: (me: BillingMe) => void = () => undefined
    await askPhonePlan()
    show()
    openCloudOffer('settings')
    await settle()
    expect(foot()?.textContent).toBe('Restore purchase')
    press('Sign in')
    vi.mocked(fetchBillingMe).mockImplementationOnce(
      async () =>
        new Promise((resolve) => {
          answer = resolve
        }),
    )
    setAuthToken(token('singer-a'))
    const back = returnToCloudOffer(true)
    await settle()
    expect(large()).toBe('Looking for your songs…')
    expect(foot()?.textContent).toBe('Restore purchase')
    expect(foot()?.disabled).toBe(true)

    answer(songs(false))
    await back
    await settle()
    expect(large()).toBe('Done')
    expect(foot()?.textContent).toBe('Restore purchase')
    expect(foot()?.disabled).toBe(false)
    press('Done')
    expect(cloudOfferHeld()).toBe(false)
    expect(restore).not.toHaveBeenCalled()
  })

  it('a touched page with our server silent stays until Retry', async () => {
    await askPhonePlan()
    setAuthToken(token('singer-a'))
    show()
    openCloudOffer('settings')
    await settle()
    expect(large()).toBe('Retry')
    document.dispatchEvent(new Event('pointerdown', { bubbles: true }))

    billing.me = songs(false)
    await refreshKaraokeSongs()
    await settle()
    expect(large()).toBe('Retry')
    expect(card()?.textContent).not.toContain('Restore purchase moves')

    press('Retry')
    await settle()
    expect(large()).toBe('Done')
    expect(restore).not.toHaveBeenCalled()
  })

  it('an account our server names late is told of its songs, not offered them', async () => {
    await askPhonePlan()
    setAuthToken(token('singer-a'))
    show()
    openCloudOffer('settings')
    await settle()
    expect(large()).toBe('Retry')

    billing.me = songs(true)
    await refreshKaraokeSongs()
    await settle()
    expect(offer()).toBeNull()
    expect(
      document.querySelector('[data-testid="cloud-subscribed"]'),
    ).not.toBeNull()
  })
})

// A purchase made signed out is carried to the account after the sign-in, and
// can take longer than the sheet asks for (the second reader, 1 Jan 2027).
describe('while the songs are on their way', () => {
  it.each([
    ['untouched', false],
    ['touched', true],
  ])('no price comes up, then they are here, %s', async (_, touched) => {
    await askPhonePlan()
    setAuthToken(token('singer-a'))
    billing.me = songs(false)
    await refreshKaraokeSongs()
    show()
    openCloudOffer('settings')
    await settle()
    expect(large()).toBe('Done')

    let hear: () => void = () => undefined
    const waiting = awaitSubscription(async (asked) => {
      if (asked === 0) {
        await new Promise<void>((resolve) => {
          hear = resolve
        })
      }
      return refreshKaraokeSongs()
    })
    await settle()
    expect(offer()).toBeNull()
    expect(large()).toBe('Looking for your songs…')
    expect(foot()?.disabled).toBe(true)

    if (touched) {
      document.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    }
    billing.me = songs(true)
    hear()
    await waiting
    await settle()
    expect(offer()).toBeNull()
    expect(
      document.querySelector('[data-testid="cloud-subscribed"]')?.textContent,
    ).toContain('20 songs a month are yours.')
  })
})

it('a premium room opened on it counts no offer either', async () => {
  await askPhonePlan()
  show()
  openRoomOffer(EXERCISE_LONG_NOTE_LANTERN)
  await settle()

  expect(card()).not.toBeNull()
  expect(events.seen).toEqual([])
})

it('closing it is no Not now: an offer may still come once the phone stops paying', async () => {
  await askPhonePlan()
  show()
  openCloudOffer('settings')
  await settle()
  card()?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  )
  await settle()
  expect(cloudOfferHeld()).toBe(false)

  pays = async () => Promise.resolve(false)
  await askPhonePlan()
  expect(unaskedRefusal()).toBeNull()
})

describe('an answer that comes late', () => {
  let answer: (value: boolean) => void = () => undefined
  beforeEach(() => {
    pays = async () =>
      new Promise((resolve) => {
        answer = resolve
      })
  })

  it('takes the offer away before anybody has touched it', async () => {
    show()
    openCloudOffer('settings')
    await settle()
    expect(offer()).not.toBeNull()

    answer(true)
    await settle()
    expect(offer()).toBeNull()
    expect(card()).not.toBeNull()
  })

  it('leaves the offer as it is once it was touched', async () => {
    show()
    openCloudOffer('settings')
    await settle()
    document.dispatchEvent(new Event('pointerdown', { bubbles: true }))

    answer(true)
    await settle()
    expect(offer()).not.toBeNull()
    expect(card()).toBeNull()
  })
})

it('a phone that does not pay sees the offer', async () => {
  pays = async () => Promise.resolve(false)
  show()
  openCloudOffer('settings')
  await settle()
  await refreshKaraokeSongs()

  expect(offer()).not.toBeNull()
  expect(events.seen).toHaveLength(1)
})
