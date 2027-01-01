// ============================================================
// The month's songs in the pseudo-language, and their days in the app's
// language
// ============================================================
//
// Every line karaoke-songs.ts writes, drawn in English and turned to the
// pseudo-language while it is up: each follows, with no letter left that the
// layer did not write but a day's, which the pseudo-language writes as
// English does. The notice of a subscription brought to an account is said
// once, in the language the app is in then. The walk is held to every
// message of the module (karaoke-songs.cloud.messages.ts).
//
// The two days a line can name are written in the app's language, in the
// device's own time zone and in UTC as in English.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { For } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as Notifications from '@/stores/notifications-store'

vi.mock('./karaoke-songs.cloud.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_SONGS } = await importOriginal<{ KARAOKE_SONGS: object }>()
  return { KARAOKE_SONGS: noteAsked('i18n:karaoke-songs-cloud', KARAOKE_SONGS) }
})
vi.mock('@/db/services/billing-service', () => ({
  fetchBillingMe: async () => Promise.resolve(null),
}))
vi.mock('@/db/services/store-subscription-check', () => ({
  checkStoreSubscription: async () => Promise.resolve(),
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))

const raised = vi.hoisted(() => ({ lines: [] as string[] }))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<typeof Notifications>()),
  showNotification: (line: string) => {
    raised.lines.push(line)
  },
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import { registerShellApi } from '@/stores/native-shell-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { settleCloudAfterSignIn } from './cloud-offer-store'
import type { KaraokeSongs } from './karaoke-songs'
import { collectLine, confirmCostLine, formatRenewal, importChip, importLine, nextFreeSongLine, nextFreeSongOn, noSongsLeftLine, restoreNote, songsOptionRow, subscriptionStatusLine, } from './karaoke-songs'
import { KARAOKE_SONGS } from './karaoke-songs.cloud.messages'

/** Noon of the device's own 27 October. */
const RENEWS = new Date(2026, 9, 27, 12).toISOString()
const DECEMBER = new Date('2026-12-16T12:00:00.000Z')

/** The days below, in the pseudo-language as in English. */
const DAYS = ['27 October', '1 January']

const month = (left: number, renewsAt: string | null = null): KaraokeSongs => ({
  left,
  subscribed: true,
  renewsAt,
  perPeriod: 20,
})
const none = (left: number, free?: number): KaraokeSongs => ({
  left,
  subscribed: false,
  renewsAt: null,
  perPeriod: 20,
  ...(free === undefined ? {} : { free }),
})

/** A line for each way a line can turn, the device in hand's among them. */
const LINES: readonly (() => string | null | undefined)[] = [
  () => collectLine(1),
  () => collectLine(3),
  () => importChip(month(14)),
  () => importChip(month(34)),
  () => importChip(none(1)),
  () => importChip(none(1, 1)),
  () => importLine(none(0)),
  () => importLine(none(1)),
  () => songsOptionRow(month(14))?.label,
  () => songsOptionRow(month(14))?.value,
  () => songsOptionRow(month(34))?.label,
  () => songsOptionRow(month(34))?.value,
  () => songsOptionRow(none(0))?.value,
  () => confirmCostLine(month(18), 1),
  () => confirmCostLine(none(3), 2),
  () => noSongsLeftLine(month(0)),
  () => noSongsLeftLine(month(0, RENEWS)),
  () => noSongsLeftLine(month(0, RENEWS), 'ends'),
  () => nextFreeSongLine(DECEMBER),
  () => subscriptionStatusLine(none(0)),
  () => subscriptionStatusLine(none(0), 'renews', false),
  () => subscriptionStatusLine(month(20)),
  () => subscriptionStatusLine(month(20, RENEWS)),
  () => subscriptionStatusLine(month(20, RENEWS), 'ends'),
  () => restoreNote('restored'),
  () => restoreNote('nothing'),
  () => restoreNote('unavailable'),
  () => restoreNote('no-server'),
  () => restoreNote('failed'),
  // Two the offer and Settings read as they are.
  () => KARAOKE_SONGS.perMonth(20),
  () => KARAOKE_SONGS.confirmEmail,
]

const Lines = (): JSX.Element => (
  <ul data-testid="lines">
    <For each={LINES}>{(line) => <li>{line()}</li>}</For>
  </ul>
)

let putBack: (() => void) | undefined

afterEach(() => {
  cleanup()
  putBack?.()
  putBack = undefined
  raised.lines = []
})

describe("the month's songs, turned while they are on screen", () => {
  it.each([
    ['a phone', null],
    ['an iPad', actAsIpad],
    ['an Android tablet', actAsAndroidTablet],
  ] as const)('leave no plain letter on %s', (_, act) => {
    putBack = act?.()
    render(() => <Lines />)
    const list = screen.getByTestId('lines')
    // Every line is there in English first, so the walk reads them.
    expect(plainIn(list, DAYS)).toHaveLength(LINES.length)

    setAppLocale('en-XA')

    expect(saidIn(list)).toHaveLength(LINES.length)
    expect(plainIn(list, DAYS)).toEqual([])
  })

  it('say a subscription came along in the language the app is in', async () => {
    putBack = registerShellApi({
      pushSettings: vi.fn(),
      karaokeSubscription: {
        subscribe: async () => Promise.resolve('cancelled'),
        restore: async () => Promise.resolve('nothing'),
        carryToAccount: async () => Promise.resolve('moved'),
      },
    })
    vi.useFakeTimers()
    setAppLocale('en-XA')

    const settled = settleCloudAfterSignIn()
    await vi.runAllTimersAsync()
    await settled
    vi.useRealTimers()

    expect(raised.lines).toHaveLength(1)
    expect(raised.lines.filter((line) => holdsPlain(line))).toEqual([])
  })

  it('come to every message of the module', () => {
    expect(neverAsked('i18n:karaoke-songs-cloud')).toEqual([])
  })
})

describe('what a song costs, in German', () => {
  // "Danach übrig: / 0." was two lines of the import's sheet at 360 px.
  it('keeps the number that is left beside its words', async () => {
    await import('./karaoke-songs.cloud.messages.de')
    expect(withLocale('de', () => confirmCostLine(none(1), 1))).toBe(
      'Verbraucht 1 von deinen Songs. Danach übrig:\u00a00.',
    )
  })
})

describe("the days, in the app's language", () => {
  it('are written as Spanish says a day, in their own time zones', () => {
    // The first minute and the last of the device's own day, and the 1st of
    // the server's next month.
    const days = withLocale('es', () => [
      formatRenewal(new Date(2026, 9, 27, 0, 1).toISOString()),
      formatRenewal(new Date(2026, 9, 27, 23, 59).toISOString()),
      nextFreeSongOn(DECEMBER),
      nextFreeSongOn(new Date('2026-10-31T23:59:59.000Z')),
    ])

    expect(days).toEqual([
      '27 de octubre',
      '27 de octubre',
      '1 de enero',
      '1 de noviembre',
    ])
  })
})
