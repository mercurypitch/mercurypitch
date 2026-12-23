// ============================================================
// The names of a setting's choices in the pseudo-language
// ============================================================
//
// The appearances and the room noise settings, whose names the stores and
// the website share: each opened in English as the choice in force and
// turned with the screen up, so a name read once, as the list was made,
// would stay in English and show. Nothing on either screen stays plain, and
// every name is read.

import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/stores/theme-names.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { THEME_NAMES } = await importOriginal<{ THEME_NAMES: object }>()
  return { THEME_NAMES: noteAsked('i18n:theme-names', THEME_NAMES) }
})
vi.mock('@/lib/sensitivity-names.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { SENSITIVITY_NAMES } = await importOriginal<{
    SENSITIVITY_NAMES: object
  }>()
  return {
    SENSITIVITY_NAMES: noteAsked('i18n:sensitivity-names', SENSITIVITY_NAMES),
  }
})

import { applySensitivityPosition, applySensitivityPreset, } from '@/stores/settings-store'
import { setTheme, setThemeSource, stopThemeAutoWatch, THEME_PRESETS, } from '@/stores/theme-store'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { AppearanceScreen } from './AppearanceScreen'
import { RoomNoiseScreen } from './RoomNoiseScreen'

let view: RenderedShell | null = null

function open(screen: () => JSX.Element): Element {
  view = renderShell(screen)
  return view.container
}

afterEach(() => {
  view?.unmount()
  view = null
  stopThemeAutoWatch()
  setTheme('dark')
  applySensitivityPreset('home')
})

describe('Appearance, in the pseudo-language', () => {
  // Its list: the name, three choices, and one more for a choice made on
  // the web.
  it.each(THEME_PRESETS)('turns the names with %s in force', (mode) => {
    setTheme(mode)
    const lines = mode === 'dark' || mode === 'light' ? 4 : 5
    expect(turned(open(() => <AppearanceScreen />))).toEqual([lines, lines, []])
  })

  it('turns the time of day', () => {
    setThemeSource('time')
    expect(turned(open(() => <AppearanceScreen />))).toEqual([5, 5, []])
  })

  it('has no name that none of these shows', () => {
    expect(neverAsked('i18n:theme-names')).toEqual([])
  })
})

describe('Room noise, in the pseudo-language', () => {
  // The line above, the name of the list, three settings, and a fourth for
  // one made by hand.
  it.each([
    [50, 5],
    [62, 6],
  ])('turns the names with the slider at %i', (position, lines) => {
    applySensitivityPosition(position)
    expect(turned(open(() => <RoomNoiseScreen />))).toEqual([lines, lines, []])
  })

  it('has no name that neither of these shows', () => {
    expect(neverAsked('i18n:sensitivity-names')).toEqual([])
  })
})
