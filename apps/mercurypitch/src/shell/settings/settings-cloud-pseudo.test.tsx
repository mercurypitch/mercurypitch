// ============================================================
// Settings' words with Cloud in the pseudo-language
// ============================================================
//
// What a build with Import adds to Settings' own words comes through the
// language layer (settings.cloud.messages.ts): the Karaoke row's line and
// how many songs the device holds, as the Karaoke screen's songs group
// says it. Mercury Pitch Cloud's group is Cloud's own surface, with a walk
// of its own (cloud-group-pseudo.test.tsx), so it is drawn here as a marker;
// with it out of the way, the list shows in plain English only the account's
// row and offer (the account's words, which move with it, named at the top)
// and a theme's name (the theme store's).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthMeService from '@/db/services/auth-me-service'
import type * as VoiceTakeService from '@/db/services/voice-take-service'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import type * as DeviceFactsModule from './device-facts'
import { importedSongsValue } from './imported-songs-copy'
import { SettingsScreen } from './SettingsScreen'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
  KARAOKE_IMPORT: true,
}))
vi.mock('@/db/services/auth-me-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthMeService>()),
  readMe: vi.fn(),
}))
vi.mock('./device-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceFactsModule>()),
  deviceFacts: () => null,
  loadDeviceFacts: vi.fn(async () => Promise.resolve(null)),
}))
vi.mock('@/db/services/voice-take-service', async (importOriginal) => ({
  ...(await importOriginal<typeof VoiceTakeService>()),
  getVoiceStorageSnapshot: vi.fn(),
}))
vi.mock('./CloudGroup', () => ({
  CloudGroup: () => {
    const node = document.createElement('div')
    node.setAttribute('data-marker', 'cloud-group')
    return node
  },
}))

const PSEUDO = /^⟦.*⟧$/su

/**
 * The account's words on Settings, its row and the offer under it, which
 * move with the account's own screens: named, so this walk holds on either
 * side of that move.
 */
const ACCOUNT_WORDS = [
  'Account',
  'Practicing on this phone',
  'Sign in',
  'Save your progress',
]

let view: RenderedShell | null = null

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  view?.unmount()
  view = null
  setAppLocale('en')
})

describe('Settings with Cloud in the pseudo-language', () => {
  it("says the Karaoke row's line in the layer's words", () => {
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    expect(
      document.querySelector(
        '[data-settings-row="rooms-karaoke"] .mp-set-row__sub',
      )?.textContent,
    ).toMatch(PSEUDO)
    expect(plainEnglish(view.container, { names: ACCOUNT_WORDS })).toEqual([
      // Appearance's value, a theme by the theme store's name.
      'Dark',
    ])
  })

  it("says how many songs the device holds in the layer's words", () => {
    expect(importedSongsValue({ count: 0, bytes: 0 })).toMatch(PSEUDO)
    expect(importedSongsValue({ count: 1, bytes: null })).toMatch(PSEUDO)
    expect(importedSongsValue({ count: 7, bytes: 71_200_000 })).toMatch(PSEUDO)
  })
})
