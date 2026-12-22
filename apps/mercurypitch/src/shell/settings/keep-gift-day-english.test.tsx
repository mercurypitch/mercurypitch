// ============================================================
// The launch gift's last day in English, pinned before it is written by
// the language layer
// ============================================================
//
// Keep's row for the gift, with the day it ends. The offer ends as a day
// does in UTC, so its last day is read in UTC and is the same on a phone in
// any time zone, and it is written day first on a phone set to any region.
// These cases were written before the day went through the language layer
// and stay as they are.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as BillingService from '@/db/services/billing-service'
import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import type * as NativeBuild from '@/lib/native-build'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { forgetAccountOffer, openKeep } from './account-offer'
import { AccountOfferSheet } from './AccountOffer'
import { resetAppGift } from './keep-gift'

const stand = vi.hoisted(() => ({
  gift: null as { songs: number; endsAt: string | null } | null,
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  needsSignIn: () => false,
}))
vi.mock('@/db/services/billing-service', async (importOriginal) => ({
  ...(await importOriginal<typeof BillingService>()),
  fetchAppGift: () => Promise.resolve(stand.gift),
}))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  KARAOKE_IMPORT: true,
}))

let view: RenderedShell | null = null

/** The last row of Keep's list, once the server's gift is in. */
async function giftRow(songs: number, endsAt: string): Promise<string | null> {
  stand.gift = { songs, endsAt }
  view = renderShell(() => <AccountOfferSheet />)
  openKeep()
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
  return (
    document.querySelector<HTMLElement>(
      '[data-testid="account-offer"] .mp-keep__rows > li:last-child',
    )?.textContent ?? null
  )
}

function close(): void {
  view?.unmount()
  view = null
  forgetAccountOffer()
  resetAppGift()
  resetKaraokeSongsForTests()
}

beforeEach(close)
afterEach(close)

describe("the launch gift's last day", () => {
  it.each([
    [
      'its last second',
      5,
      '2099-10-23T23:59:59.999Z',
      '5 more songs',
      '23 October',
    ],
    ['its first', 5, '2099-10-23T00:00:00.000Z', '5 more songs', '23 October'],
    ['a new year', 1, '2099-01-01T23:59:59.000Z', '1 more song', '1 January'],
    [
      'the last of a year',
      1,
      '2099-12-31T00:00:00.000Z',
      '1 more song',
      '31 December',
    ],
  ])('reads the UTC day at %s', async (_, count, endsAt, songs, day) => {
    expect(await giftRow(count, endsAt)).toBe(
      `Launch gift for new accounts: ${songs}, until ${day}`,
    )
  })
})
