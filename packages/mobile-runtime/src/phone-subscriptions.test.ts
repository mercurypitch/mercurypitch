// The phone's own word on its subscriptions: what is asked, and what a phone
// that cannot say is read as.

import { beforeEach, describe, expect, it, vi } from 'vitest'

const capacitor = vi.hoisted(() => ({
  isNativePlatform: vi.fn(() => true),
  getPlatform: vi.fn(() => 'ios'),
}))
const plugin = vi.hoisted(() => ({ read: vi.fn(), manage: vi.fn() }))
const registerPlugin = vi.hoisted(() => vi.fn((_name: string) => plugin))

vi.mock('@capacitor/core', () => ({ Capacitor: capacitor, registerPlugin }))

const { phoneSubscribed, showPhoneSubscriptions, phoneSubscriptionsKnown } =
  await import('./phone-subscriptions')

beforeEach(() => {
  capacitor.isNativePlatform.mockReturnValue(true)
  capacitor.getPlatform.mockReturnValue('ios')
  plugin.read.mockReset().mockResolvedValue({ subscribed: false })
  plugin.manage.mockReset().mockResolvedValue(undefined)
})

describe('whether the phone holds a subscription', () => {
  it('is what the iPhone says', async () => {
    plugin.read.mockResolvedValue({ subscribed: true })
    expect(await phoneSubscribed()).toBe(true)

    plugin.read.mockResolvedValue({ subscribed: false })
    expect(await phoneSubscribed()).toBe(false)
  })

  it('is not known where the app has no such plugin, or it answers something else', async () => {
    plugin.read.mockRejectedValue(new Error('Unimplemented'))
    expect(await phoneSubscribed()).toBeNull()

    plugin.read.mockResolvedValue({})
    expect(await phoneSubscribed()).toBeNull()
  })

  it.each(['android', 'web'])('is never asked on %s', async (platform) => {
    capacitor.getPlatform.mockReturnValue(platform)
    capacitor.isNativePlatform.mockReturnValue(platform !== 'web')

    expect(phoneSubscriptionsKnown()).toBe(false)
    expect(await phoneSubscribed()).toBeNull()
    expect(await showPhoneSubscriptions()).toBe(false)
    expect(plugin.read).not.toHaveBeenCalled()
    expect(plugin.manage).not.toHaveBeenCalled()
  })
})

describe('the page to change or cancel it', () => {
  it('is shown by the iPhone', async () => {
    expect(await showPhoneSubscriptions()).toBe(true)
    expect(plugin.manage).toHaveBeenCalledOnce()
  })

  it('says so when the iPhone would not show it', async () => {
    plugin.manage.mockRejectedValue(new Error('no window'))
    expect(await showPhoneSubscriptions()).toBe(false)
  })
})
