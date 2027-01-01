// ============================================================
// Whose songs they are: the account's that the server named
// ============================================================
//
// What is known of the songs is kept in memory, and signing out does not
// restart the app. So it has to go with the session it was read for: a phone
// signed out of a subscribed account said "Subscribed" until the next start,
// and somebody else signing in while the server was silent read it as theirs
// (owner's phone, 1 Jan 2027).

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
// What a sign-out loads behind itself, which is not this file's.
vi.mock('@/features/challenges/weekly-service', () => ({
  setAdminKey: () => undefined,
}))
vi.mock('@/db/services/grant-flush', () => ({
  flushGrants: async () => Promise.resolve(),
  discardPendingGrants: () => undefined,
}))

import { createEffect, createRoot } from 'solid-js'
import { logout } from '@/db/services/auth-service'
import { setAuthToken } from '@/db/services/user-service'
import { closeCloudOffer, openCloudOffer, resetCloudOfferForTests, unaskedRefusal, } from './cloud-offer-store'
import { karaokeSongs, refreshKaraokeSongs, resetKaraokeSongsForTests, } from './karaoke-songs'
import { planSignedOut } from './plan-note'

/** A session's token, as the worker shapes it; nothing here checks it. */
function token(sub: string, provider = 'apple'): string {
  const part = (value: unknown): string =>
    btoa(JSON.stringify(value)).replace(/=+$/, '')
  const exp = Math.floor(Date.now() / 1000) + 86_400
  return `${part({ alg: 'none' })}.${part({ sub, provider, exp })}.x`
}

const IN_TWO_WEEKS = new Date(Date.now() + 14 * 86_400_000).toISOString()

function says(subscribed: boolean, renewsAt: string | null): BillingMe {
  return {
    creditBalance: 0,
    entitlements: [],
    stripeConfigured: false,
    songs: {
      left: subscribed ? 20 : 0,
      subscribed,
      renewsAt,
      perPeriod: 20,
      cap: 50,
    },
  } as BillingMe
}
const answers = (me: BillingMe | null): void => {
  billing.answer = async () => Promise.resolve(me)
}

beforeEach(() => {
  localStorage.clear()
  setAuthToken(null)
  resetKaraokeSongsForTests()
  resetCloudOfferForTests()
  answers(null)
})

describe('the songs go with the session they were read for', () => {
  it('a phone signed out of a subscribed account is not subscribed', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()
    expect(karaokeSongs().subscribed).toBe(true)

    logout()

    expect(karaokeSongs()).toMatchObject({ subscribed: false, left: null })
  })

  it('somebody else signing in while the server is silent reads none of it', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()
    logout()
    answers(null)

    setAuthToken(token('singer-b'))
    const heard = await refreshKaraokeSongs()

    expect(heard.subscribed).toBe(false)
    expect(karaokeSongs().subscribed).toBe(false)
  })

  it('a refreshed token of the same account keeps what is known', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()

    setAuthToken(token('singer-a', 'google'))

    expect(karaokeSongs().subscribed).toBe(true)
  })

  // maff's own way in, 1 Jan 2027: the account skipped, the offer seen and
  // left with Not now, then signed in to the account that has the plan.
  it('signing in after both were skipped brings the plan, and no offer again', async () => {
    answers(says(false, null))
    await refreshKaraokeSongs()
    expect(openCloudOffer('onboarding')).toBe(true)
    closeCloudOffer('not-now')

    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()

    expect(karaokeSongs()).toMatchObject({ subscribed: true, left: 20 })
    expect(unaskedRefusal()).toBe('subscribed')
    expect(openCloudOffer('onboarding-exit')).toBe(false)
  })

  it('an answer that lands after the sign-out is nobody’s', async () => {
    setAuthToken(token('singer-a'))
    let land: (me: BillingMe) => void = () => undefined
    billing.answer = async () =>
      new Promise((resolve) => {
        land = resolve
      })
    const asked = refreshKaraokeSongs()
    await vi.waitFor(() => {
      expect(land.length).toBe(1)
    })
    logout()
    land(says(true, IN_TWO_WEEKS))

    expect((await asked).subscribed).toBe(false)
    expect(karaokeSongs().subscribed).toBe(false)
  })

  it('tells what reads it, the moment the session changes', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()
    const seen: boolean[] = []
    const dispose = createRoot((stop) => {
      createEffect(() => {
        seen.push(karaokeSongs().subscribed)
      })
      return stop
    })

    logout()
    dispose()

    expect(seen.at(0)).toBe(true)
    expect(seen.at(-1)).toBe(false)
  })
})

// Out of reach right after a start, the server left a paying account with
// "Not subscribed", and the offer to subscribe again.
describe('a start with the server silent', () => {
  const restarted = async () => {
    vi.resetModules()
    const songs = await import('./karaoke-songs')
    answers(null)
    await songs.refreshKaraokeSongs()
    return songs
  }

  it('still has the plan, in the month already paid, and no count of the songs', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()

    const songs = await restarted()

    expect(songs.karaokeSongs()).toMatchObject({
      subscribed: true,
      renewsAt: IN_TWO_WEEKS,
      left: null,
    })
  })

  it('claims nothing of an account it has not heard about', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()
    setAuthToken(token('singer-b'))

    const songs = await restarted()

    expect(songs.karaokeSongs().subscribed).toBe(false)
    expect(songs.songsHeard()).toBe(false)
  })
})

describe('the plan of the account this phone is signed out of', () => {
  it('is remembered past the sign-out, and past a restart', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()
    expect(planSignedOut()).toBe(false)

    logout()

    // Read from this phone's storage each time: a restart knows it too.
    expect(planSignedOut()).toBe(true)
  })

  it('is not claimed for an account the server said has none', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()
    answers(says(false, null))
    await refreshKaraokeSongs()

    logout()

    expect(planSignedOut()).toBe(false)
  })

  it('is not claimed past the day the paid month ends', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, new Date(Date.now() + 60_000).toISOString()))
    await refreshKaraokeSongs()
    logout()
    expect(planSignedOut()).toBe(true)

    vi.useFakeTimers({ now: Date.now() + 120_000, toFake: ['Date'] })
    try {
      expect(planSignedOut()).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })

  it('is not claimed for somebody the server never answered about', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()
    logout()
    answers(null)

    setAuthToken(token('singer-b'))
    await refreshKaraokeSongs()
    logout()

    expect(planSignedOut()).toBe(false)
  })

  it('is over with the next sign-in', async () => {
    setAuthToken(token('singer-a'))
    answers(says(true, IN_TWO_WEEKS))
    await refreshKaraokeSongs()
    logout()
    answers(says(false, null))
    localStorage.removeItem('mp:requiresLogin')
    setAuthToken(token('singer-b'))

    expect(planSignedOut()).toBe(false)
    await refreshKaraokeSongs()
    logout()

    expect(planSignedOut()).toBe(false)
  })
})
