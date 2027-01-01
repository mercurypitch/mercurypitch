// ============================================================
// The Karaoke room's songs: what is left, and how it is said
// ============================================================
//
// Songs, never credits (plan S8 §6.7). A subscriber reads "18 of 20 songs
// left this month". The server counts only the songs the app can spend,
// never credits bought on the web (owner, S7 D9), so the balance is never
// read as songs here; a worker that says nothing leaves them unknown.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { BillingMe } from '@/db/services/billing-service'

const billing = vi.hoisted(() => ({
  me: null as BillingMe | null,
  fetches: 0,
  identified: 0,
  // Whether each read went as a person's press.
  pressed: [] as boolean[],
  // How many reads had gone out at each ask to check with the store.
  checkedAfter: [] as number[],
  checkFails: false,
}))
vi.mock('@/db/services/billing-service', () => ({
  fetchBillingMe: vi.fn(
    async (
      _base?: string,
      _signal?: AbortSignal,
      options?: { userAction?: boolean },
    ) => {
      billing.fetches += 1
      billing.pressed.push(options?.userAction === true)
      return Promise.resolve(billing.me)
    },
  ),
}))
vi.mock('@/db/services/store-subscription-check', () => ({
  checkStoreSubscription: vi.fn(async () => {
    billing.checkedAfter.push(billing.fetches)
    if (billing.checkFails) throw new Error('no answer')
    return Promise.resolve()
  }),
}))
vi.mock('@/db/services/auth-service', () => ({
  requireAuth: vi.fn(async () => {
    billing.identified += 1
    return Promise.resolve(true)
  }),
}))

import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { KaraokeSongs } from './karaoke-songs'
import { awaitSubscription, collectLine, confirmCostLine, confirmEmailForFreeSong, freeSongUsed, freeSongWithheld, importChip, importLine, karaokeSongs, nextFreeSongLine, nextFreeSongOn, noSongsLeftLine, refreshKaraokeSongs, resetKaraokeSongsForTests, restoreNote, songsOnTheWay, songsOptionRow, STEMS_KEPT_DAYS, subscriptionStatusLine, } from './karaoke-songs'
import { KARAOKE_SONGS } from './karaoke-songs.cloud.messages'

const subscriber: KaraokeSongs = {
  left: 18,
  subscribed: true,
  renewsAt: '2026-10-27T10:00:00.000Z',
  perPeriod: 20,
}

beforeEach(() => {
  billing.me = null
  billing.fetches = 0
  billing.identified = 0
  billing.checkedAfter = []
  billing.checkFails = false
  resetKaraokeSongsForTests()
})

