// ============================================================
// Settings: Mercury Pitch Cloud, the standing row (plan S7b §5)
// ============================================================
//
// How the subscription stands and the songs left, as the server last said
// them; "See the plan" for a singer without it, which asks the store before
// it opens the offer; Manage where the store has a page for it; Restore
// purchase, which fails closed until the store is real.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Songs from '@/features/karaoke-room/karaoke-songs'
import type { KaraokeSongs } from '@/features/karaoke-room/karaoke-songs'

const server = vi.hoisted(() => ({
  next: null as KaraokeSongs | null,
  asked: [] as ({ identify?: boolean; userAction?: boolean } | undefined)[],
  // The songs the server has after this many more asks, if it has not heard.
  heardAfter: 0,
}))
vi.mock('@/features/karaoke-room/karaoke-songs', async (importOriginal) => {
  const actual = await importOriginal<typeof Songs>()
  return {
    ...actual,
    refreshKaraokeSongs: vi.fn(
      async (options?: { identify?: boolean; userAction?: boolean }) => {
        server.asked.push(options)
        if (server.heardAfter > 0) server.heardAfter -= 1
        else if (server.next !== null) {
          actual.resetKaraokeSongsForTests(server.next)
        }
        return Promise.resolve(actual.karaokeSongs())
      },
    ),
    // The webhook's few seconds, without the test waiting them.
    awaitSubscription: async (
      refresh: Parameters<typeof actual.awaitSubscription>[0],
      options?: Parameters<typeof actual.awaitSubscription>[1],
    ) =>
      actual.awaitSubscription(refresh, {
        ...options,
        wait: async () => Promise.resolve(),
      }),
  }
})
vi.mock('@/db/services/singer-identity', () => ({
  ensureSingerIdentity: async () => Promise.resolve(true),
}))

import { setAuthToken } from '@/db/services/user-service'
import { cloudOffer, resetCloudOfferForTests, } from '@/features/karaoke-room/cloud-offer-store'
import { CloudOffer } from '@/features/karaoke-room/CloudOffer'
import { refreshKaraokeSongs, resetKaraokeSongsForTests, } from '@/features/karaoke-room/karaoke-songs'
import { askPhonePlan, resetPhonePlanForTests, } from '@/features/karaoke-room/phone-plan'
import { notePlan } from '@/features/karaoke-room/plan-note'
import { resetPlanRunsOutForTests } from '@/features/karaoke-room/plan-runs-out'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { registerShellApi } from '@/stores/native-shell-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { CloudGroup } from './CloudGroup'
import { resetSignIn, signInOpen } from './sign-in-state'

const subscriber: KaraokeSongs = {
  left: 18,
  subscribed: true,
  renewsAt: '2026-10-27T10:00:00.000Z',
  perPeriod: 20,
}

const noSongs: KaraokeSongs = {
  left: 0,
  subscribed: false,
  renewsAt: null,
  perPeriod: 20,
}

/** An account's session, far from its end. */
function accountToken(id: string): string {
  const part = (value: object): string => btoa(JSON.stringify(value))
  const exp = Math.floor(Date.now() / 1000) + 3600
  return `${part({ alg: 'HS256' })}.${part({ sub: id, provider: 'apple', exp })}.x`
}

let view: RenderedShell | null = null
let unregister: () => void = () => undefined

beforeEach(() => {
  setAuthToken(null)
  localStorage.clear()
  server.next = null
  server.asked = []
  server.heardAfter = 0
  resetKaraokeSongsForTests(subscriber)
  resetPlanRunsOutForTests()
  resetPhonePlanForTests()
  resetCloudOfferForTests()
  resetSignIn()
})

afterEach(() => {
  view?.unmount()
  view = null
  unregister()
  unregister = () => undefined
  resetCloudOfferForTests()
})

function withStore(overrides: Partial<KaraokeSubscriptionApi> = {}): void {
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('cancelled'),
      restore: async () => Promise.resolve('nothing'),
      offer: async () =>
        Promise.resolve({ priceText: '€4.99', title: 'Mercury Pitch Cloud' }),
      ...overrides,
    },
  })
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

async function mount(): Promise<HTMLElement> {
  view = renderShell(() => (
    <>
      <CloudGroup />
      <CloudOffer />
    </>
  ))
  await settle()
  return view.container
}

