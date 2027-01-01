// ============================================================
// A phone without the Piano and Guitar rooms
// ============================================================
//
// PIANO_GUITAR is one row of apps/mercurypitch/store-contents.mjs. In a build
// with it off (docs/plans/mobile-native/rooms-off-fallback.md) the two pages are not in the app, so nothing may offer
// their tabs, and an address that names one goes Home.

import { beforeAll, describe, expect, it, vi } from 'vitest'
import type * as TabGuard from '@/features/tabs/app-mode-guard'
import type * as Tabs from '@/features/tabs/constants'
import { TAB_EAR_LAB, TAB_GUITAR, TAB_HOME, TAB_KARAOKE, TAB_PIANO, TAB_PROGRESS, TAB_SETTINGS, TAB_SINGING, } from '@/features/tabs/constants'
import type * as VoiceTabs from '@/features/voice-control/navigation-commands'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  PIANO_GUITAR: false,
}))

const SCOPES: readonly Tabs.PracticeScope[] = [
  'all',
  'singing',
  'guitar',
  'piano',
]
const MODES: readonly Tabs.UiMode[] = ['advanced', 'simple']
const GONE = [TAB_PIANO, TAB_GUITAR] as const
const STILL = [
  TAB_HOME,
  TAB_SINGING,
  TAB_EAR_LAB,
  TAB_KARAOKE,
  TAB_PROGRESS,
  TAB_SETTINGS,
] as const

let tabs: typeof Tabs
let guard: typeof TabGuard
let voice: typeof VoiceTabs

// The suite's setup loads the tab rules before this file can say which build
// it is, so these are fresh copies.
beforeAll(async () => {
  vi.resetModules()
  tabs = await import('@/features/tabs/constants')
  guard = await import('@/features/tabs/app-mode-guard')
  voice = await import('@/features/voice-control/navigation-commands')
})

describe('a build without Piano and Guitar', () => {
  it('has neither tab, whatever the singer practices, and every other', () => {
    for (const tab of GONE) {
      expect(tabs.isTabAvailable(tab), tab).toBe(false)
      for (const scope of SCOPES) {
        for (const mode of MODES) {
          expect(
            tabs.isTabVisible(tab, scope, mode),
            `${tab}, ${scope}, ${mode}`,
          ).toBe(false)
        }
      }
    }
    for (const tab of STILL) expect(tabs.isTabAvailable(tab), tab).toBe(true)
  })

  it('lists neither in a bar or in the order a swipe follows', () => {
    for (const scope of SCOPES) {
      const listed = [
        ...tabs.mobileBarTabs(scope, 'advanced'),
        ...tabs.visibleTabOrder(scope, 'advanced'),
      ]
      expect(listed.length, scope).toBeGreaterThan(5)
      for (const tab of GONE) expect(listed, scope).not.toContain(tab)
    }
  })

  it('sends the address of either Home, and leaves the others where they are', () => {
    for (const scope of SCOPES) {
      for (const tab of GONE) {
        expect(
          guard.appModeBounce(tab, scope, 'advanced', true),
          `${tab}, ${scope}`,
        ).toBe(TAB_HOME)
      }
      for (const tab of STILL) {
        expect(
          guard.appModeBounce(tab, scope, 'advanced', true),
          `${tab}, ${scope}`,
        ).toBeNull()
      }
    }
  })

  it('answers neither name by voice', () => {
    const commands = voice.createNavigationVoiceCommands()
    const open = (tab: string): boolean | undefined =>
      commands.find((command) => command.id === `nav.${tab}`)?.available?.()

    for (const tab of GONE) expect(open(tab), tab).toBe(false)
    expect(open(TAB_SINGING)).toBe(true)
  })
})