describe('asking the server', () => {
  it("reads a subscriber's songs from /me", async () => {
    billing.me = {
      creditBalance: 18,
      entitlements: [],
      stripeConfigured: false,
      songs: { ...subscriber, left: 18, cap: 50 },
    }

    await refreshKaraokeSongs()

    expect(karaokeSongs()).toEqual({ ...subscriber, cap: 50 })
  })

  it("reads the month's free song where the server says, and nothing where it does not", async () => {
    const signedIn = {
      left: 1,
      subscribed: false,
      renewsAt: null,
      perPeriod: 20,
    }
    billing.me = {
      creditBalance: 0,
      entitlements: [],
      stripeConfigured: false,
      songs: { ...signedIn, cap: 50, free: 1 },
    }

    await refreshKaraokeSongs()
    expect(karaokeSongs().free).toBe(1)

    billing.me = {
      creditBalance: 0,
      entitlements: [],
      stripeConfigured: false,
      songs: { ...signedIn, cap: 50 },
    }
    await refreshKaraokeSongs()
    expect('free' in karaokeSongs()).toBe(false)
  })

  it('reads whether the singer gets a free song each month, where the server says', async () => {
    const used = {
      left: 0,
      subscribed: false,
      renewsAt: null,
      perPeriod: 20,
      cap: 50,
      free: 0,
    }
    billing.me = {
      creditBalance: 0,
      entitlements: [],
      stripeConfigured: false,
      songs: { ...used, monthly: false },
    }

    await refreshKaraokeSongs()
    expect(karaokeSongs().monthly).toBe(false)

    billing.me = { ...billing.me, songs: used }
    await refreshKaraokeSongs()
    expect('monthly' in karaokeSongs()).toBe(false)
  })

  it('never reads the balance as songs: web credits are not the app’s', async () => {
    resetKaraokeSongsForTests(subscriber)
    billing.me = {
      creditBalance: 5,
      entitlements: [],
      stripeConfigured: false,
    }

    await refreshKaraokeSongs()

    expect(karaokeSongs()).toEqual({
      left: null,
      subscribed: false,
      renewsAt: null,
      perPeriod: 20,
    })
  })

  it('keeps what it knew when the server does not answer', async () => {
    resetKaraokeSongsForTests(subscriber)

    await expect(refreshKaraokeSongs()).resolves.toEqual(subscriber)
    expect(karaokeSongs()).toEqual(subscriber)
  })

  // Restore purchase reads the songs again right after the press. Sent as
  // an ordinary call, it was refused while the API was out of reach.
  it('reads as the press only when a person pressed for it', async () => {
    billing.pressed = []

    await refreshKaraokeSongs({ userAction: true })
    await refreshKaraokeSongs()

    expect(billing.pressed).toEqual([true, false])
  })

  it('gives the phone its identity first only when asked to', async () => {
    await refreshKaraokeSongs()
    expect(billing.identified).toBe(0)

    await refreshKaraokeSongs({ identify: true })
    expect(billing.identified).toBe(1)
    expect(billing.fetches).toBe(2)
  })
})