const row = (root: HTMLElement, id: string): HTMLElement | null =>
  root.querySelector<HTMLElement>(`[data-settings-row="${id}"]`)

const said = (root: HTMLElement): string | null =>
  root.querySelector('[role="status"]')?.textContent ?? null

describe('Mercury Pitch Cloud in Settings', () => {
  it('says how the subscription stands, and the songs left', async () => {
    const root = await mount()

    expect(root.querySelector('section')?.getAttribute('aria-label')).toBe(
      'Mercury Pitch Cloud',
    )
    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Subscribed, renews on 27 October20 songs a month',
    )
    expect(row(root, 'cloud-songs-left')?.textContent).toBe(
      'Songs this month18 of 20 left',
    )
    expect(row(root, 'cloud-plan')).toBeNull()
    expect(server.asked).toEqual([undefined])
  })

  it('says so when there is no subscription, the songs an account has, and offers the plan', async () => {
    resetKaraokeSongsForTests({ ...noSongs, left: 3 })
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe('Not subscribed')
    expect(row(root, 'cloud-songs-left')?.textContent).toBe('Songs3 left')
    expect(row(root, 'cloud-plan')?.textContent).toBe(
      'See the planSing your own songs',
    )
  })

  it('draws no count while the server has not said one', async () => {
    resetKaraokeSongsForTests({ ...noSongs, left: null })
    const root = await mount()

    expect(row(root, 'cloud-songs-left')).toBeNull()
    expect(row(root, 'cloud-plan')).not.toBeNull()
  })
})

describe('See the plan', () => {
  it('opens the offer once the store says it holds none', async () => {
    const storeSubscribed = vi.fn(async () => Promise.resolve(false))
    withStore({ storeSubscribed })
    resetKaraokeSongsForTests(noSongs)
    const root = await mount()

    row(root, 'cloud-plan')?.click()
    await settle()

    expect(storeSubscribed).toHaveBeenCalledTimes(1)
    expect(cloudOffer()).toEqual({ source: 'settings', view: 'offer' })
    expect(
      document.querySelector(
        '[role="dialog"][aria-label="Sing your own songs"]',
      ),
    ).not.toBeNull()
  })

  it('opens what follows a yes when the store holds the subscription already', async () => {
    withStore({ storeSubscribed: async () => Promise.resolve(true) })
    resetKaraokeSongsForTests(noSongs)
    const root = await mount()

    row(root, 'cloud-plan')?.click()
    await settle()

    expect(cloudOffer()?.view).toBe('subscribed')
    expect(
      document.querySelector(
        '[role="dialog"][aria-label="Sing your own songs"]',
      ),
    ).toBeNull()
  })

  it('opens nothing when the server, asked again, has the subscription', async () => {
    withStore({ storeSubscribed: async () => Promise.resolve(false) })
    resetKaraokeSongsForTests(noSongs)
    const root = await mount()
    server.next = subscriber

    row(root, 'cloud-plan')?.click()
    await settle()

    expect(cloudOffer()).toBeNull()
    expect(row(root, 'cloud-status')?.textContent).toContain(
      'Subscribed, renews on 27 October',
    )
    expect(row(root, 'cloud-plan')).toBeNull()
  })
})

describe('Restore purchase', () => {
  it('fails closed: not available yet without a store', async () => {
    const root = await mount()

    row(root, 'cloud-restore')?.click()
    await settle()

    expect(row(root, 'cloud-restore')?.textContent).toBe('Restore purchase')
    expect(said(root)).toBe('Purchases are not available yet.')
  })

  it('restores, and asks for the songs again', async () => {
    withStore({ restore: async () => Promise.resolve('restored') })
    resetKaraokeSongsForTests(noSongs)
    server.next = subscriber
    const root = await mount()
    server.asked = []

    row(root, 'cloud-restore')?.click()
    await settle()

    expect(said(root)).toBe(
      'Your Mercury Pitch Cloud subscription is restored.',
    )
    // The press's own read goes as the press, even while the API is out of
    // reach.
    expect(server.asked).toEqual([{ identify: true, userAction: true }])
    expect(row(root, 'cloud-status')?.textContent).toContain(
      'Subscribed, renews on 27 October',
    )
  })

  it('keeps asking after a restore until the server has heard from the store', async () => {
    withStore({ restore: async () => Promise.resolve('restored') })
    resetKaraokeSongsForTests(noSongs)
    const root = await mount()
    server.asked = []
    server.next = subscriber
    server.heardAfter = 2

    row(root, 'cloud-restore')?.click()
    await settle()

    expect(said(root)).toBe(
      'Your Mercury Pitch Cloud subscription is restored.',
    )
    // Only the first ask is the press; the rest wait on the store's word.
    expect(server.asked).toEqual([
      { identify: true, userAction: true },
      { identify: true, userAction: false },
      { identify: true, userAction: false },
    ])
    expect(row(root, 'cloud-status')?.textContent).toContain(
      'Subscribed, renews on 27 October',
    )
  })
})

