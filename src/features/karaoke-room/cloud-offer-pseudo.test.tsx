// ============================================================
// The Cloud offer in the pseudo-language
// ============================================================
//
// The offer opened in English in each of its states and turned to the
// pseudo-language with it open: every line of the sheet follows, the status
// line's and what follows a yes among them, with no letter left that the
// layer did not write. What reads the same is named below. The walk is held
// to every message of the offer's module (cloud-offer.cloud.messages.ts);
// the month's songs, whose lines the sheet has too, have a walk of their own
// (karaoke-songs-pseudo.test.tsx).

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Songs from './karaoke-songs'
import type { KaraokeSongs } from './karaoke-songs'

vi.mock('./cloud-offer.cloud.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { CLOUD_OFFER } = await importOriginal<{ CLOUD_OFFER: object }>()
  return { CLOUD_OFFER: noteAsked('i18n:cloud-offer', CLOUD_OFFER) }
})

/** Whether the server has heard of a purchase, and the ask that waits. */
const server = vi.hoisted(() => ({ wait: Promise.resolve(), heard: true }))
vi.mock('./karaoke-songs', async (importOriginal) => {
  const actual = await importOriginal<typeof Songs>()
  return {
    ...actual,
    refreshKaraokeSongs: async () => Promise.resolve(actual.karaokeSongs()),
    songsHeard: () => server.heard,
    awaitSubscription: async (refresh: () => Promise<KaraokeSongs>) =>
      actual.awaitSubscription(refresh, { wait: async () => server.wait }),
  }
})
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))

const auth = vi.hoisted(() => ({ account: false }))
vi.mock('@/db/services/auth-service', () => ({
  accountHeld: () => auth.account,
  requireAuth: async () => Promise.resolve(true),
}))
vi.mock('@/db/services/auth-me-service', () => ({
  readMe: async () =>
    Promise.resolve({
      status: 'ok',
      me: { user: { authProvider: 'password', email: 'a@b.c' }, profile: null },
    }),
}))

import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { EXERCISE_ECHO_STARS, EXERCISE_LEAP_CLIFFS, EXERCISE_WARM_UP_PATH, } from '@/lib/domain/exercise-contracts'
import { setAppLocale } from '@/lib/i18n/locale'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { registerShellApi } from '@/stores/native-shell-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { openCloudOffer, openRoomOffer, resetCloudOfferForTests, returnToCloudOffer, setCloudOfferAside, } from './cloud-offer-store'
import { CloudOffer, SLOW_PURCHASE_MS } from './CloudOffer'
import { resetKaraokeSongsForTests } from './karaoke-songs'
import { askPhonePlan, resetPhonePlanForTests } from './phone-plan'

/** What reads the same in every language: the subscription's name, over the
 *  title, a room as its bar names it, and a day in the pseudo-language. */
const NAMES = ['Mercury Pitch Cloud', 'Leap', 'Echo', '1 January']

/** What `saidIn` puts in front of a name and a picture. */
const WHAT = /^(?:name|picture): /u

const songs: KaraokeSongs = {
  left: 0,
  subscribed: false,
  renewsAt: null,
  perPeriod: 20,
}

let unregister: (() => void) | undefined
const putBack: (() => void)[] = []

const said = (): string[] => saidIn(screen.getByRole('dialog'))
const plain = (): string[] =>
  said().filter((line) => holdsPlain(line.replace(WHAT, ''), NAMES))

/** The sheet over a store that answers as `over` says, opened and priced. */
async function open(
  over: Partial<KaraokeSubscriptionApi> = {},
  how: { platform?: string; room?: PremiumExerciseId } = {},
): Promise<void> {
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('cancelled'),
      restore: async () => Promise.resolve('nothing'),
      offer: async () => Promise.resolve({ priceText: '€4.99', title: '' }),
      ...over,
    },
  })
  render(() => <CloudOffer platform={how.platform} />)
  if (how.room === undefined) openCloudOffer('settings')
  else openRoomOffer(how.room)
  await waitFor(() =>
    expect(screen.getByRole('dialog')).toHaveTextContent(/\d/u),
  )
}

/** The same, with a button of it that can be pressed. */
async function button(
  name: string,
  over: Partial<KaraokeSubscriptionApi>,
): Promise<HTMLButtonElement> {
  await open(over)
  const found = screen.getByRole<HTMLButtonElement>('button', { name })
  await waitFor(() => expect(found.disabled).toBe(false))
  return found
}

const press = async (
  name: string,
  over: Partial<KaraokeSubscriptionApi>,
): Promise<void> => {
  fireEvent.click(await button(name, over))
}

/** A Subscribe the store has not answered. */
const waiting = async (): Promise<void> =>
  press('Subscribe', { subscribe: async () => new Promise(() => undefined) })

const subscribe = async (
  outcome: Awaited<ReturnType<KaraokeSubscriptionApi['subscribe']>>,
) => press('Subscribe', { subscribe: async () => Promise.resolve(outcome) })

const offline = (): void => {
  const line = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  putBack.push(() => line.mockRestore())
}