describe('the words', () => {
  it('say songs, never credits, anywhere', () => {
    const lines = [
      importChip(subscriber),
      importLine(subscriber),
      confirmCostLine(subscriber, 1),
      noSongsLeftLine(subscriber),
      subscriptionStatusLine(subscriber),
      JSON.stringify(songsOptionRow(subscriber)),
    ]
    for (const line of lines) expect(line).not.toMatch(/credit/i)
  })

  it("count a subscriber's month", () => {
    expect(importChip(subscriber)).toBe('18 of 20 songs left')
    expect(importLine(subscriber)).toBe(
      'Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes.',
    )
    expect(songsOptionRow(subscriber)).toEqual({
      label: 'Songs this month',
      value: '18 of 20 left',
    })
    expect(confirmCostLine(subscriber, 1)).toBe(
      'Uses 1 of your 20 songs this month. 17 left after this.',
    )
    expect(confirmCostLine(subscriber, 3)).toBe(
      'Uses 3 of your 20 songs this month. 15 left after this.',
    )
  })

  it('count songs carried over past the month as a plain number', () => {
    const carried = { ...subscriber, left: 35 }

    expect(importChip(carried)).toBe('35 songs left')
    expect(songsOptionRow(carried)).toEqual({
      label: 'Songs',
      value: '35 left',
    })
    expect(confirmCostLine(carried, 1)).toBe(
      'Uses 1 of your songs. 34 left after this.',
    )
  })

  it('count an account without a subscription as its songs, not a month', () => {
    const dev = { left: 1, subscribed: false, renewsAt: null, perPeriod: 20 }

    expect(importChip(dev)).toBe('1 song left')
    expect(confirmCostLine(dev, 1)).toBe(
      'Uses 1 of your songs. 0 left after this.',
    )
  })

  it("name a signed-in singer's free song of the month as that", () => {
    const signedIn = {
      left: 1,
      subscribed: false,
      renewsAt: null,
      perPeriod: 20,
      free: 1,
    }

    expect(importChip(signedIn)).toBe('Your free song this month')
    // Review access on top of it is songs, plainly counted.
    expect(importChip({ ...signedIn, left: 4 })).toBe('4 songs left')
  })

  it('offer the subscription where nothing is left and nothing renews', () => {
    const none = { left: 0, subscribed: false, renewsAt: null, perPeriod: 20 }

    expect(importChip(none)).toBeNull()

    expect(importLine(none)).toBe(
      'Any song from Files. Our server separates the voice from the music, and the song then lives on this phone. Part of the subscription.',
    )
    expect(songsOptionRow(none)).toEqual({ label: 'Songs', value: 'None left' })
  })

  it('say only what a song is while the count is not known', () => {
    const unknown = {
      left: null,
      subscribed: false,
      renewsAt: null,
      perPeriod: 20,
    }

    expect(importChip(unknown)).toBeNull()
    expect(songsOptionRow(unknown)).toBeNull()
    expect(importLine(unknown)).toBe(
      'Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes.',
    )
    expect(confirmCostLine(unknown, 2)).toBe('Uses 2 of your songs.')
  })

  it('say what the store answered to Restore purchases, the same wherever it is asked', () => {
    expect(restoreNote('restored')).toBe(
      'Your Mercury Pitch Cloud subscription is restored.',
    )
    expect(restoreNote('nothing')).toBe(
      'No Mercury Pitch Cloud subscription was found to restore.',
    )
    expect(restoreNote('unavailable')).toBe('Purchases are not available yet.')
    expect(restoreNote('failed')).toBe(
      'The store could not restore purchases. Try again in a moment.',
    )
  })

  it('say when the songs come back, and how the subscription stands', () => {
    expect(noSongsLeftLine(subscriber)).toBe('20 more on 27 October.')
    expect(subscriptionStatusLine(subscriber)).toBe(
      'Subscribed, renews on 27 October',
    )
    expect(subscriptionStatusLine({ ...subscriber, subscribed: false })).toBe(
      'Not subscribed',
    )
    expect(noSongsLeftLine({ ...subscriber, renewsAt: null })).toBe(
      '20 more when your subscription renews.',
    )
    // The store has not said yet whether it renews: no day for more songs.
    expect(noSongsLeftLine(subscriber, 'unknown')).toBe(
      '20 more when your subscription renews.',
    )
  })

  // Canceled in the store it runs on, and no songs come on the day.
  it('says the last day of a canceled subscription, and no day while that is not known', () => {
    expect(noSongsLeftLine(subscriber, 'ends')).toMatch(
      /^Your subscription runs until \d+ \w+\.$/u,
    )
    expect(subscriptionStatusLine(subscriber, 'ends')).toMatch(
      /^Runs until \d+ \w+$/u,
    )
    expect(subscriptionStatusLine(subscriber, 'unknown')).toBe('Subscribed')
  })
})

describe('the next free song', () => {
  it('comes on the 1st of next month', () => {
    expect(nextFreeSongOn(new Date('2026-10-16T12:00:00.000Z'))).toBe(
      '1 November',
    )
    expect(nextFreeSongOn(new Date('2026-12-31T12:00:00.000Z'))).toBe(
      '1 January',
    )
    expect(nextFreeSongLine(new Date('2026-10-16T12:00:00.000Z'))).toBe(
      'Your next free song comes on 1 November.',
    )
  })

  it("follows the server's month, which is UTC's, wherever the phone is", () => {
    // 31 October, 20:00 in California: November already, at the server.
    expect(nextFreeSongOn(new Date('2026-11-01T04:00:00.000Z'))).toBe(
      '1 December',
    )
  })

  it('is used only by a signed-in singer without a subscription and none left', () => {
    const none = { left: 0, subscribed: false, renewsAt: null, perPeriod: 20 }

    expect(freeSongUsed(none, true)).toBe(true)
    expect(freeSongUsed(none, false)).toBe(false)
    expect(freeSongUsed({ ...none, left: 1 }, true)).toBe(false)
    expect(freeSongUsed({ ...none, subscribed: true }, true)).toBe(false)
    expect(freeSongUsed({ ...none, left: null }, true)).toBe(false)
  })

  it('is never promised to a singer the server gives none a month', () => {
    const none = { left: 0, subscribed: false, renewsAt: null, perPeriod: 20 }

    expect(freeSongUsed({ ...none, monthly: true }, true)).toBe(true)
    expect(freeSongUsed({ ...none, monthly: false }, true)).toBe(false)
  })
})