describe('Manage subscription', () => {
  it('opens the store page for a subscriber, where the store has one', async () => {
    const manage = vi.fn(async () => Promise.resolve('opened' as const))
    withStore({ manage })
    const root = await mount()

    row(root, 'cloud-manage')?.click()
    await settle()

    expect(manage).toHaveBeenCalledTimes(1)
    expect(said(root)).toBeNull()
  })

  // The app cannot see whether the store's own page opened, so the way to it
  // by hand stands under the row.
  it('says the way by hand once the store’s own page was asked for', async () => {
    withStore({ manage: async () => Promise.resolve('store-page' as const) })
    const root = await mount()

    row(root, 'cloud-manage')?.click()
    await settle()

    expect(said(root)).toBe(
      "If Google Play didn't open: your picture there, Payments & subscriptions.",
    )
  })

  it('is not offered with no subscription, or no store page', async () => {
    withStore({ manage: vi.fn(async () => Promise.resolve('opened' as const)) })
    resetKaraokeSongsForTests({ ...subscriber, subscribed: false })
    const unsubscribed = await mount()
    expect(row(unsubscribed, 'cloud-manage')).toBeNull()
    view?.unmount()
    unregister()

    withStore()
    resetKaraokeSongsForTests(subscriber)
    const noPage = await mount()
    expect(row(noPage, 'cloud-manage')).toBeNull()
  })
})

// maff's iPhone, 1 Jan 2027: signed out, the row still said "Subscribed,
// renews on", and Manage subscription could not be opened.
describe('on a phone signed out of its account', () => {
  const month = 30 * 24 * 60 * 60 * 1000
  const signOut = (): void => {
    localStorage.setItem('mp:requiresLogin', '1')
    resetKaraokeSongsForTests()
  }

  it('says whose the subscription is, opens the sign-in from it, and offers no plan', async () => {
    notePlan({
      subscribed: true,
      renewsAt: new Date(Date.now() + month).toISOString(),
    })
    signOut()
    withStore({ manage: async () => Promise.resolve('store-page' as const) })
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Subscribed on your accountSign in to use your songs',
    )
    expect(row(root, 'cloud-plan')).toBeNull()
    expect(row(root, 'cloud-songs-left')).toBeNull()
    expect(row(root, 'cloud-manage')).not.toBeNull()
    expect(row(root, 'cloud-restore')).not.toBeNull()

    row(root, 'cloud-status')?.click()
    expect(signInOpen()).toBe(true)
  })

  it('claims nothing where it is not known, and still offers the plan', async () => {
    signOut()
    withStore({ manage: async () => Promise.resolve('store-page' as const) })
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Signed outSign in to see your subscription',
    )
    expect(row(root, 'cloud-plan')).not.toBeNull()
    expect(row(root, 'cloud-manage')).toBeNull()
  })
})

