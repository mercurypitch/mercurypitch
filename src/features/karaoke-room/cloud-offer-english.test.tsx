// ============================================================
// The Cloud offer in English, pinned before its words move into messages
// ============================================================
//
// What a singer reads before paying, and what the stores' reviewers check:
// the whole sheet, line by line and in order, opened each way it opens, in
// each state of the price's slot, on each device, with and without an
// account; what the status line says while the store works and after each of
// its answers; and what follows a yes. These cases were written before the
// words moved into their messages modules and stay as they are through the
// move, so the move is seen to change no word.

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Notifications from '@/stores/notifications-store'
import type * as Songs from './karaoke-songs'
import type { KaraokeSongs } from './karaoke-songs'

/** Holds the wait between two asks after a purchase, while set. */
const server = vi.hoisted(() => ({ hold: null as Promise<void> | null }))
vi.mock('./karaoke-songs', async (importOriginal) => {
  const actual = await importOriginal<typeof Songs>()
  return {
    ...actual,
    refreshKaraokeSongs: async () => Promise.resolve(actual.karaokeSongs()),
    awaitSubscription: async (
      refresh: () => Promise<KaraokeSongs>,
      options?: Parameters<typeof actual.awaitSubscription>[1],
    ) =>
      actual.awaitSubscription(refresh, {
        ...options,
        wait: async () => server.hold ?? Promise.resolve(),
      }),
  }
})
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))

const auth = vi.hoisted(() => ({ account: false }))
vi.mock('@/db/services/auth-service', () => ({
  accountHeld: () => auth.account,
  hasUpgradedAccount: () => auth.account,
  hasValidToken: () => true,
  needsSignIn: () => false,
  requireAuth: async () => Promise.resolve(true),
}))
vi.mock('@/db/services/auth-me-service', () => ({
  readMe: async () =>
    Promise.resolve({
      status: 'ok',
      me: {
        user: {
          authProvider: 'password',
          email: 'singer@example.com',
          emailVerified: false,
        },
        profile: null,
      },
    }),
}))

const raised = vi.hoisted(() => ({ notices: [] as unknown[][] }))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<typeof Notifications>()),
  showNotification: (...given: unknown[]) => {
    raised.notices.push(given)
  },
}))

import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_HARMONY_LAKE, EXERCISE_HOME_NOTE_LIGHTHOUSE, EXERCISE_LEAP_CLIFFS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_NG_SLIDES_BRIDGE, EXERCISE_WARM_UP_PATH, } from '@/lib/domain/exercise-contracts'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { registerShellApi } from '@/stores/native-shell-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import type { CloudOfferSource } from './cloud-offer-store'
import { openCloudOffer, openRoomOffer, resetCloudOfferForTests, settleCloudAfterSignIn, } from './cloud-offer-store'
import { CloudOffer, SLOW_PURCHASE_MS } from './CloudOffer'
import { resetKaraokeSongsForTests } from './karaoke-songs'

// ------------------------------------------------------------
// The sheet's lines, from the top
// ------------------------------------------------------------

/** The button at the top, the art and the kicker, over every title. */
const TOP = ['Not now', 'picture: ', 'Mercury Pitch Cloud']

const TITLE = 'Sing your own songs'

const FILES_STEP = [
  '1',
  'Pick a song from Files',
  'MP3, M4A, WAV or FLAC, up to 12 minutes',
]
const SPLIT_STEP = [
  '2',
  'Our servers take the voice out',
  'Keep it as a quiet guide, or switch it off',
]
const STEPS = [
  ...FILES_STEP,
  ...SPLIT_STEP,
  '3',
  'Sing it on this phone',
  'Saved here. Plays offline.',
]

const STAYS_FREE =
  'The Sing room, the Ear Lab drills and the example songs are free without a subscription.'

/** The plan, its last space one that keeps the number on the line. */
const PLAN = ['20 songs a month', 'Unused songs carry over, up to\u00a050']

const FREE_ACCOUNT = 'Sign up and confirm your email for 1 free song a month'