/** The same, for longer than it should take. */
async function slowly(): Promise<void> {
  const found = await button('Subscribe', {
    subscribe: async () => new Promise(() => undefined),
  })
  vi.useFakeTimers()
  fireEvent.click(found)
  vi.advanceTimersByTime(SLOW_PURCHASE_MS)
  vi.useRealTimers()
}

/** Bought, and the server yet to hear of it. */
async function bought(): Promise<void> {
  server.wait = new Promise(() => undefined)
  await subscribe('purchased')
}

/** The sheet on a phone whose store account pays already. */
async function onPhone(over: Partial<KaraokeSubscriptionApi> = {}) {
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('cancelled'),
      restore: async () => Promise.resolve('nothing'),
      phoneSubscribed: async () => Promise.resolve(true),
      ...over,
    },
  })
  await askPhonePlan()
  render(() => <CloudOffer />)
  openCloudOffer('settings')
}

const IPHONE = 'iPhone; CPU iPhone OS 18_5 like Mac OS X; Mobile'
const actAsIphone = (): (() => void) => {
  const agent = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE)
  return () => agent.mockRestore()
}

beforeEach(() => {
  server.wait = Promise.resolve()
  server.heard = true
  auth.account = false
  resetPhonePlanForTests()
  resetKaraokeSongsForTests(songs)
  resetCloudOfferForTests()
})

afterEach(() => {
  vi.useRealTimers()
  cleanup()
  unregister?.()
  unregister = undefined
  for (const undo of putBack.splice(0)) undo()
  resetCloudOfferForTests()
})

/**
 * Each state, with a line the sheet has in English once it is there, and how
 * many lines the sheet has then at the least.
 */