// The second reader, 1 Jan 2027: what the server had said was asked for once,
// so a session that changed under an open Settings left "Not checked yet".
describe('when the session changes while Settings is open', () => {
  const sessionOf = (sub: string, provider: string): string =>
    `header.${btoa(JSON.stringify({ sub, provider, exp: 4102444800 }))}.signature`

  it('asks about whoever signs in', async () => {
    resetKaraokeSongsForTests(noSongs)
    const root = await mount()
    expect(server.asked).toHaveLength(1)
    server.next = subscriber

    setAuthToken(sessionOf('singer', 'google'))
    await settle()

    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Subscribed, renews on 27 October20 songs a month',
    )
    expect(row(root, 'cloud-plan')).toBeNull()
  })

  it('asks again once Restore purchase gave a new phone its identity', async () => {
    withStore({
      restore: async () => {
        setAuthToken(sessionOf('phone', 'anonymous'))
        return Promise.resolve('nothing')
      },
    })
    resetKaraokeSongsForTests(noSongs)
    server.next = noSongs
    const root = await mount()

    row(root, 'cloud-restore')?.click()
    await settle()

    expect(row(root, 'cloud-status')?.textContent).toBe('Not subscribed')
    expect(said(root)).toBe(
      'No Mercury Pitch Cloud subscription was found to restore.',
    )
  })

  it('asks again when the phone’s own identity becomes an account', async () => {
    setAuthToken(sessionOf('phone', 'anonymous'))
    resetKaraokeSongsForTests(noSongs)
    await mount()
    expect(server.asked).toHaveLength(1)

    setAuthToken(sessionOf('phone', 'google'))
    await settle()

    expect(server.asked).toHaveLength(2)
  })

  it('asks once, not again and again, where the server turns the session down', async () => {
    await mount()
    setAuthToken(null)
    setAuthToken(null)
    await settle()

    expect(server.asked).toHaveLength(1)
  })
})

describe('a subscription canceled in the store', () => {
  it('says the day it runs until, never that it renews', async () => {
    withStore({ runsOut: async () => Promise.resolve(true) })
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Runs until 27 October20 songs a month',
    )
  })

  it('says that it renews once the store has said so', async () => {
    withStore({ runsOut: async () => Promise.resolve(false) })
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toContain(
      'Subscribed, renews on 27 October',
    )
  })

  it('names no day while the store does not say which', async () => {
    withStore({ runsOut: async () => Promise.resolve(null) })
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Subscribed20 songs a month',
    )
  })

  it('asks again after Manage, where it may have been canceled just now', async () => {
    let canceled = false
    withStore({
      runsOut: async () => Promise.resolve(canceled),
      manage: async () => {
        canceled = true
        return Promise.resolve('opened' as const)
      },
    })
    const root = await mount()

    row(root, 'cloud-manage')?.click()
    await settle()

    expect(row(root, 'cloud-status')?.textContent).toContain(
      'Runs until 27 October',
    )
  })

  it('asks again on the way back from the store’s own page', async () => {
    let canceled = false
    withStore({ runsOut: async () => Promise.resolve(canceled) })
    const root = await mount()

    canceled = true
    document.dispatchEvent(new Event('visibilitychange'))
    await settle()

    expect(row(root, 'cloud-status')?.textContent).toContain(
      'Runs until 27 October',
    )
  })
})

// A store can take seconds to answer, and the row stood as if it had not
// been tapped.
describe('while the store is asked', () => {
  const busy = (root: HTMLElement): (string | undefined)[] =>
    [...root.querySelectorAll<HTMLElement>('[aria-busy="true"]')].map(
      (at) => at.dataset.settingsRow,
    )

  it.each([
    ['cloud-plan', noSongs],
    ['cloud-manage', subscriber],
    ['cloud-restore', noSongs],
  ] as const)(
    '%s says it is on it, and takes no second tap',
    async (id, songs) => {
      const asked = vi.fn()
      let answer: () => void = () => undefined
      const held = async <T,>(value: T): Promise<T> => {
        asked()
        return new Promise((resolve) => {
          answer = () => {
            resolve(value)
          }
        })
      }
      withStore({
        storeSubscribed: async () => held(false),
        manage: async () => held('opened' as const),
        restore: async () => held('nothing' as const),
      })
      resetKaraokeSongsForTests(songs)
      const root = await mount()

      row(root, id)?.click()
      const atOnce = busy(root)
      await settle()
      row(root, id)?.click()
      await settle()
      answer()
      await settle()

      expect(atOnce).toEqual([id])
      expect(asked).toHaveBeenCalledTimes(1)
      expect(busy(root)).toEqual([])
    },
  )
})

it('says the plan is not checked yet, to an account the server has said nothing of', async () => {
  resetKaraokeSongsForTests()
  const part = (value: unknown): string => btoa(JSON.stringify(value))
  setAuthToken(
    `${part({ alg: 'none' })}.${part({ sub: 'singer-b', exp: 4_102_444_800 })}.x`,
  )
  try {
    withStore()
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe('Not checked yet')
    expect(row(root, 'cloud-plan')).not.toBeNull()
  } finally {
    setAuthToken(null)
  }
})