describe('a free song a month the account does not get yet', () => {
  const none = {
    left: 0,
    subscribed: false,
    renewsAt: null,
    perPeriod: 20,
    monthly: false,
  }
  const unconfirmed = {
    authProvider: 'password' as const,
    email: 'singer@example.com',
    emailVerified: false,
  }

  it('is withheld only from a signed-in singer without a subscription', () => {
    expect(freeSongWithheld(none, true)).toBe(true)
    expect(freeSongWithheld({ ...none, left: 3 }, true)).toBe(true)
    expect(freeSongWithheld(none, false)).toBe(false)
    expect(freeSongWithheld({ ...none, subscribed: true }, true)).toBe(false)
    expect(freeSongWithheld({ ...none, monthly: true }, true)).toBe(false)
    // An older server says nothing, and nothing is read into it.
    const { monthly: _monthly, ...older } = none
    expect(freeSongWithheld(older, true)).toBe(false)
  })

  it('comes with a confirmed email, so only an unconfirmed one is asked', () => {
    expect(confirmEmailForFreeSong(unconfirmed)).toBe(true)
    expect(
      confirmEmailForFreeSong({ ...unconfirmed, emailVerified: true }),
    ).toBe(false)
    expect(confirmEmailForFreeSong({ ...unconfirmed, email: null })).toBe(false)
    expect(
      confirmEmailForFreeSong({ ...unconfirmed, authProvider: 'anonymous' }),
    ).toBe(false)
    expect(KARAOKE_SONGS.confirmEmail).toBe(
      'Confirm your email for 1 free song a month.',
    )
  })
})

describe('how long a separated song waits', () => {
  // Owner, 28 Sep: never promise 48 hours. The copy asks for the song to be
  // collected within what the stems' R2 lifecycle rule actually keeps.
  it('asks for about a day, the one the stems are kept', () => {
    expect(STEMS_KEPT_DAYS).toBe(1)
    expect(collectLine(1)).toBe(
      'Open Mercury Pitch within about a day to save it to this phone.',
    )
    expect(collectLine(3)).toBe(
      'Open Mercury Pitch within about a day to save them to this phone.',
    )
  })

  it('is the lifecycle rule the bucket is documented to carry', () => {
    const runbook = readFileSync(
      resolve(__dirname, '../../../docs/claude/RUNPOD.md'),
      'utf8',
    )
    expect(runbook).toContain(`--expire-days ${STEMS_KEPT_DAYS}`)
    expect(runbook).toMatch(
      new RegExp(`\`runpod-dev/\` objects after ${STEMS_KEPT_DAYS} day`, 'u'),
    )
  })
})

