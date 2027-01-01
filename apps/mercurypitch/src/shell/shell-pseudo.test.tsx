// ============================================================
// The shell's chrome in the pseudo-language: nothing left in plain English
// ============================================================
//
// Every word the tab bar, the corner chip, a room's bar, a pushed screen's
// bar, the transport, the parked run's pill, the Keep alert and the room
// volume hint say comes through the language layer (shell.messages.ts,
// screen-titles.messages.ts, room-volume.messages.ts), so a page in the
// pseudo-language shows none of it in plain English. What it still shows,
// each named where it is asserted: a room's venue, which is a name kept in
// every language (src/features/rooms/room-names.ts), and Developer, the
// title of a screen only a test build has. The pill's name holds its state,
// a message of its own, so the sweep is the one that reads a message
// within a message (src/tests/helpers/pseudo-sweep.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Every screen the stack can hold is pushed here: Leagues and the Legend
// (NATIVE_LEAGUES), Community's two (NATIVE_COMMUNITY), the party on a TV
// (PARTY_HOST), Voice Constellation (NATIVE_PROGRESS) and Language (LANGUAGE_CHOICE).
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  NATIVE_LEAGUES: true,
  NATIVE_COMMUNITY: true,
  NATIVE_PROGRESS: true,
  PARTY_HOST: true,
}))
vi.mock('@/lib/i18n/locale', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  LANGUAGE_CHOICE: true,
}))

const platform = vi.hoisted(() => ({
  hapticTap: vi.fn(async () => undefined),
  hapticSuccess: vi.fn(async () => undefined),
  hapticWarning: vi.fn(async () => undefined),
}))
vi.mock('@irchiinnuss/mobile-runtime/platform', () => platform)

/** A screen that says which it is, and nothing else. */
const marker = vi.hoisted(() => (name: string) => () => {
  const node = document.createElement('div')
  node.setAttribute('data-marker', name)
  return node
})
vi.mock('./settings/SettingsScreen', () => ({
  SettingsScreen: marker('settings'),
}))
vi.mock('./settings/AccountScreen', () => ({
  AccountScreen: marker('account'),
}))
vi.mock('./settings/AccountNameScreen', () => ({
  AccountNameScreen: marker('account-name'),
}))
vi.mock('./settings/DevicesScreen', () => ({
  DevicesScreen: marker('devices'),
}))
vi.mock('./settings/BlockedSingersScreen', () => ({
  BlockedSingersScreen: marker('blocked-singers'),
}))
vi.mock('./settings/DeleteAccountScreen', () => ({
  DeleteAccountScreen: marker('delete-account'),
}))
vi.mock('./settings/MicrophoneScreen', () => ({
  MicrophoneScreen: marker('microphone'),
}))
vi.mock('./settings/RoomNoiseScreen', () => ({
  RoomNoiseScreen: marker('room-noise'),
}))
vi.mock('./settings/StorageScreen', () => ({
  StorageScreen: marker('storage'),
}))
vi.mock('./settings/ThisPhoneScreen', () => ({
  ThisPhoneScreen: marker('this-phone'),
}))
vi.mock('./settings/AppearanceScreen', () => ({
  AppearanceScreen: marker('appearance'),
}))
vi.mock('./settings/LanguageScreen', () => ({
  LanguageScreen: marker('language'),
}))
vi.mock('./settings/AboutScreen', () => ({
  AboutScreen: marker('about'),
}))
vi.mock('./settings/LicensesScreen', () => ({
  LicensesScreen: marker('licenses'),
}))
vi.mock('./settings/LicenseTextScreen', () => ({
  LicenseTextScreen: marker('license-text'),
}))
vi.mock('./settings/KaraokeSettingsScreen', () => ({
  KaraokeSettingsScreen: marker('karaoke'),
}))
vi.mock('./KaraokeStudioScreen', () => ({
  KaraokeStudioScreen: marker('karaoke-studio'),
}))

import { createSignal } from 'solid-js'
import { TAB_SINGING } from '@/features/tabs/constants'
import { setAppLocale } from '@/lib/i18n/locale'
import type { NativeAudioOutput, NativeAudioOutputReading, } from '@/stores/native-shell-store'
import { setActiveTab } from '@/stores/ui-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { CornerTabs } from './CornerTabs'
import { KeepAlert } from './KeepAlert'
import { PARTY_WAY } from './party/party-way.messages'
import { Rail } from './Rail'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'
import { RoomHeader } from './RoomHeader'
import { RoomVolumeHint } from './RoomVolumeHint'
import type { PushedScreen } from './run-shell-store'
import { pushScreen, pushSettingsScreen, resetRunShell, } from './run-shell-store'
import { SessionPill } from './SessionPill'
import { railItems } from './shell-navigation'
import { ShellScreens } from './ShellScreens'
import { Transport } from './Transport'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** A room's venue: a name, kept in English in every language. */
const VENUE = 'Afterglow Studio'

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

