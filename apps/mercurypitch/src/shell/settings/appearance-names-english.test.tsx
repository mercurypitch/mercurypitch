// ============================================================
// The names of an appearance in English, word for word
// ============================================================
//
// The two a phone offers, Dark and Light, and the ones that can only have
// been chosen on the web and come along with Settings sync: the seven other
// presets, and the source that goes by the time of day. Each as Appearance
// draws it, over "Chosen on the web", and as the Appearance row in Settings
// says it.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ThemeMode } from '@/stores/theme-store'
import { setTheme, setThemeSource, stopThemeAutoWatch, theme, themeSource, } from '@/stores/theme-store'
import { saidIn } from '@/tests/helpers/said-in'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { appearanceLabel, AppearanceScreen } from './AppearanceScreen'
import { SettingsScreen } from './SettingsScreen'

let view: RenderedShell | null = null

afterEach(() => {
  view?.unmount()
  view = null
  stopThemeAutoWatch()
  setTheme('dark')
})

// A label and the line under it are one block, so they read as one here.
const OFFERED = [
  'name: Appearance',
  'Match the phoneDark or light, as the phone is set',
  'Dark',
  'Light',
]

/** The Appearance row's value, in Settings. */
function rowSays(): string | null | undefined {
  view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)
  const said = view.container.querySelector(
    '[data-settings-row="appearance"] .mp-set-row__value',
  )?.textContent
  view.unmount()
  view = null
  return said
}

function screenSays(): string[] {
  view = renderShell(() => <AppearanceScreen />)
  const said = saidIn(view.container)
  view.unmount()
  view = null
  return said
}

describe('the two a phone offers', () => {
  it.each([
    ['dark', 'Dark'],
    ['light', 'Light'],
  ] as const)('names %s', (mode, name) => {
    setTheme(mode)
    expect(screenSays()).toEqual(OFFERED)
    expect(rowSays()).toBe(name)
  })
})

describe('one that was chosen on the web', () => {
  it.each([
    ['midnight', 'Midnight'],
    ['forest', 'Forest'],
    ['ocean', 'Ocean'],
    ['cyberpunk', 'Cyberpunk'],
    ['rose', 'Rose'],
    ['amber', 'Amber'],
    ['slate', 'Slate'],
  ] as const satisfies readonly (readonly [ThemeMode, string])[])(
    'names %s, on the screen and in the row',
    (mode, name) => {
      setTheme(mode)
      expect(screenSays()).toEqual([...OFFERED, `${name}Chosen on the web`])
      expect(rowSays()).toBe(name)
    },
  )

  it('names the time of day, whichever theme it has on', () => {
    setThemeSource('time')
    expect(appearanceLabel(themeSource(), theme())).toBe('Time of day')
    expect(screenSays()).toEqual([...OFFERED, 'Time of dayChosen on the web'])
    expect(rowSays()).toBe('Time of day')
  })
})