it('names the day of a subscription restored while Settings is up', async () => {
  resetKaraokeSongsForTests(noSongs)
  server.next = subscriber
  server.heardAfter = 1
  const runsOut = vi.fn(async () => Promise.resolve(false))
  withStore({ restore: async () => Promise.resolve('restored'), runsOut })
  const root = await mount()
  expect(row(root, 'cloud-status')?.textContent).toBe('Not subscribed')
  expect(runsOut).not.toHaveBeenCalled()

  row(root, 'cloud-restore')?.click()
  await settle()

  expect(row(root, 'cloud-status')?.textContent).toContain(
    'Subscribed, renews on',
  )
  expect(runsOut).toHaveBeenCalledTimes(1)
})

// Held sideways, the line came up behind the tab bar, out of sight.
it('brings the line under the rows into view', async () => {
  const seen: (string | null)[] = []
  const before = Element.prototype.scrollIntoView
  Element.prototype.scrollIntoView = function () {
    seen.push(this.textContent)
  }
  try {
    resetKaraokeSongsForTests(noSongs)
    withStore()
    const root = await mount()

    row(root, 'cloud-restore')?.click()
    await settle()

    expect(seen).toEqual([
      'No Mercury Pitch Cloud subscription was found to restore.',
    ])
  } finally {
    Element.prototype.scrollIntoView = before
  }
})