const TERMS =
  'Renews every month until you cancel. Cancel any time in Settings.'

/** The small links. A phone with no account has Sign in before them. */
const FOOT = ['Restore purchase', 'Terms', 'Privacy']
const FOOT_SIGNED_OUT = ['Sign in', ...FOOT]

/** The offer with the store's price in view, to a phone with no account. */
const PRICED = [
  `name: ${TITLE}`,
  ...TOP,
  TITLE,
  ...STEPS,
  STAYS_FREE,
  ...PLAN,
  '€4.99',
  'a month',
  'Subscribe',
  FREE_ACCOUNT,
  TERMS,
  ...FOOT_SIGNED_OUT,
]

/** The same, with some of its lines said another way. */
const pricedWith = (lines: Readonly<Record<string, string>>): string[] =>
  PRICED.map((line) => lines[line] ?? line)

// ------------------------------------------------------------
// Opening it
// ------------------------------------------------------------

const PRICE = { priceText: '€4.99', title: 'Mercury Pitch Cloud' }

const noSongs: KaraokeSongs = {
  left: 0,
  subscribed: false,
  renewsAt: null,
  perPeriod: 20,
}

const subscriber: KaraokeSongs = { ...noSongs, left: 20, subscribed: true }

let unregister: (() => void) | undefined
const putBack: (() => void)[] = []

/** The shell, with a store that has the plan to sell. */
function withStore(over: Partial<KaraokeSubscriptionApi> = {}): void {
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('cancelled' as const),
      restore: async () => Promise.resolve('nothing' as const),
      offer: async () => Promise.resolve(PRICE),
      ...over,
    },
  })
}

/** What the sheet says, once it says `line`. */
async function saidOnce(line: string): Promise<string[]> {
  return waitFor(() => {
    const said = saidIn(screen.getByRole('dialog'))
    expect(said).toContain(line)
    return said
  })
}

/** The offer, opened from the import with the price in view. */
async function openPriced(over: Partial<KaraokeSubscriptionApi> = {}) {
  withStore(over)
  render(() => <CloudOffer />)
  openCloudOffer('import')
  await saidOnce('€4.99')
}

const press = (name: string): void => {
  fireEvent.click(screen.getByRole('button', { name }))
}

const statusLine = (): string => screen.getByRole('status').textContent ?? ''

/** A promise and the way to settle it, for a store still at work. */
function held<T>(): { promise: Promise<T>; answer: (value: T) => void } {
  let answer!: (value: T) => void
  const promise = new Promise<T>((resolve) => {
    answer = resolve
  })
  return { promise, answer }
}

beforeEach(() => {
  server.hold = null
  auth.account = false
  raised.notices = []
  resetKaraokeSongsForTests(noSongs)
  resetCloudOfferForTests()
})

afterEach(() => {
  cleanup()
  unregister?.()
  unregister = undefined
  for (const undo of putBack.splice(0)) undo()
  resetCloudOfferForTests()
  vi.useRealTimers()
})

