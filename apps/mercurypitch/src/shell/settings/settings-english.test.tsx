// ============================================================
// Settings, About, Appearance, This phone and Licenses in English, word for word
// ============================================================
//
// The words these screens build with values, rendered with sample values
// and held to their whole English: the device's own group and row on a
// phone, an iPad and an Android tablet, Appearance's choice that follows
// the device, About's version, the block Copy details writes, the line that
// says where the source is, and a song's credit. Written before the English
// moved into messages, and left as it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthMeService from '@/db/services/auth-me-service'
import type * as VoiceTakeService from '@/db/services/voice-take-service'
import { setSingMicGranted } from '@/features/sing-room/sing-room-settings'
import { setTheme, setThemeSource, stopThemeAutoWatch, } from '@/stores/theme-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { AboutScreen } from './AboutScreen'
import { resetAccountState } from './account-state'
import { appearanceLabel, AppearanceScreen } from './AppearanceScreen'
import { copyText } from './copy-text'
import type * as DeviceFactsModule from './device-facts'
import type * as LevelCheckModule from './level-check'
import { openNotice, readNotices, resetNoticesForTests, sourceLine, } from './licenses-list'
import { LicenseTextScreen } from './LicenseTextScreen'
import { SettingsScreen } from './SettingsScreen'
import { ThisPhoneScreen } from './ThisPhoneScreen'

const phone = vi.hoisted(() => ({
  facts: null as null | {
    model: string | null
    system: string | null
    version: string | null
  },
  rate: 48_000 as number | null,
  session: 'play-and-record' as string | undefined,
  heard: null as null | 'denied' | { label: string },
}))

vi.mock('@/db/services/auth-me-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthMeService>()),
  readMe: vi.fn(),
}))
vi.mock('@/db/services/voice-take-service', async (importOriginal) => ({
  ...(await importOriginal<typeof VoiceTakeService>()),
  getVoiceStorageSnapshot: vi.fn(),
}))
vi.mock('./device-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceFactsModule>()),
  deviceFacts: () => phone.facts,
  loadDeviceFacts: vi.fn(async () => phone.facts),
  audioRate: () => phone.rate,
  audioSession: () => phone.session,
  graphicsTier: () => 'high',
}))
vi.mock('./level-check', async (importOriginal) => ({
  ...(await importOriginal<typeof LevelCheckModule>()),
  knownInput: () => phone.heard,
}))
vi.mock('./copy-text', () => ({ copyText: vi.fn(async () => true) }))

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

const FACTS = {
  model: 'iPhone17,3',
  system: 'iOS 26.0',
  version: '0.6.0 (380)',
}

let view: RenderedShell | null = null

function q(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector)
}

/** A row's own label, without the line under it. */
function label(row: Element | null | undefined): string | null | undefined {
  return row?.querySelector('.mp-set-row__label')?.firstChild?.textContent
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

beforeEach(() => {
  phone.facts = FACTS
  phone.rate = 48_000
  phone.session = 'play-and-record'
  phone.heard = { label: 'iPhone Microphone' }
  vi.mocked(copyText).mockClear()
})

afterEach(() => {
  view?.unmount()
  view = null
  stopThemeAutoWatch()
  setTheme('dark')
  resetAccountState()
  resetNoticesForTests()
  vi.unstubAllGlobals()
})

describe("Settings' rows for the device in hand, word for word", () => {
  for (const [noun, actAs] of DEVICES) {
    it(`names this ${noun}'s group and row, and Appearance that follows it`, () => {
      const restore = actAs()
      try {
        setThemeSource('system')
        view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)
        const group = q('[data-settings-row="microphone"]')?.closest('section')

        expect(group?.getAttribute('aria-label')).toBe(`This ${noun}`)
        expect(group?.querySelector('h2')?.textContent).toBe(`This ${noun}`)
        expect(label(q('[data-settings-row="this-phone"]'))).toBe(
          `This ${noun}`,
        )
        expect(
          q('[data-settings-row="appearance"] .mp-set-row__value')?.textContent,
        ).toBe(`Match the ${noun}`)
      } finally {
        restore()
      }
    })
  }
})

