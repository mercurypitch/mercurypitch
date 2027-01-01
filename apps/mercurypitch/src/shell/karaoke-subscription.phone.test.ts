// ============================================================
// Manage subscription on an iPhone that pays: Apple's page, over the app
// ============================================================
//
// A subscription bought in TestFlight stands on no page outside the app, so
// where the phone itself pays, Manage opens Apple's page over it
// (PhoneSubscriptionsPlugin.swift). RevenueCat's page stays for an account
// whose subscription is another phone's or another store's.

import { createMobileRuntimeProbe } from '@irchiinnuss/mobile-runtime/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PhoneIdentity } from './karaoke-subscription'
import { createKaraokeSubscription, MANAGE_WAIT_MS, PHONE_ASK_MS, } from './karaoke-subscription'

const asUser = async (): Promise<string | null> => Promise.resolve('user-7f3a')

const who = (signedOut: boolean): PhoneIdentity => ({
  accountHeld: () => !signedOut,
  accountId: () => (signedOut ? null : 'singer-a'),
  anonymousId: () => 'device-1',
  signedOut: () => signedOut,
})

function setup(
  over: {
    signedOut?: boolean
    pays?: () => Promise<boolean | null>
    show?: () => Promise<boolean>
  } = {},
) {
  const probe = createMobileRuntimeProbe()
  const openStorePage = vi.fn()
  const show = vi.fn(over.show ?? (async () => Promise.resolve(true)))
  const pays = vi.fn(over.pays ?? (async () => Promise.resolve(true)))
  const api = createKaraokeSubscription(probe.runtime, asUser, {
    phone: who(over.signedOut === true),
    openStorePage,
    phonePage: { pays, show },
  })
  const opens = (): number => probe.calls.customerCenterOpens
  return { api, show, pays, openStorePage, opens }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('Manage subscription', () => {
  it("opens Apple's page where the phone pays, and no other", async () => {
    const { api, show, openStorePage, opens } = setup()

    expect(await api.manage?.()).toBe('opened')

    expect(show).toHaveBeenCalledOnce()
    expect(opens()).toBe(0)
    expect(openStorePage).not.toHaveBeenCalled()
  })

  it("opens Apple's page signed out, without asking anybody who it is", async () => {
    const { api, show, opens } = setup({
      signedOut: true,
      pays: async () => Promise.resolve(null),
    })

    expect(await api.manage?.()).toBe('opened')
    expect(show).toHaveBeenCalledOnce()
    expect(opens()).toBe(0)
  })

  it.each([false, null])(
    "opens RevenueCat's page for an account whose phone says %s",
    async (said) => {
      const { api, show, opens } = setup({
        pays: async () => Promise.resolve(said),
      })

      expect(await api.manage?.()).toBe('opened')
      expect(opens()).toBe(1)
      expect(show).not.toHaveBeenCalled()
    },
  )

  it('does not wait on a phone that says nothing', async () => {
    const { api, opens } = setup({ pays: async () => new Promise(() => {}) })

    const managing = api.manage?.()
    await vi.advanceTimersByTimeAsync(PHONE_ASK_MS)

    expect(await managing).toBe('opened')
    expect(opens()).toBe(1)
  })

  it("leaves for the App Store where Apple's page does not open", async () => {
    const { api, openStorePage } = setup({
      show: async () => Promise.resolve(false),
    })

    expect(await api.manage?.()).toBe('store-page')
    expect(openStorePage).toHaveBeenCalledOnce()
  })

  it('frees the row while the page is up, and says when it has closed', async () => {
    let close: (shown: boolean) => void = () => undefined
    const { api, openStorePage } = setup({
      show: async () =>
        new Promise((resolve) => {
          close = resolve
        }),
    })
    const closed = vi.fn()

    const managing = api.manage?.(closed)
    await vi.advanceTimersByTimeAsync(MANAGE_WAIT_MS)
    expect(await managing).toBe('opened')
    expect(closed).not.toHaveBeenCalled()

    close(true)
    await vi.advanceTimersByTimeAsync(0)
    expect(closed).toHaveBeenCalledOnce()
    expect(openStorePage).not.toHaveBeenCalled()
  })

  it('leaves for the App Store when the page fails late', async () => {
    let close: (shown: boolean) => void = () => undefined
    const { api, openStorePage } = setup({
      show: async () =>
        new Promise((resolve) => {
          close = resolve
        }),
    })
    const managing = api.manage?.()
    await vi.advanceTimersByTimeAsync(MANAGE_WAIT_MS)
    await managing

    close(false)
    await vi.advanceTimersByTimeAsync(0)
    expect(openStorePage).toHaveBeenCalledOnce()
  })
})

describe('whether the phone pays', () => {
  it('is what the phone says, and absent where no phone can be asked', async () => {
    const { api } = setup()
    expect(await api.phoneSubscribed?.()).toBe(true)
    expect(
      createKaraokeSubscription(createMobileRuntimeProbe().runtime, asUser)
        .phoneSubscribed,
    ).toBeUndefined()
  })
})
