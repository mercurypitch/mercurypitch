// ============================================================
// Settings > Privacy: the switch for the anonymous counts
// ============================================================
//
// One tap from Settings, the way a singer withdraws from the counts the app
// sends (usage-counts-sends.test.ts says what off stops). The row is the
// kit's: a label, the line under it and the shared switch.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthMeService from '@/db/services/auth-me-service'
import type * as VoiceTakeService from '@/db/services/voice-take-service'
import { flushStoragePort, hydrateStoragePort, installStoragePort, resetStoragePort, } from '@/lib/storage-port'
import { resetUsageCountsForTests, USAGE_COUNTS_KEY, usageCountsOn, } from '@/lib/usage-counts'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import type * as DeviceFactsModule from './device-facts'
import { SettingsScreen } from './SettingsScreen'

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

let view: RenderedShell | null = null

const row = (): HTMLElement | null =>
  view?.container.querySelector<HTMLElement>(
    '[data-settings-row="usage-counts"]',
  ) ?? null

const toggle = (): HTMLButtonElement | null =>
  view?.container.querySelector<HTMLButtonElement>(
    '[data-testid="usage-counts-switch"]',
  ) ?? null

beforeEach(() => {
  localStorage.clear()
  resetUsageCountsForTests()
})

afterEach(() => {
  view?.unmount()
  view = null
  resetStoragePort()
})

describe('Settings > Privacy', () => {
  it('has a Privacy group with the counts row, its label and the line under it', () => {
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)
    const groups = [...view.container.querySelectorAll('section')].map(
      (group) => group.getAttribute('aria-label'),
    )

    expect(groups).toContain('Privacy')
    expect(row()?.closest('section')?.getAttribute('aria-label')).toBe(
      'Privacy',
    )
    expect(
      row()?.querySelector('.mp-set-row__label')?.firstChild?.textContent,
    ).toBe('Share anonymous counts')
    expect(row()?.querySelector('.mp-set-row__sub')?.textContent).toBe(
      'Counts app opens, sign-ups, sessions and the steps you reach, under a random ID. Never your name or your voice.',
    )
  })

  it('sits just above About, in the column that ends the list', () => {
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)
    const groups = [...view.container.querySelectorAll('section')].map(
      (group) => group.getAttribute('aria-label'),
    )

    expect(groups.indexOf('Privacy')).toBe(groups.indexOf('About') - 1)
  })

  it('shows the switch on, named by its row, for a phone that never chose', () => {
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    expect(toggle()?.getAttribute('role')).toBe('switch')
    expect(toggle()?.getAttribute('aria-checked')).toBe('true')
    expect(toggle()?.getAttribute('aria-label')).toBe('Share anonymous counts')
    expect(toggle()?.classList.contains('mp-switch')).toBe(true)
  })

  it('turns the counts off with a tap, and on again with another', () => {
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    toggle()?.click()
    const afterOff = {
      shown: toggle()?.getAttribute('aria-checked'),
      on: usageCountsOn(),
      kept: localStorage.getItem(USAGE_COUNTS_KEY),
    }
    toggle()?.click()

    expect(afterOff).toEqual({ shown: 'false', on: false, kept: 'off' })
    expect(toggle()?.getAttribute('aria-checked')).toBe('true')
    expect(usageCountsOn()).toBe(true)
  })

  it('shows the switch off after a relaunch, once turned off', () => {
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)
    toggle()?.click()
    view.unmount()
    view = null

    // A relaunch: the session's answer is gone, the phone's is not.
    resetUsageCountsForTests()
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    expect(toggle()?.getAttribute('aria-checked')).toBe('false')
    expect(usageCountsOn()).toBe(false)
  })

  it('keeps the answer in the store the phone does not clear', async () => {
    const lasting = new Map<string, string>()
    installStoragePort({
      get: (key) => Promise.resolve(lasting.get(key) ?? null),
      set: (key, value) => {
        lasting.set(key, value)
        return Promise.resolve()
      },
      remove: (key) => {
        lasting.delete(key)
        return Promise.resolve()
      },
    })
    await hydrateStoragePort()
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    toggle()?.click()
    await flushStoragePort()

    expect(lasting.get(USAGE_COUNTS_KEY)).toBe('off')
  })

  it('is not itself a button: the switch is the one control on the row', () => {
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    expect(row()?.tagName).toBe('DIV')
    expect(row()?.querySelectorAll('button')).toHaveLength(1)
  })
})
