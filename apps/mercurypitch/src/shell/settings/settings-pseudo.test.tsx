// ============================================================
// Settings and its screens in the pseudo-language: what is left in English
// ============================================================
//
// Every word Settings, This phone, Appearance, About, Karaoke and Licenses
// and credits write themselves comes through the language layer
// (settings.messages.ts and each screen's own module), so a page in the
// pseudo-language shows none of it in plain English. What each still
// shows is named: the account's row and the offer to save progress (the
// account's words, which move with the account, named at the top), what
// the device and the app say about themselves (an input's name, a model, a
// system, a version, a rate with its unit), and on Licenses the entries' own
// names and facts and the app's license notice, which stay in English as
// legal text does. The appearances have a walk of their own
// (setting-names-pseudo.test.tsx).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthMeService from '@/db/services/auth-me-service'
import type * as VoiceTakeService from '@/db/services/voice-take-service'
import { setAppLocale } from '@/lib/i18n/locale'
import { setTheme, setThemeSource, stopThemeAutoWatch, } from '@/stores/theme-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { AboutScreen } from './AboutScreen'
import { resetAccountState } from './account-state'
import { AppearanceScreen } from './AppearanceScreen'
import type * as DeviceFactsModule from './device-facts'
import { KaraokeSettingsScreen } from './KaraokeSettingsScreen'
import type * as LevelCheckModule from './level-check'
import { AGPL_NOTICE, openNotice, readNotices, resetNoticesForTests, } from './licenses-list'
import { LicensesScreen } from './LicensesScreen'
import { LicenseTextScreen } from './LicenseTextScreen'
import { SettingsScreen } from './SettingsScreen'
import { ThisPhoneScreen } from './ThisPhoneScreen'

const phone = vi.hoisted(() => ({
  facts: {
    model: 'iPhone17,3',
    system: 'iOS 26.0',
    version: '0.6.0 (380)',
  } as null | {
    model: string | null
    system: string | null
    version: string | null
  },
  rate: 44_100 as number | null,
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
  audioSession: () => 'play-and-record',
  graphicsTier: () => 'high',
}))
vi.mock('./level-check', async (importOriginal) => ({
  ...(await importOriginal<typeof LevelCheckModule>()),
  knownInput: () => ({ label: 'iPhone Microphone' }),
}))
vi.mock('./copy-text', () => ({ copyText: vi.fn(async () => true) }))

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

/** The notices a build writes, cut to one entry of each kind the screens draw. */
const NOTICES = {
  version: 1,
  app: {
    name: 'Mercury Pitch',
    holder: 'An Example Holder',
    years: '2026',
    license: 'AGPL-3.0-or-later',
    source: 'example.org/source',
    text: 'The license itself.',
  },
  entries: [
    {
      id: 'npm:solid-js@1.9.0',
      group: 'libraries',
      name: 'solid-js',
      by: 'Ryan Carniato',
      version: '1.9.0',
      license: 'MIT',
      texts: ['mit'],
    },
    {
      id: 'song:a',
      group: 'songs',
      name: 'An Example Song',
      by: 'An Example Artist',
      license: 'CC-BY-4.0',
      licenseName: 'CC BY 4.0',
      url: 'https://example.org/song',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
  ],
  texts: { mit: 'Permission is hereby granted, free of charge.' },
}

let view: RenderedShell | null = null

function mount(code: Parameters<typeof renderShell>[0]): HTMLElement {
  view?.unmount()
  view = renderShell(code)
  return view.container
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

function q(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector)
}

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  view?.unmount()
  view = null
  setAppLocale('en')
  stopThemeAutoWatch()
  setTheme('dark')
  resetAccountState()
  resetNoticesForTests()
  vi.unstubAllGlobals()
})

