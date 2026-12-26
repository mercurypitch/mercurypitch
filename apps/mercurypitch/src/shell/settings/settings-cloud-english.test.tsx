// ============================================================
// Settings' words in a build with Import, in English, word for word
// ============================================================
//
// The words a build that imports songs adds to Settings, built with values
// and held to their whole English: the Karaoke row's line on a phone, an
// iPad and an Android tablet, and how many songs it holds and their size,
// as the Karaoke screen's songs group says it. Written before the English
// moved into messages, and left as it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthMeService from '@/db/services/auth-me-service'
import type * as VoiceTakeService from '@/db/services/voice-take-service'
import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import type * as NativeBuild from '@/lib/native-build'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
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

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

/** The three devices, each with what it is called in a sentence. */
const DEVICES: readonly [string, () => () => void][] = [
  ['phone', () => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
]

let view: RenderedShell | null = null

beforeEach(() => {
  resetKaraokeSongsForTests()
})

afterEach(() => {
  view?.unmount()
  view = null
})

describe("the Karaoke row's line, word for word", () => {
  for (const [noun, actAs] of DEVICES) {
    it(`says the songs on this ${noun} and the lyrics`, () => {
      const restore = actAs()
      try {
        view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

        expect(
          view.container.querySelector(
            '[data-settings-row="rooms-karaoke"] .mp-set-row__sub',
          )?.textContent,
        ).toBe(`Songs on this ${noun}, lyrics`)
      } finally {
        restore()
      }
    })
  }
})

describe('the imported songs, counted, word for word', () => {
  it('says none, one or many, with their size where it was recorded', () => {
    expect(importedSongsValue({ count: 0, bytes: 0 })).toBe('None')
    expect(importedSongsValue({ count: 1, bytes: null })).toBe('1 song')
    expect(importedSongsValue({ count: 7, bytes: null })).toBe('7 songs')
    expect(importedSongsValue({ count: 1, bytes: 4_100_000 })).toBe(
      '1 song · 4.1\u00a0MB',
    )
    expect(importedSongsValue({ count: 7, bytes: 71_200_000 })).toBe(
      '7 songs · 71.2\u00a0MB',
    )
  })
})