describe("Appearance's choice that follows the device, word for word", () => {
  for (const [noun, actAs] of DEVICES) {
    it(`offers to match the ${noun}, and says how`, () => {
      const restore = actAs()
      try {
        setThemeSource('system')
        view = renderShell(() => <AppearanceScreen />)
        const system = q('[role="radio"][data-choice="system"]')

        expect(label(system)).toBe(`Match the ${noun}`)
        expect(system?.querySelector('.mp-set-row__sub')?.textContent).toBe(
          `Dark or light, as the ${noun} is set`,
        )
        expect(appearanceLabel('system', 'dark')).toBe(`Match the ${noun}`)
      } finally {
        restore()
      }
    })
  }
})

describe("About's version, word for word", () => {
  it('says the version with its build', async () => {
    view = renderShell(() => <AboutScreen />)
    await settle()

    expect(q('.mp-about__version')?.textContent).toBe('Version 0.6.0 (380)')
  })

  it('says when the version could not be read', async () => {
    phone.facts = { model: null, system: null, version: null }
    view = renderShell(() => <AboutScreen />)
    await settle()

    expect(q('.mp-about__version')?.textContent).toBe('Version not available')
  })
})

describe('the block Copy details writes, word for word', () => {
  async function copied(): Promise<string | undefined> {
    view = renderShell(() => <ThisPhoneScreen />)
    await settle()
    q('[data-testid="phone-copy"]')?.click()
    await settle()
    return vi.mocked(copyText).mock.calls[0]?.[0]
  }

  it('names the app, then each row with its value', async () => {
    expect(await copied()).toBe(
      [
        'Mercury Pitch',
        'Model: iPhone17,3',
        'System: iOS 26.0',
        'App: 0.6.0 (380)',
        'Graphics: High',
        'Audio: 48 kHz',
        'Audio session: Play and record',
        'Microphone: Allowed',
      ].join('\n'),
    )
    expect(
      q('[data-settings-row="phone-audio"] .mp-set-row__value')?.textContent,
    ).toBe('48\u00a0kHz')
  })

  it('says what it could not read, a rate with a fraction, and a refused microphone', async () => {
    phone.facts = { model: null, system: null, version: null }
    phone.rate = 44_100
    phone.session = undefined
    phone.heard = 'denied'

    expect(await copied()).toBe(
      [
        'Mercury Pitch',
        'Model: Not available',
        'System: Not available',
        'App: Not available',
        'Graphics: High',
        'Audio: 44.1 kHz',
        'Audio session: Not available',
        'Microphone: Off',
      ].join('\n'),
    )
  })

  it('says a microphone never asked for, and a rate before the first sound', async () => {
    phone.rate = null
    phone.heard = null
    setSingMicGranted(false)

    const block = (await copied())?.split('\n')

    expect(block?.slice(5)).toEqual([
      'Audio: Starts with the first sound',
      'Audio session: Play and record',
      'Microphone: Not asked yet',
    ])
  })
})

describe('where the source is, word for word', () => {
  it('names the address and the commit, or the address alone', () => {
    expect(sourceLine('example.org/source', '1a2b3c4d5e6f')).toBe(
      'Source code: example.org/source, commit 1a2b3c4',
    )
    expect(sourceLine('example.org/source', 'unknown')).toBe(
      'Source code: example.org/source',
    )
  })
})

describe("a song's credit, word for word", () => {
  it('says the song, its artist where there is one, and its license', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              version: 1,
              entries: [
                {
                  id: 'song:a',
                  group: 'songs',
                  name: 'An Example Song',
                  by: 'An Example Artist',
                  license: 'CC-BY-4.0',
                  licenseName: 'CC BY 4.0',
                },
                {
                  id: 'song:b',
                  group: 'songs',
                  name: 'A Song With No Artist',
                  license: 'CC0-1.0',
                },
                {
                  id: 'song:c',
                  group: 'songs',
                  name: 'Another Song',
                  by: 'Another Artist',
                  license: 'CC-BY-SA-4.0',
                },
              ],
              texts: {},
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          ),
      ),
    )
    readNotices()
    await settle()
    view = renderShell(() => <LicenseTextScreen />)
    const credit = (id: string): string | null | undefined => {
      openNotice({ id, top: 0 })
      return q('[data-testid="license-song-line"]')?.textContent
    }

    expect(credit('song:a')).toBe(
      'An Example Song by An Example Artist, CC BY 4.0.',
    )
    expect(credit('song:b')).toBe('A Song With No Artist, CC0-1.0.')
    expect(credit('song:c')).toBe(
      'Another Song by Another Artist, CC-BY-SA-4.0.',
    )
  })
})