describe('Settings in the pseudo-language', () => {
  it("says its groups, rows and lines in the layer's words", () => {
    setThemeSource('system')
    const container = mount(() => <SettingsScreen onPush={vi.fn()} />)

    expect(
      q('[data-settings-row="this-phone"] .mp-set-row__label')?.firstChild
        ?.textContent,
    ).toMatch(PSEUDO)
    expect(q('.mp-set__privacy')?.textContent?.trim()).toMatch(PSEUDO)
    expect(plainEnglish(container, { names: ACCOUNT_WORDS })).toEqual([
      // What the device and the app say: the input's name, the model and the
      // version.
      'iPhone Microphone',
      'iPhone17,3',
      '0.6.0 (380)',
    ])
  })
})

describe('This phone in the pseudo-language', () => {
  it("says its rows and its button in the layer's words", async () => {
    const container = mount(() => <ThisPhoneScreen />)
    await settle()

    expect(q('[data-testid="phone-copy"]')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual([
      // What the device and the app say about themselves, as they say it.
      'iPhone17,3',
      'iOS 26.0',
      '0.6.0 (380)',
      // The audio's rate, in the pseudo-language's marks with its unit.
      '44٫1\u00a0kHz',
    ])
  })
})

describe('Appearance in the pseudo-language', () => {
  it("says the choice that follows the device in the layer's words", () => {
    setThemeSource('system')
    const container = mount(() => <AppearanceScreen />)

    expect(
      q('[data-choice="system"] .mp-set-row__label')?.firstChild?.textContent,
    ).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual([])
  })
})

describe('About in the pseudo-language', () => {
  it("says the name, the version and every row in the layer's words", async () => {
    const container = mount(() => <AboutScreen />)
    await settle()

    expect(q('.mp-about__version')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(container, { names: ['0.6.0 (380)'] })).toEqual([
      // A test build's own line, in English as the Developer row is.
      'Test build, no server',
    ])
  })
})

describe('Karaoke settings in the pseudo-language', () => {
  it("says its groups and switches in the layer's words", () => {
    const container = mount(() => <KaraokeSettingsScreen platform="ios" />)

    // The lyrics' three sizes too, which the Karaoke room says as well
    // (src/features/stem-mixer/lyrics-size.messages.ts).
    expect(plainEnglish(container)).toEqual([])
  })
})

describe('Licenses and credits in the pseudo-language', () => {
  function serveNotices(): void {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify(NOTICES), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    )
  }

  it("says the groups' titles and the source line in the layer's words", async () => {
    serveNotices()
    const container = mount(() => <LicensesScreen platform="ios" />)
    await settle()

    expect(q('[data-testid="licenses-app-source"]')?.textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(container)).toEqual([
      // The app's notice as the build writes it: its name (the section's
      // and its heading), the copyright line, the license's own paragraphs,
      // its name and its id. Legal text stays in English.
      'Mercury Pitch',
      'Mercury Pitch',
      'Copyright © 2026 An Example Holder',
      ...AGPL_NOTICE,
      'GNU Affero General Public License',
      'AGPL-3.0-or-later',
      // Each entry's own name and facts: who made it, its version and its
      // license.
      'solid-js',
      'Ryan Carniato',
      '1.9.0',
      'MIT',
      'An Example Song',
      'An Example Artist',
      'CC BY 4.0',
    ])
  })

  it("says a song's credit and its pages in the layer's words", async () => {
    serveNotices()
    readNotices()
    await settle()
    openNotice({ id: 'song:a', top: 0 })
    const container = mount(() => <LicenseTextScreen />)

    expect(q('[data-testid="license-song-line"]')?.textContent).toMatch(PSEUDO)
    // The hosts each page row leads to, under its name; the license is named
    // by its version.
    expect(plainEnglish(container, { names: ['CC BY 4.0'] })).toEqual([
      'example.org',
      'creativecommons.org',
    ])
  })

  it("says why the list is missing in the layer's words", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 500 })),
    )
    const container = mount(() => <LicensesScreen platform="ios" />)
    await settle()

    expect(q('[data-testid="licenses-failed"]')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual([])
  })
})