/** The three devices a sentence can name. */
const DEVICES: readonly [string, () => () => void][] = [
  ['phone', () => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
]

let view: RenderedShell | null = null

function mount(code: Parameters<typeof renderShell>[0]): HTMLElement {
  view?.unmount()
  view = renderShell(code)
  return view.container
}

beforeEach(() => {
  setActiveTab(TAB_SINGING)
  resetRunShell()
  setAppLocale('en-XA')
})

afterEach(() => {
  view?.unmount()
  view = null
  resetRunShell()
  vi.clearAllMocks()
})

describe('the tab bar in the pseudo-language', () => {
  it.each(['all', 'piano', 'guitar'] as const)(
    "says every tab in the layer's words, with the %s room second",
    (scope) => {
      const container = mount(() => (
        <Rail
          items={() => railItems(scope)}
          selected={() => 'rooms'}
          stage={() => (scope === 'all' ? 'sing' : scope)}
          onPick={() => {}}
        />
      ))

      // Four tabs show their label; More shows a symbol, and has a name.
      const labels = [...container.querySelectorAll('[data-rail-item]')].map(
        (item) =>
          item.querySelector('.mp-rail__label')?.textContent ??
          item.getAttribute('aria-label') ??
          '',
      )
      expect(labels).toHaveLength(5)
      for (const label of labels) expect(label).toMatch(PSEUDO)
      expect(plainEnglish(container)).toEqual([])
    },
  )

  it("says the corner chip's name and the column's tabs in the layer's words", () => {
    const [open, setOpen] = createSignal(false)
    const container = mount(() => (
      <CornerTabs
        visible={() => true}
        open={open}
        locked={() => false}
        dot={() => false}
        current={() => 'stage'}
        stage={() => 'sing'}
        items={() => railItems('all')}
        onToggle={() => setOpen((on) => !on)}
        onPick={() => {}}
      />
    ))
    const chip = container.querySelector<HTMLButtonElement>(
      '[data-testid="shell-chip"]',
    )
    chip?.click()

    // Open, so the column's tabs are on the page to be read.
    expect(chip?.getAttribute('aria-expanded')).toBe('true')
    expect(chip?.getAttribute('aria-label')).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual([])
  })
})

describe("a room's bar in the pseudo-language", () => {
  it("says Back, the chip's name and the gear's in the layer's words, and the venue as it is", () => {
    const container = mount(() => (
      <RoomHeader
        title={() => VENUE}
        onBack={() => {}}
        onChip={() => {}}
        onGear={() => {}}
      />
    ))

    expect(
      container
        .querySelector('[data-testid="shell-room-chip"]')
        ?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(
      container
        .querySelector('[data-testid="shell-room-gear"]')
        ?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    // The chip shows the venue itself, a name.
    expect(plainEnglish(container)).toEqual([VENUE])
    expect(plainEnglish(container, { names: [VENUE] })).toEqual([])
  })
})

describe('the transport in the pseudo-language', () => {
  it.each([
    ['playing', true, false, false],
    ['paused', false, false, false],
    ['counting in', true, true, false],
    ['locked', true, false, true],
  ] as const)(
    "names each button in the layer's words while %s",
    (_state, playing, countingIn, locked) => {
      const container = mount(() => (
        <Transport
          elapsedMs={() => 83_000}
          playing={() => playing}
          locked={() => locked}
          countingIn={() => countingIn}
          countInBeat={() => 3}
          onStop={() => {}}
          onToggle={() => {}}
          onToggleLock={() => {}}
        />
      ))

      const names = [...container.querySelectorAll('button[aria-label]')].map(
        (button) => button.getAttribute('aria-label') ?? '',
      )
      expect(names).toHaveLength(3)
      for (const name of names) expect(name).toMatch(PSEUDO)
      // The elapsed time is digits: "1:23".
      expect(plainEnglish(container)).toEqual([])
    },
  )
})

describe("the parked run's pill in the pseudo-language", () => {
  it("says its state and what a tap does in the layer's words, and the venue as it is", () => {
    const container = mount(() => (
      <SessionPill label={() => VENUE} onReturn={() => {}} />
    ))
    const pill = container.querySelector('[data-testid="shell-session-pill"]')
    const state =
      container
        .querySelector('[data-testid="shell-session-pill-state"]')
        ?.textContent?.trim() ?? ''
    const name = pill?.getAttribute('aria-label') ?? ''

    // The pill shows the venue, then its state in the layer's words. Its
    // name nests the state's message in its own, so that the name holds the
    // pill's words in every language (WCAG 2.5.3).
    expect(state).toMatch(PSEUDO)
    expect(name).toMatch(PSEUDO)
    expect(name).toContain(`${VENUE} ${state}`)
    expect(plainEnglish(container)).toEqual([VENUE])
    expect(plainEnglish(container, { names: [VENUE] })).toEqual([])
  })
})

describe('the Keep alert in the pseudo-language', () => {
  for (const [noun, actAs] of DEVICES) {
    it(`asks its question in the layer's words on a ${noun}`, () => {
      const restore = actAs()
      try {
        const container = mount(() => (
          <KeepAlert open={() => true} onDiscard={() => {}} onKeep={() => {}} />
        ))

        expect(
          container.querySelector('#shell-keep-text')?.textContent,
        ).toMatch(PSEUDO)
        expect(plainEnglish(container)).toEqual([])
      } finally {
        restore()
      }
    })
  }
})

describe('the room volume hint in the pseudo-language', () => {
  /** A phone whose volume stands at `volume`, and says nothing more. */
  const output = (volume: number): NativeAudioOutput => ({
    read: async (): Promise<NativeAudioOutputReading> => ({
      volume,
      volumeKnown: 'live',
      step: null,
      steps: null,
      route: 'speaker',
      outputs: [{ type: 'Speaker', name: 'Speaker' }],
      detail: {},
      reason: null,
    }),
    watch: () => () => undefined,
  })

  it.each([
    ['silent', 0],
    ['low', 0.125],
  ] as const)(
    "asks for the volume in the layer's words when %s",
    async (_at, volume) => {
      const container = mount(() => <RoomVolumeHint output={output(volume)} />)
      for (let i = 0; i < 10; i++) await Promise.resolve()

      expect(
        container.querySelector('[data-testid="room-volume-hint"]')
          ?.textContent,
      ).toMatch(PSEUDO)
      expect(plainEnglish(container)).toEqual([])
    },
  )
})

describe("the pushed screens' titles in the pseudo-language", () => {
  /** Every screen the stack can hold, but the device's own (below). */
  const SCREENS: readonly PushedScreen[] = [
    'settings',
    'account',
    'account-name',
    'devices',
    'blocked-singers',
    'delete-account',
    'microphone',
    'room-noise',
    'storage',
    'appearance',
    'language',
    'about',
    'licenses',
    'license-text',
    'karaoke',
    'karaoke-studio',
    'long-note',
    'echo',
    'lip-roll',
    'ng-slides',
    'warm-up',
    'home-note',
    'first-note',
    'leap',
    'harmony',
    'developer',
    'leagues',
    'legend',
    'community',
    'community-result',
    'party',
    'voice-constellation',
  ]

  /** The plain English on the screen at the top of the stack. */
  function plainEnglishOnTop(): string[] {
    const screens = [
      ...(view?.container.querySelectorAll<HTMLElement>(
        '[data-testid="shell-pushed"]',
      ) ?? []),
    ]
    expect(screens).toHaveLength(1)
    return plainEnglish(screens[0] as HTMLElement)
  }

  it("titles every screen in the layer's words, but Developer, a test build's", () => {
    const party = { Screen: () => null, title: () => PARTY_WAY.label }
    const container = mount(() => <ShellScreens party={party} />)
    const found: Record<string, string[]> = {}
    for (const screen of SCREENS) {
      pushScreen(screen)
      found[screen] = plainEnglishOnTop()
    }

    expect(
      container.querySelector('[data-testid="shell-pushed"]'),
    ).not.toBeNull()
    expect(found).toEqual({
      ...Object.fromEntries(SCREENS.map((screen) => [screen, []])),
      // The group's name and the bar's title: a test build's own screen,
      // left in English with the rest of its words.
      developer: ['Developer', 'Developer'],
    })
  })

  for (const [noun, actAs] of DEVICES) {
    it(`titles the device's own screen in the layer's words on a ${noun}`, () => {
      const restore = actAs()
      try {
        mount(() => <ShellScreens />)
        pushSettingsScreen('this-phone')

        expect(plainEnglishOnTop()).toEqual([])
      } finally {
        restore()
      }
    })
  }
})
