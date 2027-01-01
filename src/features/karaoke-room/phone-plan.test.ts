// ============================================================
// The phone's own word: its store account pays for the subscription
// ============================================================
//
// After a new install nothing on the phone knows of the account, and the
// offer came up for somebody who already pays (the walk of 1 Jan 2027, cases
// R1 and R2). The iPhone itself knows.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { BillingMe } from '@/db/services/billing-service'

const billing = vi.hoisted(() => ({
  answer: (async () => Promise.resolve(null)) as () => Promise<unknown>,
}))
vi.mock('@/db/services/billing-service', () => ({
  fetchBillingMe: vi.fn(async () => billing.answer()),
}))
vi.mock('@/db/services/store-subscription-check', () => ({
  checkStoreSubscription: vi.fn(async () => Promise.resolve()),
}))

import { createRoot, createSignal } from 'solid-js'
import { setAuthToken } from '@/db/services/user-service'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { registerShellApi } from '@/stores/native-shell-store'
import { resetCloudOfferForTests, unaskedRefusal } from './cloud-offer-store'
import { awaitSubscription, karaokeSongs, refreshKaraokeSongs, resetKaraokeSongsForTests, } from './karaoke-songs'
import { askPhonePlan, createUntilFirstTap, planOnPhone, resetPhonePlanForTests, } from './phone-plan'

let unregister = (): void => undefined

/** A shell whose phone answers this; undefined has nothing to ask. */
function phone(answer?: () => Promise<boolean | null>): void {
  unregister()
  unregister = registerShellApi({
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('unavailable'),
      restore: async () => Promise.resolve('unavailable'),
      ...(answer === undefined ? {} : { phoneSubscribed: answer }),
    } as KaraokeSubscriptionApi,
  } as Parameters<typeof registerShellApi>[0])
}
const says = (value: boolean | null) => async (): Promise<boolean | null> =>
  Promise.resolve(value)

beforeEach(() => {
  localStorage.clear()
  setAuthToken(null)
  resetKaraokeSongsForTests()
  resetCloudOfferForTests()
  resetPhonePlanForTests()
  billing.answer = async () => Promise.resolve(null)
  phone()
})

describe('what the phone says', () => {
  it('a phone that pays is offered nothing unasked', async () => {
    phone(says(true))
    expect(planOnPhone()).toBe(false)

    expect(await askPhonePlan()).toBe(true)

    expect(planOnPhone()).toBe(true)
    expect(unaskedRefusal()).toBe('subscribed')
  })

  it('a phone that does not, or cannot be asked, changes nothing', async () => {
    for (const answer of [says(false), says(null), undefined]) {
      phone(answer)
      expect(await askPhonePlan()).toBe(false)
      expect(planOnPhone()).toBe(false)
      expect(unaskedRefusal()).toBeNull()
    }
  })

  it('a question that fails is no answer', async () => {
    phone(async () => Promise.reject(new Error('no')))
    expect(await askPhonePlan()).toBe(false)
  })

  it('a yes stands while the phone cannot say, and goes with its no', async () => {
    phone(says(true))
    await askPhonePlan()
    phone(says(null))
    await askPhonePlan()
    expect(planOnPhone()).toBe(true)

    phone(says(false))
    await askPhonePlan()
    expect(planOnPhone()).toBe(false)
  })

  it('has nothing to add for an account that is subscribed', async () => {
    phone(says(true))
    await askPhonePlan()
    billing.answer = async () =>
      Promise.resolve({
        creditBalance: 0,
        entitlements: [],
        stripeConfigured: false,
        songs: {
          left: 20,
          subscribed: true,
          renewsAt: '2099-01-01T00:00:00.000Z',
          perPeriod: 20,
          cap: 50,
        },
      } as unknown as BillingMe)
    setAuthToken('x.y.z')
    await refreshKaraokeSongs()

    expect(planOnPhone()).toBe(false)
  })

  it('has nothing to add while the songs are on their way here', async () => {
    phone(says(true))
    await askPhonePlan()
    let heard: () => void = () => undefined
    const waiting = awaitSubscription(
      async () =>
        new Promise((resolve) => {
          heard = () => {
            resolve(karaokeSongs())
          }
        }),
      { tries: 1 },
    )
    expect(planOnPhone()).toBe(false)

    heard()
    await waiting
    expect(planOnPhone()).toBe(true)
  })

  it('is asked once at a time', async () => {
    const answers: ((value: boolean) => void)[] = []
    const ask = vi.fn(
      async () =>
        new Promise<boolean>((resolve) => {
          answers.push(resolve)
        }),
    )
    phone(ask)
    const both = Promise.all([askPhonePlan(), askPhonePlan()])
    answers[0]?.(true)
    expect(await both).toEqual([true, true])
    expect(ask).toHaveBeenCalledOnce()
  })
})

describe('a page that is already up', () => {
  const setup = () =>
    createRoot((dispose) => {
      const [value, setValue] = createSignal(false)
      const [open, setOpen] = createSignal(true)
      return {
        dispose,
        setValue,
        setOpen,
        seen: createUntilFirstTap(value, open),
      }
    })
  const tap = (): void => {
    document.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  }

  it('follows an answer that comes before the first tap', () => {
    const { dispose, setValue, seen } = setup()
    setValue(true)
    expect(seen()).toBe(true)
    dispose()
  })

  it('stays as it is for one that comes after', () => {
    const { dispose, setValue, seen } = setup()
    tap()
    setValue(true)
    expect(seen()).toBe(false)
    dispose()
  })

  it('goes by the answer again the next time it opens', () => {
    const { dispose, setValue, setOpen, seen } = setup()
    tap()
    setValue(true)
    setOpen(false)
    setOpen(true)
    expect(seen()).toBe(true)
    dispose()
  })
})
