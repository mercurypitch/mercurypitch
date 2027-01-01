// ============================================================
// The website's Settings, in the pseudo-language: General to Credits
// ============================================================
//
// Every state of settings-panel.fixture.tsx, opened in English and turned
// with it up: each line follows but the names that stay as they are. The
// walk is held to every message of the modules the panel reads.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./account/AccountSection', () => ({ AccountSection: () => null }))
vi.mock('./billing/PricingPanel', async () => {
  const { late, PRICES } = await import('./settings-panel.fixture')
  return { PricingPanel: late(PRICES) }
})
vi.mock('./MicSensitivitySlider', () => ({ MicSensitivitySlider: () => null }))
vi.mock('./VocalRangeSelector', () => ({ VocalRangeSelector: () => null }))
vi.mock('@/features/mic-check/MicCheckPanel', async () => {
  const { late, MIC_CHECK } = await import('./settings-panel.fixture')
  return { MicCheckPanel: late(MIC_CHECK) }
})
vi.mock('@/features/onboarding/FirstLight', () => ({ FirstLight: () => null }))

vi.mock('./settings-panel.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:settings-panel',
    'SETTINGS_PANEL',
    original,
  ),
)
vi.mock('./settings-practice.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:settings-practice',
    'SETTINGS_PRACTICE',
    original,
  ),
)
vi.mock('./settings-voice-control.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:settings-voice-control',
    'SETTINGS_VOICE_CONTROL',
    original,
  ),
)
vi.mock('./settings-sound.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:settings-sound',
    'SETTINGS_SOUND',
    original,
  ),
)
vi.mock('./settings-karaoke.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:settings-karaoke',
    'SETTINGS_KARAOKE',
    original,
  ),
)
vi.mock('./tier-selector.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:tier-selector',
    'TIER_SELECTOR',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { PITCH_BUFFER_LABELS } from '@/stores/settings-store'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { PanelState } from './settings-panel.fixture'
import { askForTheCommands, clearAway, MIC_CHECK, PANEL_STATES, PRICES, setOut, } from './settings-panel.fixture'

/** What no language writes another way, and what stands for a late piece. */
const GIVEN = [
  // The second way to find a pitch, and who it is named after.
  'MPM (McLeod)',
  // The four sizes of its buffer, in samples: 512, 1K, 2K, 4K.
  ...Object.values(PITCH_BUFFER_LABELS),
  MIC_CHECK,
  PRICES,
]

beforeEach(() => {
  setOut()
  resetNotifications()
})
afterEach(() => {
  clearAway()
  setAppLocale('en')
})

describe("the website's Settings, in the pseudo-language", () => {
  it.each(Object.keys(PANEL_STATES) as PanelState[])(
    'turns %s',
    async (state) => {
      expect(leftBehind(await PANEL_STATES[state](), GIVEN)).toEqual(NOTHING)
    },
  )

  it('turns the word over the page where no list of commands can open', async () => {
    setAppLocale('en-XA')
    await askForTheCommands()
    const said = notifications().map(({ message }) => message)
    expect(said).toHaveLength(1)
    expect(said.filter((message) => holdsPlain(message))).toEqual([])
  })

  it("writes its values with the language's decimal sign", async () => {
    const root = await PANEL_STATES['Practice, every value moved']()
    const value = (row: string): string | undefined =>
      root.querySelector(`#${row} ~ [class*="settingsVal"]`)?.textContent
    expect(value('set-threshold')).toBe('0.15')
    expect(value('playback-speed')).toBe('0.75 x')

    setAppLocale('de')

    expect(value('set-threshold')).toBe('0,15')
    expect(value('playback-speed')).toBe('0,75 x')
    expect(root.textContent).toContain('Threshold: 0,15')
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const open of Object.values(PANEL_STATES)) {
      setOut()
      await open()
      clearAway()
    }
    await askForTheCommands()
    expect(
      [
        'i18n:settings-panel',
        'i18n:settings-practice',
        'i18n:settings-voice-control',
        'i18n:settings-sound',
        'i18n:settings-karaoke',
        'i18n:tier-selector',
      ].flatMap(neverAsked),
    ).toEqual([])
  })
})
