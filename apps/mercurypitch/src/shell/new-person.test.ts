// "Start as a new person", on the Developer screen: this phone as a new
// install finds it, without deleting the app, which takes the songs on it.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { needsSignIn } from '@/db/services/auth-service'
import { getAuthToken, getUserId, setAuthToken, } from '@/db/services/user-service'
import { notePlan, planSignedOut } from '@/features/karaoke-room/plan-note'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  KARAOKE_IMPORT: true,
  NATIVE_ONBOARDING: true,
}))
vi.mock('@/features/challenges/weekly-service', () => ({
  setAdminKey: () => undefined,
}))
vi.mock('@/db/services/grant-flush', () => ({
  flushGrants: async () => Promise.resolve(),
  discardPendingGrants: () => undefined,
}))

import { WELCOME_SEEN_KEY } from '../alley/alley-welcome'
import { onboardingDue } from '../onboarding/onboarding-flag'
import { OFFER_GROUP_KEY, OFFER_SHOWN_KEY, } from '../onboarding/onboarding-offer'
import { startAsNewPerson } from './new-person'
import { noAccountYet } from './settings/account-offer'

/** An account's session, far from its end. */
function accountToken(id: string): string {
  const part = (value: object): string => btoa(JSON.stringify(value))
  const exp = Math.floor(Date.now() / 1000) + 3600
  return `${part({ alg: 'HS256' })}.${part({ sub: id, provider: 'apple', exp })}.x`
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(WELCOME_SEEN_KEY, '1')
  localStorage.setItem(OFFER_SHOWN_KEY, 'shown')
  localStorage.setItem(OFFER_GROUP_KEY, 'holdout')
  localStorage.setItem('mp:account-offer-shown', '1')
  localStorage.setItem('mp:cloud-offer-not-now', String(Date.now()))
  localStorage.setItem('a-setting-of-the-singer', 'kept')
})

describe('start as a new person', () => {
  it.each([
    [
      'signed in',
      () => {
        setAuthToken(accountToken('singer-a'))
      },
    ],
    [
      'signed out of an account with the plan',
      () => {
        localStorage.setItem('mp:requiresLogin', '1')
        notePlan({ subscribed: true, renewsAt: null })
      },
    ],
  ])('leaves nobody on a phone %s, and the first visit due', (_, stand) => {
    stand()
    const before = getUserId()
    const restart = vi.fn()

    startAsNewPerson(restart)

    expect(getAuthToken()).toBeNull()
    expect(needsSignIn()).toBe(false)
    expect(noAccountYet()).toBe(true)
    expect(planSignedOut()).toBe(false)
    // Another id, or the server and the store would know the old one.
    expect(getUserId()).not.toBe(before)
    expect(onboardingDue()).toBe(true)
    expect(localStorage.getItem(WELCOME_SEEN_KEY)).toBe('false')
    expect(localStorage.getItem(OFFER_SHOWN_KEY)).toBeNull()
    expect(localStorage.getItem(OFFER_GROUP_KEY)).toBe('offer')
    expect(localStorage.getItem('mp:cloud-offer-not-now')).toBeNull()
    expect(localStorage.getItem('mp:account-offer-shown')).toBeNull()
    // The phone's own Apple account still pays: it isn't asked for now.
    expect(localStorage.getItem('mp:acting-as-new-person')).toBe('1')
    expect(restart).toHaveBeenCalledTimes(1)
  })

  it('keeps what is the phone’s: settings, and the songs, which it never touches', () => {
    startAsNewPerson(vi.fn())

    expect(localStorage.getItem('a-setting-of-the-singer')).toBe('kept')
  })
})
