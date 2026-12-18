// ============================================================
// Keep in the pseudo-language: nothing left in plain English
// ============================================================
//
// The sheet's title and its name, Not now, the voiceprint card, the rows,
// the fact and the ways in come through the language layer
// (keep.messages.ts, the sign-in sheet's sign-in.messages.ts for the two
// buttons and the small print), and so do a build with Cloud's free song,
// its caveat and the launch gift (keep.cloud.messages.ts). A page in the
// pseudo-language shows none of them in plain English. What it still
// shows, each named where it is asserted: the twin's name, and the gift's
// last day, which is a date as launch-gift-copy.ts writes one. The range
// is two note names, which the sweep reads as names. The small print is
// one message drawn around its links, so it is swept whole
// (src/tests/helpers/pseudo-rich.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as BillingService from '@/db/services/billing-service'
import type * as VoiceprintService from '@/db/services/voiceprint-service'
import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { offerDay } from '@/lib/launch-gift-copy'
import type * as NativeBuild from '@/lib/native-build'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { KEEP, keepFact, keepGiftLine } from './account-copy'
import { forgetAccountOffer, openKeep, registerRangeFinder, } from './account-offer'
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

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The lines drawn around an element: one message each. */
const RICH = '.mp-signin__fine'

/** The twin's name as the card holds it together. */
const TWIN = 'Nina\u00a0Simone'

/** E2 to G4, with a twin: the take creating an account would adopt. */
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

const ENDS = '2099-01-01T23:59:59.000Z'

let view: RenderedShell | null = null
let unregister: (() => void) | null = null

function sheet(): HTMLElement {
  const found = document.querySelector<HTMLElement>(
    '[data-testid="account-offer"]',
  )
  if (found === null) throw new Error('Keep?')
  return found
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
  setAppLocale('en-XA')
})

afterEach(() => {
  unregister?.()
  unregister = null
  view?.unmount()
  view = null
  resetSignIn()
  forgetAccountOffer()
  resetAppGift()
  resetKaraokeSongsForTests()
  resetLocaleForTests()
})

describe('Keep in the pseudo-language', () => {
  it("says the sheet with no range measured in the layer's words", async () => {
    unregister = registerRangeFinder(vi.fn())

    await open()

    expect(
      document.querySelector<HTMLElement>('[data-testid="keep-find-range"]'),
    ).not.toBeNull()
    expect(plainEnglishAcross(sheet(), RICH)).toEqual([])
    expect(
      document
        .querySelector('[role="dialog"][aria-label]')
        ?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
  })

  it("says the voiceprint card in the layer's words, but the twin's name", async () => {
    stand.prints = [PRINT]

    await open()

    expect(sheet().querySelector('h2')?.textContent).toMatch(PSEUDO)
    // The twin is a singer, by name.
    expect(plainEnglishAcross(sheet(), RICH, { names: [TWIN] })).toEqual([])
  })

  it("says a build with Cloud's free song, its caveat and the gift in the layer's words, but the gift's day", async () => {
    stand.importing = true
    stand.gift = { songs: 5, endsAt: ENDS }

    await open()

    // The gift's last day: a date as launch-gift-copy.ts writes it.
    expect(
      plainEnglishAcross(sheet(), RICH, { names: [offerDay(ENDS)] }),
    ).toEqual([])
  })
})

describe("Keep's lines in the pseudo-language", () => {
  it('says each through the layer, the fact on each device', () => {
    stand.importing = true
    const restore = actAsIpad()
    try {
      const lines = [
        KEEP.notNow,
        KEEP.titleVoiceprint,
        KEEP.titleProgress,
        KEEP.voiceprintLabel,
        KEEP.everywhere,
        KEEP.freeSong,
        KEEP.freeSongEmail,
        KEEP.findRange,
        KEEP.apple,
        KEEP.google,
        KEEP.email,
        keepFact(),
        keepGiftLine(1, null),
        keepGiftLine(5, '1 January'),
      ]
      for (const line of lines) expect(line).toMatch(PSEUDO)
    } finally {
      restore()
    }
    expect(keepFact()).toMatch(PSEUDO)
  })
})