describe('the offer, line by line', () => {
  it.each<[CloudOfferSource]>([
    ['import'],
    ['settings'],
    ['onboarding'],
    ['onboarding-exit'],
  ])('reads the same opened from %s', async (source) => {
    withStore()
    render(() => <CloudOffer />)
    openCloudOffer(source)

    expect(await saidOnce('€4.99')).toEqual(PRICED)
  })

  it.each<[PremiumExerciseId, string]>([
    [EXERCISE_LONG_NOTE_LANTERN, "You've had your free run of Long note."],
    [EXERCISE_ECHO_STARS, "You've had your free run of Echo."],
    [EXERCISE_NG_SLIDES_BRIDGE, "You've had your free run of Ng slides."],
    [EXERCISE_LIP_ROLL_BAY, "You've had your free run of Lip roll."],
    [EXERCISE_WARM_UP_PATH, "You've had your free warm-up."],
    [EXERCISE_HOME_NOTE_LIGHTHOUSE, "You've had your free runs of Home note."],
    [EXERCISE_FIRST_NOTE_STAGE, "You've had your free runs of First note."],
    [EXERCISE_LEAP_CLIFFS, "You've had your free runs of Leap."],
    [EXERCISE_HARMONY_LAKE, "You've had your free runs of Harmony."],
  ])(
    'takes a title and a line of its own from the room %s',
    async (id, had) => {
      withStore()
      render(() => <CloudOffer />)
      openRoomOffer(id)

      expect(await saidOnce('€4.99')).toEqual([
        'name: Keep training with Merc',
        ...TOP,
        'Keep training with Merc',
        `${had} Every Merc room, as often as you like, and your own songs to sing.`,
        ...PRICED.slice(1 + TOP.length + 1),
      ])
    },
  )

  it.each([
    ['ios', 'iPad', actAsIpad, 'Pick a song from Files'],
    ['android', 'phone', () => () => undefined, 'Pick a song from your phone'],
    ['android', 'tablet', actAsAndroidTablet, 'Pick a song from your tablet'],
    // No Android says it is an iPad: the step still has the word for one.
    ['android', 'iPad', actAsIpad, 'Pick a song from your iPad'],
  ] as const)(
    'names the device on %s: %s',
    async (platform, device, act, pick) => {
      putBack.push(act())
      withStore()
      render(() => <CloudOffer platform={platform} />)
      openCloudOffer('settings')

      expect(await saidOnce('€4.99')).toEqual(
        pricedWith({
          'Pick a song from Files': pick,
          'Sing it on this phone': `Sing it on this ${device}`,
        }),
      )
    },
  )

  it('reads the plan the server names, and the most that carries over', async () => {
    resetKaraokeSongsForTests({ ...noSongs, perPeriod: 25, cap: 60 })
    await openPriced()

    expect(saidIn(screen.getByRole('dialog'))).toEqual(
      expect.arrayContaining([
        '25 songs a month',
        'Unused songs carry over, up to\u00a060',
      ]),
    )
  })
})

describe("the price's own slot", () => {
  /** The offer but for the price, the terms and what the status line says. */
  const withSlot = (slot: string[], status: string[]): string[] => [
    ...PRICED.slice(0, PRICED.indexOf('€4.99')),
    ...slot,
    ...status,
    'Subscribe',
    FREE_ACCOUNT,
    ...FOOT_SIGNED_OUT,
  ]

  it('waits while the store is asked', async () => {
    withStore({ offer: async () => new Promise(() => undefined) })
    render(() => <CloudOffer />)
    openCloudOffer('import')

    expect(await saidOnce('Subscribe')).toEqual(
      withSlot(['Asking the store for the price'], []),
    )
  })

  it('stands empty with nothing to sell', async () => {
    render(() => <CloudOffer />)
    openCloudOffer('import')

    expect(await saidOnce('Subscribe')).toEqual(
      withSlot([], ['Subscriptions are not available yet.']),
    )
  })

  it('has Retry when the store could not say', async () => {
    withStore({ offer: async () => Promise.reject(new Error('gone')) })
    render(() => <CloudOffer />)
    openCloudOffer('import')

    expect(await saidOnce('Retry')).toEqual(
      withSlot(
        ['Retry'],
        ['The price could not be loaded. Check the connection and try again.'],
      ),
    )
  })

  it('states the price and what it is for', async () => {
    await openPriced()

    expect(screen.getByTestId('cloud-price').textContent).toBe('€4.99 a month')
  })
})

describe('the offer to a singer with an account', () => {
  /** The offer without the free account's button and the foot's Sign in,
   *  `line` over the plan. */
  const withLine = (line: string): string[] =>
    PRICED.flatMap((said) => {
      if (said === FREE_ACCOUNT || said === 'Sign in') return []
      return said === STAYS_FREE ? [said, line] : [said]
    })

  it('says when the next free song comes', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-16T12:00:00.000Z'))
    auth.account = true
    await openPriced()

    expect(saidIn(screen.getByRole('dialog'))).toEqual(
      withLine('Your next free song comes on 1 January.'),
    )
  })

  it('asks for the email to be confirmed', async () => {
    auth.account = true
    resetKaraokeSongsForTests({ ...noSongs, monthly: false })
    await openPriced()

    expect(
      await saidOnce('Confirm your email for 1 free song a month.'),
    ).toEqual(withLine('Confirm your email for 1 free song a month.'))
  })
})