describe('after the store says yes', () => {
  // A purchase or a restore reaches the server through RevenueCat's
  // webhook, usually within seconds, so /me is asked again until it has.
  const waiting: KaraokeSongs = {
    left: 0,
    subscribed: false,
    renewsAt: null,
    perPeriod: 20,
  }

  it('asks again until the server has heard, and says so meanwhile', async () => {
    const answers = [waiting, waiting, subscriber]
    const seen: boolean[] = []
    const refresh = vi.fn(async () => {
      seen.push(songsOnTheWay())
      return Promise.resolve(answers.shift() ?? subscriber)
    })
    const wait = vi.fn(async () => Promise.resolve())

    await expect(awaitSubscription(refresh, { wait })).resolves.toEqual(
      subscriber,
    )
    expect(refresh).toHaveBeenCalledTimes(3)
    expect(wait).toHaveBeenCalledTimes(2)
    expect(seen).toEqual([true, true, true])
    expect(songsOnTheWay()).toBe(false)
  })

  // Only the first ask can be the press that sent it: the rest are the
  // page asking by itself, which the API's gate may hold back.
  it('tells each ask which it is', async () => {
    const answers = [waiting, waiting, subscriber]
    const refresh = vi.fn(async (_asked: number) =>
      Promise.resolve(answers.shift() ?? subscriber),
    )

    await awaitSubscription(refresh, { wait: async () => undefined })

    expect(refresh.mock.calls).toEqual([[0], [1], [2]])
  })

  it('settles for what it last heard after a few tries', async () => {
    const refresh = vi.fn(async () => Promise.resolve(waiting))

    await expect(
      awaitSubscription(refresh, { tries: 3, wait: async () => undefined }),
    ).resolves.toEqual(waiting)
    expect(refresh).toHaveBeenCalledTimes(3)
    expect(songsOnTheWay()).toBe(false)
  })

  // The server hears of a purchase from RevenueCat's webhook, which can take
  // a minute, or never come. It can ask RevenueCat itself.
  it('has the server check with the store, once, when nothing came in nine seconds', async () => {
    billing.me = {
      creditBalance: 0,
      entitlements: [],
      stripeConfigured: false,
      songs: {
        left: 0,
        cap: 50,
        subscribed: false,
        renewsAt: null,
        perPeriod: 20,
      },
    }
    let waited = 0

    await awaitSubscription(async () => refreshKaraokeSongs(), {
      wait: async (ms) => {
        waited += ms
        if (waited === 9_000) expect(billing.checkedAfter).toEqual([])
        return Promise.resolve()
      },
    })

    // After the fourth read, at nine seconds; then the reads go on.
    expect(billing.checkedAfter).toEqual([4])
    expect(billing.fetches).toBe(10)
  })

  it('reads the songs again as soon as the server has checked', async () => {
    const wait = vi.fn(async () => Promise.resolve())
    const refresh = vi.fn(async (asked: number) =>
      Promise.resolve(asked < 4 ? waiting : subscriber),
    )

    await expect(awaitSubscription(refresh, { wait })).resolves.toEqual(
      subscriber,
    )

    expect(billing.checkedAfter).toHaveLength(1)
    expect(refresh).toHaveBeenCalledTimes(5)
    // Three waits before the check, and none after it.
    expect(wait).toHaveBeenCalledTimes(3)
  })

  it('checks nothing when the songs came by themselves', async () => {
    const answers = [waiting, waiting, waiting, subscriber]

    await awaitSubscription(
      async () => Promise.resolve(answers.shift() ?? subscriber),
      { wait: async () => undefined },
    )

    expect(billing.checkedAfter).toEqual([])
  })

  it('goes on asking when the check fails', async () => {
    billing.checkFails = true
    const refresh = vi.fn(async (asked: number) =>
      Promise.resolve(asked < 6 ? waiting : subscriber),
    )

    await expect(
      awaitSubscription(refresh, { wait: async () => undefined }),
    ).resolves.toEqual(subscriber)

    expect(refresh).toHaveBeenCalledTimes(7)
    expect(songsOnTheWay()).toBe(false)
  })
})

describe('the words, on an iPad', () => {
  it('say the songs live on this iPad', () => {
    const restore = actAsIpad()
    try {
      expect(collectLine(1)).toBe(
        'Open Mercury Pitch within about a day to save it to this iPad.',
      )
      expect(
        importLine({
          left: 0,
          subscribed: false,
          renewsAt: null,
          perPeriod: 20,
        }),
      ).toBe(
        'Any song from Files. Our server separates the voice from the music, and the song then lives on this iPad. Part of the subscription.',
      )
    } finally {
      restore()
    }
  })
})
