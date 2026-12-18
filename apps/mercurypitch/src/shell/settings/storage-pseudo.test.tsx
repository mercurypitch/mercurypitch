// ============================================================
// Storage in the pseudo-language: what is left in English
// ============================================================
//
// Every word Storage writes itself comes through the language layer
// (storage.messages.ts, the alert's Cancel in settings.messages.ts), so a
// page in the pseudo-language shows none of it in plain English: the
// categories, their buttons, the bar's name, the imported songs, Start
// fresh, each question asked before a clear and the line when songs stay.
// What it still shows is named where it is asserted: the sizes, written
// with their unit in code (a unit's formatting is the next phase's), and
// the takes' line and the questions' sentences about takes and
// voiceprints, which are the account's words and move with it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as UserService from '@/db/services/user-service'
import { setAppLocale } from '@/lib/i18n/locale'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { confirmSettingsAlert, resetSettingsAlert } from './settings-alert'
import { SettingsAlert } from './SettingsAlert'
import type * as StorageFactsModule from './storage-facts'
import type { StorageFacts } from './storage-facts'
import { loadStorageFacts } from './storage-facts'
import { StorageScreen } from './StorageScreen'

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  needsSignIn: () => false,
}))
vi.mock('@/db/services/user-service', async (importOriginal) => ({
  ...(await importOriginal<typeof UserService>()),
  getAuthToken: () => null,
}))
vi.mock('@/db/services/voice-take-service', () => ({
  wipeVoiceTakes: vi.fn(async () => false),
}))
vi.mock('@/db/services/voiceprint-service', () => ({
  clearLocalVoiceprints: vi.fn(),
}))
vi.mock('./start-fresh', () => ({ startFresh: vi.fn() }))
vi.mock('./account-state', () => ({ accountSignedIn: () => false }))
vi.mock('./storage-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof StorageFactsModule>()),
  loadStorageFacts: vi.fn(),
}))
vi.mock('@/features/karaoke-room/karaoke-imported-songs', () => ({
  removeAllImportedSongs: vi.fn(async () => Promise.resolve(2)),
}))

const PSEUDO = /^⟦.*⟧$/su

const FACTS: StorageFacts = {
  takes: { count: 23, bytes: 186_000_000 },
  voiceprints: { count: 3, bytes: 1_400_000 },
  models: { bytes: 12_812_345 },
  importedSongs: { count: 7, bytes: 71_200_000 },
  cachedRooms: { bytes: 0 },
  total: 271_412_345,
}

/** The sizes the screen writes with their unit, in code. */
const SIZES = ['271 MB', '186 MB', '1.4 MB', '12.8 MB', '71.2 MB', '0 MB']

/** The takes' line under their row: the account's words. */
const TAKES_LINE = '23 takes, only on this phone'

let view: RenderedShell | null = null

function row(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-settings-row="${id}"]`)
}

function press(id: string): void {
  row(id)?.querySelector<HTMLButtonElement>('button')?.click()
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

async function open(): Promise<HTMLElement> {
  vi.mocked(loadStorageFacts).mockResolvedValue(FACTS)
  view = renderShell(() => (
    <>
      <StorageScreen />
      <SettingsAlert />
    </>
  ))
  await settle()
  return view.container
}

function alertTitle(): string | null | undefined {
  return document.querySelector('#settings-alert-title')?.textContent
}

beforeEach(() => {
  setAppLocale('en-XA')
  resetSettingsAlert()
})

afterEach(() => {
  view?.unmount()
  view = null
  resetSettingsAlert()
  setAppLocale('en')
})

describe('Storage in the pseudo-language', () => {
  it("says every category, button and line in the layer's words", async () => {
    const container = await open()

    expect(document.querySelector('.mp-storage__caption')?.textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(container, { names: SIZES })).toEqual([TAKES_LINE])
  })

  it("asks before each clear in the layer's words", async () => {
    const container = await open()

    press('storage-takes')
    expect(alertTitle()).toMatch(PSEUDO)
    // The sentence under each question about takes and voiceprints is the
    // account's.
    expect(plainEnglish(container, { names: SIZES })).toEqual([
      TAKES_LINE,
      'They are only on this phone, so they cannot come back. Your history and voiceprints stay.',
    ])
    resetSettingsAlert()

    press('storage-voiceprints')
    expect(alertTitle()).toMatch(PSEUDO)
    expect(plainEnglish(container, { names: SIZES })).toEqual([
      TAKES_LINE,
      'They are only on this phone, so they cannot come back. Your history and takes stay.',
    ])
    resetSettingsAlert()

    row('start-fresh')?.click()
    expect(alertTitle()).toMatch(PSEUDO)
    expect(plainEnglish(container, { names: SIZES })).toEqual([TAKES_LINE])
  })

  it("asks before the imported songs go, and says which stayed, in the layer's words", async () => {
    const container = await open()

    press('storage-imported-songs')
    expect(alertTitle()).toMatch(PSEUDO)
    expect(plainEnglish(container, { names: SIZES })).toEqual([TAKES_LINE])

    confirmSettingsAlert()
    await settle()

    expect(
      document.querySelector('[data-testid="storage-error"]')?.textContent,
    ).toMatch(PSEUDO)
    expect(plainEnglish(container, { names: SIZES })).toEqual([TAKES_LINE])
  })

  it("says when the takes could not be cleared in the layer's words", async () => {
    const container = await open()

    press('storage-takes')
    confirmSettingsAlert()
    await settle()

    expect(
      document.querySelector('[data-testid="storage-error"]')?.textContent,
    ).toMatch(PSEUDO)
    expect(plainEnglish(container, { names: SIZES })).toEqual([TAKES_LINE])
  })
})