describe('the status line, while the store works', () => {
  const IPHONE =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'

  const actAsIphone = (): (() => void) => {
    const agent = vi
      .spyOn(navigator, 'userAgent', 'get')
      .mockReturnValue(IPHONE)
    return () => agent.mockRestore()
  }

  it.each([
    ['no store it knows', () => () => undefined, 'phone', 'the store'],
    ['an iPhone', actAsIphone, 'phone', 'the App Store'],
    ['an iPad', actAsIpad, 'iPad', 'the App Store'],
    ['Android', actAsAndroidTablet, 'tablet', 'Google Play'],
  ] as const)('names the store on %s', async (_, act, device, store) => {
    putBack.push(act())
    const wait = held<'cancelled'>()
    await openPriced({ subscribe: async () => wait.promise })
    vi.useFakeTimers()

    press('Subscribe')
    const buttons = screen.getAllByRole('button').map((b) => b.textContent)
    const atOnce = statusLine()
    vi.advanceTimersByTime(SLOW_PURCHASE_MS)
    const later = statusLine()
    vi.useRealTimers()
    wait.answer('cancelled')

    expect(buttons).toEqual([
      'Not now',
      'Subscribing…',
      FREE_ACCOUNT,
      'Sign in',
      'Restore purchase',
    ])
    expect(atOnce).toBe(`Waiting for ${store} to confirm…`)
    expect(later).toBe(
      `Still waiting for ${store}. A slow connection makes this take longer; your songs arrive as soon as it confirms.`,
    )
    // The singer canceled: nothing more to say, and Subscribe is back.
    await waitFor(() => expect(statusLine()).toBe(''))
    expect(saidIn(screen.getByRole('dialog'))).toEqual(
      pricedWith({ 'Sing it on this phone': `Sing it on this ${device}` }),
    )
  })

  it('says a restore is on its way', async () => {
    const wait = held<'nothing'>()
    await openPriced({ restore: async () => wait.promise })

    press('Restore purchase')

    expect(saidIn(screen.getByRole('dialog'))).toEqual(
      pricedWith({ 'Restore purchase': 'Restoring…' }),
    )
    wait.answer('nothing')
    await saidOnce('Restore purchase')
  })
})

describe('the status line, after the store', () => {
  const OFFLINE = "You're offline. Connect to the internet, then try again."

  it.each([
    [
      'pending',
      'The purchase is waiting for approval. The songs arrive once it is approved.',
    ],
    [
      'held-elsewhere',
      "You're already subscribed, on another account. Sign in to it to use your songs, or tap Restore purchase to move the subscription here.",
    ],
    ['unavailable', 'Subscriptions are not available yet.'],
    [
      'failed',
      'The store could not complete the purchase. Try again in a moment.',
    ],
  ] as const)('says a purchase is %s', async (outcome, line) => {
    await openPriced({ subscribe: async () => Promise.resolve(outcome) })

    press('Subscribe')

    const said = await saidOnce(line)
    expect(statusLine()).toBe(line)
    expect(said.filter((each) => each !== line)).toEqual(PRICED)
  })

  it.each([
    ['nothing', 'No Mercury Pitch Cloud subscription was found to restore.'],
    ['unavailable', 'Purchases are not available yet.'],
    ['failed', 'The store could not restore purchases. Try again in a moment.'],
  ] as const)('says a restore found %s', async (outcome, line) => {
    await openPriced({ restore: async () => Promise.resolve(outcome) })

    press('Restore purchase')

    await saidOnce(line)
    expect(statusLine()).toBe(line)
  })

  it('says a restore worked at once, and that the songs are late when the server never hears', async () => {
    const wait = held<undefined>()
    server.hold = wait.promise
    await openPriced({ restore: async () => Promise.resolve('restored') })

    press('Restore purchase')

    await saidOnce(
      'Your songs are on their way. They arrive in a moment. With an account you keep your subscription on a new phone, and the songs you have left.',
    )
    wait.answer(undefined)
    const late = await saidOnce(
      'Your songs arrive within a few minutes. With an account you keep your subscription on a new phone, and the songs you have left.',
    )
    expect(late.join(' ')).not.toContain('on their way')
  })

  it('says a phone is offline: before it asks, and once the store failed for it', async () => {
    const line = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    putBack.push(() => line.mockRestore())
    const wait = held<'failed'>()
    await openPriced({ subscribe: async () => wait.promise })

    press('Subscribe')
    const subscribing = statusLine()
    press('Restore purchase')
    const restoring = statusLine()
    line.mockReturnValue(true)
    press('Subscribe')
    const asking = statusLine()
    line.mockReturnValue(false)
    wait.answer('failed')

    expect([subscribing, restoring, asking]).toEqual([
      OFFLINE,
      OFFLINE,
      'Waiting for the store to confirm…',
    ])
    await waitFor(() => expect(statusLine()).toBe(OFFLINE))
  })
})

