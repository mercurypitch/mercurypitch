// The iPhone's own word, as the shell lends it: absent on a phone that can't
// be asked, and silent while a tester acts as a new person.

import { beforeEach, describe, expect, it, vi } from 'vitest'

const phone = vi.hoisted(() => ({ known: true, pays: true }))
vi.mock('@irchiinnuss/mobile-runtime/phone-subscriptions', () => ({
  phoneSubscriptionsKnown: () => phone.known,
  phoneSubscribed: async () => Promise.resolve(phone.pays),
  showPhoneSubscriptions: async () => Promise.resolve(true),
}))

import { actAsNewPerson, actAsOneself, phonePage } from './phone-subscription'

beforeEach(() => {
  localStorage.clear()
  phone.known = true
})

describe("the phone's own word", () => {
  it('is what the phone says, and absent where it cannot be asked', async () => {
    expect(await phonePage()?.pays()).toBe(true)
    phone.known = false
    expect(phonePage()).toBeUndefined()
  })

  it('counts for nothing while a tester acts as a new person, until a sign-in', async () => {
    actAsNewPerson()
    expect(await phonePage(true)?.pays()).toBe(false)
    actAsOneself()
    expect(await phonePage(true)?.pays()).toBe(true)
  })

  it('is never held back in a build for the store', async () => {
    actAsNewPerson()
    expect(await phonePage(false)?.pays()).toBe(true)
  })
})
