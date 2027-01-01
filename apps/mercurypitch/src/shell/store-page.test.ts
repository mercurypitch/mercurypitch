// The page Manage subscription falls back on, in each store.

import { describe, expect, it, vi } from 'vitest'
import { storePageOpener, storePageUrl } from './store-page'

describe("the store's own page of the phone's subscriptions", () => {
  it('is the App Store’s on an iPhone and Google Play’s on Android', () => {
    const go = vi.fn()

    storePageOpener('ios', go)?.()
    storePageOpener('android', go)?.()

    expect(go.mock.calls).toEqual([
      ['https://apps.apple.com/account/subscriptions'],
      ['https://play.google.com/store/account/subscriptions'],
    ])
  })

  it('is nowhere without a store', () => {
    expect(storePageUrl('web')).toBeNull()
    expect(storePageOpener('web')).toBeUndefined()
  })
})
