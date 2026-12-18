// ============================================================
// Language can be pushed only on a build with a language to choose
// ============================================================
//
// The Settings row and the screen are already behind LANGUAGE_CHOICE, so
// nothing in a build that offers English alone can reach this; but a pushed
// screen that renders nothing is a Back press that pops something
// invisible, so the store refuses it, as it refuses Developer and Leagues.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { pushed, pushedStack, pushSettingsScreen, resetRunShell, } from './run-shell-store'

const build = vi.hoisted(() => ({ choice: false }))

vi.mock('@/lib/i18n/locale', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get LANGUAGE_CHOICE() {
    return build.choice
  },
}))

afterEach(() => {
  resetRunShell()
  build.choice = false
})

describe('pushing Language', () => {
  it('is refused on a build that offers English alone, Settings staying on top', () => {
    pushSettingsScreen('language')

    expect(pushedStack()).toEqual(['settings'])
    expect(pushed()).toBe('settings')
  })

  it('lands over Settings on a build with a language to choose', () => {
    build.choice = true
    pushSettingsScreen('language')

    expect(pushedStack()).toEqual(['settings', 'language'])
  })
})
