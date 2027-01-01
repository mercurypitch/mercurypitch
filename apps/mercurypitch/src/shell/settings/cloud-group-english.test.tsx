// ============================================================
// The subscription in Settings in English, pinned before its words move
// ============================================================
//
// The Mercury Pitch Cloud group in each way a subscription can stand, what
// Restore purchase and Manage subscription say when they are answered, and
// the group on the Delete account screen, line by line. The renewal's day
// is the device's own, so each case is made from the day it should read.
// These cases were written before the words moved into their messages
// modules and stay as they are through the move, so the move is seen to
// change no word.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Songs from '@/features/karaoke-room/karaoke-songs'
import type { KaraokeSongs } from '@/features/karaoke-room/karaoke-songs'

vi.mock('@/features/karaoke-room/karaoke-songs', async (importOriginal) => {
  const actual = await importOriginal<typeof Songs>()
  return {
    ...actual,
    refreshKaraokeSongs: async () => Promise.resolve(actual.karaokeSongs()),
    awaitSubscription: async () => Promise.resolve(actual.karaokeSongs()),
  }
})

import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { registerShellApi } from '@/stores/native-shell-store'
import { saidIn } from '@/tests/helpers/said-in'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { CloudGroup } from './CloudGroup'
import { DeleteAccountCloud } from './DeleteAccountCloud'

/** Noon of the device's own 27 October, as the server writes it. */
const RENEWS = new Date(2026, 9, 27, 12).toISOString()

const subscriber: KaraokeSongs = {
  left: 18,
  subscribed: true,
  renewsAt: RENEWS,
  perPeriod: 20,
}

const none: KaraokeSongs = {
  left: 0,
  subscribed: false,
  renewsAt: null,
  perPeriod: 20,
}

let view: RenderedShell | null = null
let unregister: () => void = () => undefined

/** The shell, with a store that answers as `over` says. */
function withStore(over: Partial<KaraokeSubscriptionApi> = {}): void {
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('cancelled'),
      restore: async () => Promise.resolve('nothing'),
      ...over,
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

async function group(songs: KaraokeSongs): Promise<HTMLElement> {
  resetKaraokeSongsForTests(songs)
  view = renderShell(() => <CloudGroup />)
  await settle()
  return view.container
}

async function press(root: HTMLElement, id: string): Promise<void> {
  root.querySelector<HTMLElement>(`[data-settings-row="${id}"]`)?.click()
  await settle()
}

const statusLine = (root: HTMLElement): string | null | undefined =>
  root.querySelector('[role="status"]')?.textContent

/** The group's name, spoken and drawn. */
const TITLE = ['name: Mercury Pitch Cloud', 'Mercury Pitch Cloud']

beforeEach(() => {
  resetKaraokeSongsForTests(none)
})

afterEach(() => {
  view?.unmount()
  view = null
  unregister()
  unregister = () => undefined
  resetKaraokeSongsForTests()
})

describe('Mercury Pitch Cloud in Settings, line by line', () => {
  it('reads to a subscriber', async () => {
    withStore({ manage: async () => Promise.resolve('opened') })

    expect(saidIn(await group(subscriber))).toEqual([
      ...TITLE,
      'Subscribed, renews on 27 October20 songs a month',
      'Songs this month',
      '18 of 20 left',
      'Manage subscription',
      'Restore purchase',
    ])
  })

  it('reads to a subscriber whose renewal the server does not say, songs carried over', async () => {
    withStore()

    expect(
      saidIn(await group({ ...subscriber, left: 34, renewsAt: null })),
    ).toEqual([
      ...TITLE,
      'Subscribed20 songs a month',
      'Songs',
      '34 left',
      'Restore purchase',
    ])
  })

  it('reads to a singer without the subscription', async () => {
    withStore()

    expect(saidIn(await group(none))).toEqual([
      ...TITLE,
      'Not subscribed',
      'Songs',
      'None left',
      'See the planSing your own songs',
      'Restore purchase',
    ])
  })

  it.each([
    ['restored', 'Your Mercury Pitch Cloud subscription is restored.'],
    ['nothing', 'No Mercury Pitch Cloud subscription was found to restore.'],
    ['unavailable', 'Purchases are not available yet.'],
    ['failed', 'The store could not restore purchases. Try again in a moment.'],
  ] as const)('says a restore was %s', async (outcome, line) => {
    withStore({ restore: async () => Promise.resolve(outcome) })
    const root = await group(none)

    await press(root, 'cloud-restore')

    expect(statusLine(root)).toBe(line)
  })

  it("says the way to the store's page by hand", async () => {
    withStore({ manage: async () => Promise.reject(new Error('gone')) })
    const root = await group(subscriber)

    await press(root, 'cloud-manage')

    expect(statusLine(root)).toBe(
      "If Google Play didn't open: your picture there, Payments & subscriptions.",
    )
  })
})

describe('the subscription on Delete account, line by line', () => {
  /** The warning, and the group's name over it. */
  const WARNING = [
    'name: If you subscribe to Mercury Pitch Cloud',
    'If you subscribe to Mercury Pitch Cloud',
    'Deleting your account does not cancel itApple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account.',
  ]

  it('warns everyone, and has Manage for a subscriber', () => {
    withStore({ manage: async () => Promise.resolve('opened') })
    view = renderShell(() => <DeleteAccountCloud />)
    const toEveryone = saidIn(view.container)
    resetKaraokeSongsForTests(subscriber)

    expect(toEveryone).toEqual(WARNING)
    expect(saidIn(view.container)).toEqual([...WARNING, 'Manage subscription'])
  })

  it("says the way to the store's page by hand", async () => {
    withStore({ manage: async () => Promise.resolve('failed') })
    resetKaraokeSongsForTests(subscriber)
    view = renderShell(() => <DeleteAccountCloud />)

    await press(view.container, 'delete-cloud-manage')

    expect(statusLine(view.container)).toBe(
      "If Google Play didn't open: your picture there, Payments & subscriptions.",
    )
  })
})