describe('what follows a yes', () => {
  const HEAD = ["name: You're subscribed", "You're subscribed", 'name: Close']

  it.each([
    ['phone', () => () => undefined],
    ['iPad', actAsIpad],
    ['tablet', actAsAndroidTablet],
  ] as const)('asks for an account, on a new %s', async (device, act) => {
    putBack.push(act())
    resetKaraokeSongsForTests(subscriber)
    render(() => <CloudOffer />)
    openCloudOffer('import', 'subscribed')

    expect(await saidOnce("You're subscribed")).toEqual([
      ...HEAD,
      `20 songs a month are yours. With an account you keep your subscription on a new ${device}, and the songs you have left.`,
      'Sign in',
      'Later',
    ])
  })

  it('says the songs are here, on their way, or late, to an account', async () => {
    auth.account = true
    const wait = held<undefined>()
    server.hold = wait.promise
    await openPriced({ subscribe: async () => Promise.resolve('purchased') })

    press('Subscribe')
    const coming = await saidOnce("You're subscribed")
    wait.answer(undefined)
    const late = await saidOnce('Your songs arrive within a few minutes.')
    resetKaraokeSongsForTests(subscriber)
    const here = saidIn(screen.getByRole('dialog'))

    expect(coming).toEqual([
      ...HEAD,
      'Your songs are on their way. They arrive in a moment.',
      'Done',
    ])
    expect(late).toEqual([
      ...HEAD,
      'Your songs arrive within a few minutes.',
      'Done',
    ])
    expect(here).toEqual([...HEAD, '20 songs a month are yours.', 'Done'])
  })

  it("joins the account's sentence to each of them with one space", async () => {
    const wait = held<undefined>()
    server.hold = wait.promise
    await openPriced({ subscribe: async () => Promise.resolve('purchased') })

    press('Subscribe')
    await saidOnce("You're subscribed")
    const text = () =>
      within(screen.getByTestId('cloud-subscribed')).getByText(/account/u)
        .textContent

    expect(text()).toBe(
      'Your songs are on their way. They arrive in a moment. With an account you keep your subscription on a new phone, and the songs you have left.',
    )
    wait.answer(undefined)
    await waitFor(() =>
      expect(text()).toBe(
        'Your songs arrive within a few minutes. With an account you keep your subscription on a new phone, and the songs you have left.',
      ),
    )
  })
})

describe('the notice of a subscription brought to the account', () => {
  it('is raised once a sign-in has carried it', async () => {
    withStore({ carryToAccount: async () => Promise.resolve('moved') })

    await settleCloudAfterSignIn()

    expect(raised.notices).toEqual([
      [
        'Your Mercury Pitch Cloud subscription is on this account now.',
        'success',
      ],
    ])
  })
})
