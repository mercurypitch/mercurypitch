// ============================================================
// Keep, pinned: each line built with a value
// ============================================================
//
// The twin under the voiceprint card, the launch gift's row and the small
// print with and without the free song, each read whole as a singer reads
// it. Written before the move of this English into messages modules
// (CONVENTIONS.md section 9) and left as it is by it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as BillingService from '@/db/services/billing-service'
import type * as VoiceprintService from '@/db/services/voiceprint-service'
import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import type * as NativeBuild from '@/lib/native-build'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { forgetAccountOffer, openKeep } from './account-offer'
import type * as AccountState from './account-state'
import { AccountOfferSheet } from './AccountOffer'
import { resetAppGift } from './keep-gift'
import { resetSignIn } from './sign-in-state'

const stand = vi.hoisted(() => ({
  importing: false,
  prints: [] as unknown[],
  gift: null as { songs: number; endsAt: string | null } | null,
}))

vi.mock('@/features/account/sign-in-methods', () => ({
  appleSignInOffered: () => true,
  nativeGoogleSignInOffered: () => true,
  webGoogleSignInOffered: () => false,
}))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  needsSignIn: () => false,
}))
vi.mock('@/db/services/voiceprint-service', async (importOriginal) => ({
  ...(await importOriginal<typeof VoiceprintService>()),
  adoptDeviceVoiceprints: vi.fn(async () => 0),
  buildVoiceprintHint: vi.fn(() => undefined),
  loadLocalVoiceprints: () => stand.prints,
}))
vi.mock('@/db/services/billing-service', async (importOriginal) => ({
  ...(await importOriginal<typeof BillingService>()),
  fetchAppGift: () => Promise.resolve(stand.gift),
}))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get KARAOKE_IMPORT() {
    return stand.importing
  },
}))
vi.mock('./account-fill', () => ({ markAccountFillDue: vi.fn() }))
vi.mock('./voiceprint-ask', () => ({ askAfterSignIn: vi.fn() }))
vi.mock('./account-state', async (importOriginal) => ({
  ...(await importOriginal<typeof AccountState>()),
  refreshAccount: vi.fn(async () => undefined),
}))

/** A take with both ends of its range, its twin a name of two words. */
const PRINT = {
  id: 'print-1',
  summary: {
    lowMidi: 40,
    highMidi: 67,
    semitones: 27,
    accuracy: 80,
    steadiness: 70,
  },
  twin: 'Nina Simone',
  source: 'mirror',
  takenAt: '2026-10-16T09:00:00.000Z',
  madeBy: 'anonymous',
}

let view: RenderedShell | null = null

function q(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector)
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

async function open(): Promise<void> {
  view = renderShell(() => <AccountOfferSheet />)
  openKeep()
  await settle()
}

beforeEach(() => {
  stand.importing = false
  stand.prints = []
  stand.gift = null
  resetAppGift()
  resetKaraokeSongsForTests()
  resetSignIn()
  forgetAccountOffer()
})

afterEach(() => {
  view?.unmount()
  view = null
  resetSignIn()
  forgetAccountOffer()
  resetAppGift()
  resetKaraokeSongsForTests()
})

describe('the voiceprint card', () => {
  it('names the twin, the name held together on one line', async () => {
    stand.prints = [PRINT]
    await open()

    expect(q('.mp-keep__print-twin')?.textContent).toBe(
      'You share a range with Nina\u00a0Simone.',
    )
  })
})

describe('the small print', () => {
  it('accepts the Terms and the Privacy policy, each a link', async () => {
    await open()

    const fine = q('[data-testid="keep-fine"]')
    const links = [...(fine?.querySelectorAll('a') ?? [])].map((a) => [
      a.textContent,
      a.getAttribute('href'),
    ])

    expect(fine?.textContent).toBe(
      'By continuing you accept the Terms and the Privacy policy.',
    )
    expect(links).toEqual([
      ['Terms', TERMS_URL],
      ['Privacy policy', PRIVACY_URL],
    ])
  })

  it("leads with the free song's confirmed email in a build that splits songs", async () => {
    stand.importing = true
    await open()

    expect(q('[data-testid="keep-fine"]')?.textContent).toBe(
      'The free song is yours once your email is confirmed. By continuing you accept the Terms and the Privacy policy.',
    )
  })
})

describe("the launch gift's row", () => {
  it('counts the songs a new account gets', async () => {
    stand.importing = true
    stand.gift = { songs: 5, endsAt: null }
    await open()

    const rows = [
      ...document.querySelectorAll<HTMLElement>(
        '[data-testid="account-offer"] .mp-keep__rows > li',
      ),
    ].map((row) => row.textContent)

    expect(rows).toEqual([
      'Your progress on every phone and the web',
      '1 free karaoke song every month',
      'Launch gift for new accounts: 5 more songs',
    ])
  })
})