// After a new install nothing here knows of an account, and the row said
// "Not subscribed" to somebody who pays (the walk of 1 Jan 2027, R1).
describe('on a phone whose Apple account pays', () => {
  const PAYS: Partial<KaraokeSubscriptionApi> = {
    phoneSubscribed: async () => Promise.resolve(true),
    manage: async () => Promise.resolve('opened' as const),
  }

  it('says so with nobody signed in, opens the sign-in from it, and offers no plan', async () => {
    resetKaraokeSongsForTests(noSongs)
    withStore(PAYS)
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Subscribed with your Apple AccountSign in to use your songs',
    )
    expect(row(root, 'cloud-plan')).toBeNull()
    // "None left" is said of this phone's own identity, not of the songs the
    // sign-in leads to.
    expect(row(root, 'cloud-songs-left')).toBeNull()
    expect(row(root, 'cloud-manage')).not.toBeNull()
    expect(row(root, 'cloud-restore')).not.toBeNull()

    row(root, 'cloud-status')?.click()
    expect(signInOpen()).toBe(true)
  })

  it('still counts songs the phone has of its own', async () => {
    resetKaraokeSongsForTests({ ...noSongs, left: 2 })
    withStore(PAYS)
    const root = await mount()

    expect(row(root, 'cloud-songs-left')?.textContent).toContain('2 left')
  })

  it('says where it is to an account without it', async () => {
    setAuthToken(accountToken('singer-b'))
    resetKaraokeSongsForTests(noSongs)
    withStore(PAYS)
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Subscribed with your Apple AccountNot on this Mercury Pitch account yet',
    )
    expect(row(root, 'cloud-plan')).toBeNull()
  })

  it('says nothing of the account while our server has not', async () => {
    setAuthToken(accountToken('singer-b'))
    withStore(PAYS)
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).toBe(
      'Subscribed with your Apple Account',
    )
  })

  /** A phone that answers when it is told to. */
  const late = (): {
    store: Partial<KaraokeSubscriptionApi>
    answer: (pays: boolean) => Promise<void>
    asked: () => number
  } => {
    const waiting: ((pays: boolean) => void)[] = []
    let asked = 0
    return {
      store: {
        ...PAYS,
        phoneSubscribed: async () => {
          asked += 1
          return new Promise((resolve) => {
            waiting.push(resolve)
          })
        },
      },
      answer: async (pays) => {
        for (const resolve of waiting.splice(0)) resolve(pays)
        await settle()
      },
      asked: () => asked,
    }
  }
  const touch = (): void => {
    document.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  }
  /** Every row there is, in order, with its words and whether it is a button. */
  const rows = (root: HTMLElement): string[] =>
    [...root.querySelectorAll<HTMLElement>('[data-settings-row]')].map(
      (one) =>
        `${one.tagName} ${one.dataset['settingsRow'] ?? ''}: ${one.textContent ?? ''}`,
    )

  it.each([
    ['nobody signed in', null],
    ['an account without it', 'singer-b'],
  ])(
    'leaves every row as it is for an answer after a tap, with %s',
    async (_, who) => {
      if (who !== null) setAuthToken(accountToken(who))
      resetKaraokeSongsForTests(noSongs)
      const phone = late()
      withStore(phone.store)
      const root = await mount()
      const before = rows(root)
      expect(before.join()).toContain('See the plan')
      touch()

      await phone.answer(true)
      expect(rows(root)).toEqual(before)
    },
  )

  it('goes by the answer once the app is come back to', async () => {
    resetKaraokeSongsForTests(noSongs)
    const phone = late()
    withStore(phone.store)
    const root = await mount()
    touch()
    await phone.answer(true)
    const asked = phone.asked()

    document.dispatchEvent(new Event('visibilitychange'))
    await settle()
    expect(phone.asked()).toBe(asked + 1)
    expect(row(root, 'cloud-plan')).toBeNull()
    expect(row(root, 'cloud-status')?.textContent).toContain('Subscribed with')

    await phone.answer(false)
    expect(row(root, 'cloud-plan')).not.toBeNull()
    expect(row(root, 'cloud-status')?.textContent).not.toContain('Apple')
  })

  it('a yes that goes after a tap takes no row and brings none', async () => {
    resetKaraokeSongsForTests(noSongs)
    withStore(PAYS)
    const root = await mount()
    const before = rows(root)
    touch()

    unregister()
    withStore({ ...PAYS, phoneSubscribed: async () => Promise.resolve(false) })
    await askPhonePlan()
    await settle()
    expect(rows(root)).toEqual(before)
  })

  it('goes by the answer for whoever signs in meanwhile', async () => {
    resetKaraokeSongsForTests(noSongs)
    const phone = late()
    withStore(phone.store)
    const root = await mount()
    touch()
    await phone.answer(true)

    setAuthToken(accountToken('singer-b'))
    await settle()
    expect(row(root, 'cloud-plan')).toBeNull()
  })

  it.each([
    [
      'an account without it',
      'singer-b',
      'Not on this Mercury Pitch account yet',
    ],
    ['nobody signed in', null, 'Sign in to use your songs'],
  ])(
    'a restore says what to do only once no songs are coming, with %s',
    async (_, who, then) => {
      if (who !== null) setAuthToken(accountToken(who))
      resetKaraokeSongsForTests(noSongs)
      withStore({
        ...PAYS,
        restore: async () => Promise.resolve('restored' as const),
      })
      const root = await mount()
      touch()
      let hear: () => void = () => undefined
      vi.mocked(refreshKaraokeSongs).mockImplementationOnce(
        async () =>
          new Promise((resolve) => {
            hear = () => {
              resolve(noSongs)
            }
          }),
      )
      row(root, 'cloud-restore')?.click()
      await settle()
      expect(row(root, 'cloud-status')?.textContent).toBe(
        'Subscribed with your Apple Account',
      )
      expect(row(root, 'cloud-plan')).toBeNull()

      hear()
      await vi.waitFor(() => {
        expect(row(root, 'cloud-status')?.textContent).toContain(then)
      })
      expect(row(root, 'cloud-plan')).toBeNull()
    },
  )

  it('asks again how it stands when Apple’s page closes over the app', async () => {
    resetKaraokeSongsForTests(noSongs)
    let close: (() => void) | undefined
    withStore({
      ...PAYS,
      manage: async (closed) => {
        close = closed
        return Promise.resolve('opened' as const)
      },
    })
    const root = await mount()
    row(root, 'cloud-manage')?.click()
    await settle()
    const asked = server.asked.length

    close?.()
    await settle()
    expect(server.asked.length).toBe(asked + 1)
  })

  it('has nothing to add for a subscriber', async () => {
    setAuthToken(accountToken('singer-a'))
    resetKaraokeSongsForTests(subscriber)
    withStore(PAYS)
    const root = await mount()

    expect(row(root, 'cloud-status')?.textContent).not.toContain('Apple')
  })
})
