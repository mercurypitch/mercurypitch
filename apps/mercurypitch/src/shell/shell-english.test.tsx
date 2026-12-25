// ============================================================
// The shell's chrome in English, word for word
// ============================================================
//
// The words the shell builds with values, rendered with sample values and
// held to their whole English: the Keep alert's sentence and This phone's
// title on a phone, an iPad and an Android tablet, the parked run's pill,
// the room chip's name, and the count-in's beat. Written before the English
// moved into messages, and left as it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_SINGING } from '@/features/tabs/constants'
import { setActiveTab } from '@/stores/ui-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { KeepAlert } from './KeepAlert'
import { renderShell } from './render-for-test'
import { RoomHeader } from './RoomHeader'
import { pushScreen, pushSettingsScreen, resetRunShell, } from './run-shell-store'
import { SessionPill } from './SessionPill'
import { ShellScreens } from './ShellScreens'
import { Transport } from './Transport'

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
vi.mock('./settings/ThisPhoneScreen', () => ({
  ThisPhoneScreen: marker('this-phone'),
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

let unmount: (() => void) | null = null

beforeEach(() => {
  setActiveTab(TAB_SINGING)
  resetRunShell()
})

afterEach(() => {
  unmount?.()
  unmount = null
  resetRunShell()
  vi.clearAllMocks()
})

describe('the Keep alert, word for word', () => {
  for (const [noun, actAs] of DEVICES) {
    it(`says Keep stores the take on this ${noun}`, () => {
      const restore = actAs()
      try {
        const rendered = renderShell(() => (
          <KeepAlert open={() => true} onDiscard={() => {}} onKeep={() => {}} />
        ))
        unmount = rendered.unmount
        const alert = rendered.container

        expect(alert.querySelector('#shell-keep-title')?.textContent).toBe(
          'Keep this take?',
        )
        expect(alert.querySelector('#shell-keep-text')?.textContent).toBe(
          `Keep stores it on this ${noun}.`,
        )
        expect(
          [...alert.querySelectorAll('button')].map((b) => b.textContent),
        ).toEqual(['Discard', 'Keep'])
      } finally {
        restore()
      }
    })
  }
})

describe("This phone's title, word for word", () => {
  for (const [noun, actAs] of DEVICES) {
    it(`reads "This ${noun}" on a ${noun}`, () => {
      const restore = actAs()
      try {
        const rendered = renderShell(() => <ShellScreens />)
        unmount = rendered.unmount
        pushSettingsScreen()
        pushScreen('this-phone')

        const screens = [
          ...rendered.container.querySelectorAll(
            '[data-testid="shell-pushed"]',
          ),
        ]
        expect(screens.map((s) => s.getAttribute('aria-label'))).toEqual([
          `This ${noun}`,
        ])
      } finally {
        restore()
      }
    })
  }
})

describe("the parked run's pill, word for word", () => {
  it('says the room, its state, and what a tap does', () => {
    for (const room of ['Afterglow Studio', 'Velvet Rehearsal']) {
      const rendered = renderShell(() => (
        <SessionPill label={() => room} onReturn={() => {}} />
      ))
      const pill = rendered.container.querySelector(
        '[data-testid="shell-session-pill"]',
      )

      expect(pill?.getAttribute('aria-label')).toBe(
        `${room} · paused. Parked and silent. Return to it`,
      )
      expect(pill?.textContent).toBe(`${room} · paused`)
      rendered.unmount()
    }
  })
})

describe("the room chip's name, word for word", () => {
  it('says the room and what a tap does', () => {
    const rendered = renderShell(() => (
      <RoomHeader
        title={() => 'Afterglow Studio'}
        onBack={() => {}}
        onChip={() => {}}
      />
    ))
    unmount = rendered.unmount

    expect(
      rendered.container
        .querySelector('[data-testid="shell-room-chip"]')
        ?.getAttribute('aria-label'),
    ).toBe('Afterglow Studio. Tap to choose the room')
  })
})

describe("the count-in's beat, word for word", () => {
  it('names the beat on the primary', () => {
    for (const beat of [1, 4]) {
      const rendered = renderShell(() => (
        <Transport
          elapsedMs={() => 0}
          playing={() => true}
          locked={() => false}
          countingIn={() => true}
          countInBeat={() => beat}
          onStop={() => {}}
          onToggle={() => {}}
          onToggleLock={() => {}}
        />
      ))
      const labels = [
        ...rendered.container.querySelectorAll('button[aria-label]'),
      ].map((button) => button.getAttribute('aria-label'))

      expect(labels).toEqual([
        'Stop',
        `Counting in, beat ${beat}`,
        'Lock controls',
      ])
      rendered.unmount()
    }
  })
})