const STATES: readonly [string, string, number, () => Promise<void>][] = [
  ['with its price', 'a month', 25, async () => open()],
  [
    'on Android',
    'Pick a song from your phone',
    25,
    async () => open({}, { platform: 'android' }),
  ],
  [
    'on an Android tablet',
    'Pick a song from your tablet',
    25,
    async () => {
      putBack.push(actAsAndroidTablet())
      return open({}, { platform: 'android' })
    },
  ],
  [
    'on an iPad',
    'Sing it on this iPad',
    25,
    async () => {
      putBack.push(actAsIpad())
      return open()
    },
  ],
  [
    'on an iPad that says it is an Android',
    'Pick a song from your iPad',
    25,
    async () => {
      putBack.push(actAsIpad())
      return open({}, { platform: 'android' })
    },
  ],
  [
    'opened by a room of several runs',
    "You've had your free runs of Leap. Every Merc room, as often as you like, and your own songs to sing.",
    26,
    async () => open({}, { room: EXERCISE_LEAP_CLIFFS }),
  ],
  [
    'opened by a room of one',
    "You've had your free run of Echo. Every Merc room, as often as you like, and your own songs to sing.",
    26,
    async () => open({}, { room: EXERCISE_ECHO_STARS }),
  ],
  [
    'opened by the Warm-up',
    "You've had your free warm-up. Every Merc room, as often as you like, and your own songs to sing.",
    26,
    async () => open({}, { room: EXERCISE_WARM_UP_PATH }),
  ],
  [
    'asking for the price',
    'Asking the store for the price',
    23,
    async () => open({ offer: async () => new Promise(() => undefined) }),
  ],
  [
    'with nothing to sell',
    'Subscriptions are not available yet.',
    23,
    async () => open({ offer: undefined }),
  ],
  [
    'with a price that failed',
    'The price could not be loaded. Check the connection and try again.',
    24,
    async () => open({ offer: async () => Promise.reject(new Error('gone')) }),
  ],
  [
    'to an account whose free song is used',
    'Your next free song comes on 1 January.',
    25,
    async () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date('2026-12-16T12:00:00.000Z'))
      auth.account = true
      return open()
    },
  ],
  [
    'to an account whose email is not confirmed',
    'Confirm your email for 1 free song a month.',
    25,
    async () => {
      auth.account = true
      resetKaraokeSongsForTests({ ...songs, monthly: false })
      return open()
    },
  ],
  [
    'waiting on a store it cannot name',
    'Waiting for the store to confirm…',
    26,
    waiting,
  ],
  [
    'waiting on the App Store',
    'Waiting for the App Store to confirm…',
    26,
    async () => {
      putBack.push(actAsIphone())
      return waiting()
    },
  ],
  [
    'waiting on Google Play',
    'Waiting for Google Play to confirm…',
    26,
    async () => {
      putBack.push(actAsAndroidTablet())
      return waiting()
    },
  ],
  [
    'still waiting on a store it cannot name',
    'Still waiting for the store. A slow connection makes this take longer; your songs arrive as soon as it confirms.',
    26,
    slowly,
  ],
  [
    'still waiting on the App Store',
    'Still waiting for the App Store. A slow connection makes this take longer; your songs arrive as soon as it confirms.',
    26,
    async () => {
      putBack.push(actAsIphone())
      return slowly()
    },
  ],
  [
    'still waiting on Google Play',
    'Still waiting for Google Play. A slow connection makes this take longer; your songs arrive as soon as it confirms.',
    26,
    async () => {
      putBack.push(actAsAndroidTablet())
      return slowly()
    },
  ],
  [
    'after a purchase that waits for approval',
    'The purchase is waiting for approval. The songs arrive once it is approved.',
    26,
    async () => subscribe('pending'),
  ],
  [
    'after a purchase another account holds',
    "You're already subscribed, on another account. Sign in to it to use your songs, or tap Restore purchase to move the subscription here.",
    26,
    async () => subscribe('held-elsewhere'),
  ],
  [
    'after a purchase another account holds, to an account',
    "You're already subscribed, on another account. Tap Restore purchase to move it here.",
    25,
    async () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date('2026-12-16T12:00:00.000Z'))
      auth.account = true
      return subscribe('held-elsewhere')
    },
  ],
  [
    'after a purchase of nothing on sale',
    'Subscriptions are not available yet.',
    26,
    async () => subscribe('unavailable'),
  ],
  [
    'after a purchase that failed',
    'The store could not complete the purchase. Try again in a moment.',
    26,
    async () => subscribe('failed'),
  ],
  [
    'after a purchase our servers could not name a buyer for',
    'Our servers could not be reached, so nothing was bought. Try again in a moment.',
    26,
    async () => subscribe('no-server'),
  ],
  [
    'offline',
    "You're offline. Connect to the internet, then try again.",
    26,
    async () => {
      offline()
      return subscribe('failed')
    },
  ],
  [
    'restoring',
    'Restoring…',
    25,
    async () =>
      press('Restore purchase', {
        restore: async () => new Promise(() => undefined),
      }),
  ],
  [
    'after a restore that found nothing',
    'No Mercury Pitch Cloud subscription was found to restore.',
    26,
    async () => press('Restore purchase', {}),
  ],
  [
    'with the songs on their way, without an account',
    'Your songs are on their way. They arrive in a moment. With an account you keep your subscription on a new phone, and the songs you have left.',
    6,
    bought,
  ],
  [
    'with the songs late, to an account',
    'Your songs arrive within a few minutes.',
    5,
    async () => {
      auth.account = true
      return subscribe('purchased')
    },
  ],
  [
    'with none left this month, to an account',
    'No songs are left this month. 20 more when your subscription renews.',
    5,
    async () => {
      auth.account = true
      resetKaraokeSongsForTests({ ...songs, left: 0, subscribed: true })
      return subscribe('moved')
    },
  ],
  [
    'with the songs here, on an iPad',
    '20 songs a month are yours. With an account you keep your subscription on a new iPad, and the songs you have left.',
    6,
    async () => {
      putBack.push(actAsIpad())
      resetKaraokeSongsForTests({ ...songs, left: 20, subscribed: true })
      return subscribe('moved')
    },
  ],
  [
    'with the songs here, on a tablet',
    '20 songs a month are yours. With an account you keep your subscription on a new tablet, and the songs you have left.',
    6,
    async () => {
      putBack.push(actAsAndroidTablet())
      resetKaraokeSongsForTests({ ...songs, left: 20, subscribed: true })
      return subscribe('moved')
    },
  ],
  [
    'on a phone that pays, with nobody signed in',
    'Use another account',
    8,
    async () => onPhone(),
  ],
  [
    'on a phone that pays, signed in to an account without it',
    "This account doesn't have it yet. Restore purchase moves it here from any other account.",
    8,
    async () => {
      auth.account = true
      return onPhone()
    },
  ],
  [
    'on a phone that pays, where our server is silent',
    'Our servers could not be reached. Try again in a moment.',
    5,
    async () => {
      auth.account = true
      server.heard = false
      return onPhone()
    },
  ],
  [
    'on a phone that pays, asking after the sign-in',
    'Looking for your songs…',
    4,
    async () => {
      await onPhone({
        storeSubscribed: async () => new Promise(() => undefined),
      })
      setCloudOfferAside(null)
      auth.account = true
      void returnToCloudOffer(true)
    },
  ],
]

describe('the offer, turned while it is open', () => {
  it.each(STATES)(
    'leaves no plain letter %s',
    async (_, line, least, reach) => {
      await reach()
      await waitFor(() => expect(said()).toContain(line))
      const english = said()
      expect(english.length).toBeGreaterThanOrEqual(least)

      setAppLocale('en-XA')

      expect(said()).toHaveLength(english.length)
      expect(plain()).toEqual([])
    },
  )

  // Read as their list is built, the steps' words would follow as well, in
  // rows drawn anew, whose entrance would play again.
  it('keeps the rows of its three steps', async () => {
    await open()
    const steps = screen.getAllByRole('listitem')
    expect(steps).toHaveLength(3)

    setAppLocale('en-XA')

    expect(plain()).toEqual([])
    screen.getAllByRole('listitem').forEach((row, at) => {
      expect(row).toBe(steps[at])
    })
  })

  it('comes to every message of the module', () => {
    expect(neverAsked('i18n:cloud-offer')).toEqual([])
  })
})
