// ============================================================
// Settings names the find-by-singing feature Mercury Sing
// ============================================================
//
// The Karaoke tab's section about fingerprinting new songs, and the About
// section's list of what the app does, name the feature Mercury Sing on the
// web and in the native build, and never Shazam.
//
// `IS_NATIVE_BUILD` is a build constant, so each case resets the module
// registry and imports the panel afresh, as SettingsNativeVoice.test.tsx
// does.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

async function renderSettings(isNative: boolean): Promise<void> {
  vi.resetModules()
  vi.doMock('@/lib/native-build', async (importOriginal) => ({
    ...((await importOriginal()) as Record<string, unknown>),
    IS_NATIVE_BUILD: isNative,
    CAN_TAKE_PAYMENT: !isNative,
  }))
  // Nothing reaches the network from a test process.
  vi.doMock('@/db/services/billing-service', async (importOriginal) => {
    const actual = (await importOriginal()) as Record<string, unknown>
    return {
      ...actual,
      fetchPricing: vi.fn().mockResolvedValue(null),
      fetchBillingMe: vi.fn().mockResolvedValue(null),
      startCheckout: vi.fn(),
    }
  })
  vi.doMock('@/db/services/auth-service', async (importOriginal) => {
    const actual = (await importOriginal()) as Record<string, unknown>
    return {
      ...actual,
      accountHeld: () => false,
      fetchMe: vi.fn().mockResolvedValue(null),
      restoreAuth: vi.fn().mockResolvedValue(false),
    }
  })

  const { SettingsPanel } = await import('@/components/SettingsPanel')
  render(() => <SettingsPanel />)
}

/** The panel's words, and every tooltip and accessible name in it. */
function everythingShown(): string {
  const labels = [...document.querySelectorAll('[title], [aria-label]')].map(
    (el) =>
      `${el.getAttribute('title') ?? ''} ${el.getAttribute('aria-label') ?? ''}`,
  )
  return `${document.body.textContent ?? ''} ${labels.join(' ')}`
}

const IMPORT_BUDGET_MS = 30_000

afterEach(() => {
  cleanup()
  vi.doUnmock('@/lib/native-build')
  vi.doUnmock('@/db/services/billing-service')
  vi.doUnmock('@/db/services/auth-service')
  vi.resetModules()
})

describe('Settings names Mercury Sing', () => {
  for (const isNative of [false, true]) {
    const build = isNative ? 'native' : 'web'

    it(
      `in the Karaoke tab's section, in the ${build} build`,
      async () => {
        await renderSettings(isNative)
        fireEvent.click(screen.getByTestId('settings-tab-karaoke'))

        const section = document.querySelector(
          '[data-tour="settings.karaoke-shazam"]',
        )
        expect(section?.querySelector('h3')).toHaveTextContent(/^Mercury Sing$/)
        expect(everythingShown()).not.toMatch(/shazam/i)
      },
      IMPORT_BUDGET_MS,
    )

    it(
      `in About's list of features, in the ${build} build`,
      async () => {
        await renderSettings(isNative)
        fireEvent.click(screen.getByTestId('settings-tab-account'))

        const about = document.querySelector('[data-tour="settings.about"]')
        expect(about).toHaveTextContent('Mercury Sing')
        expect(everythingShown()).not.toMatch(/shazam/i)
      },
      IMPORT_BUDGET_MS,
    )
  }
})
