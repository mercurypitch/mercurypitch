// ============================================================
// Back over the update screen: it leaves the app, and nothing behind it moves
// ============================================================
//
// The update screen covers everything and has no way out but the store, so
// Android's Back has nothing to close: it minimizes the app, as at the root,
// and every sheet, screen and run under the update screen stays as it was.
// While the screen waits for a run to stop, Back is the run's as before.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_SINGING } from '@/features/tabs/constants'
import { registerRunControls } from '@/stores/native-shell-store'
import { setPlaybackState } from '@/stores/playback-state-store'
import { setActiveTab } from '@/stores/ui-store'
import { moreOpen, openMore, pushed, pushScreen, resetRunShell, } from './run-shell-store'
import { performBack } from './shell-navigation'
import { liftUpdateBlock, raiseUpdateBlock } from './update/update-block'

const host = () => ({ canGoBack: true, back: vi.fn(), minimize: vi.fn() })

let unregister: (() => void) | null = null

beforeEach(() => {
  setActiveTab(TAB_SINGING)
  setPlaybackState('stopped')
  resetRunShell()
})

afterEach(() => {
  unregister?.()
  unregister = null
  liftUpdateBlock()
  setPlaybackState('stopped')
  resetRunShell()
})

describe('Back while the update screen is up', () => {
  it('minimizes the app, and leaves the sheet and the screen behind it as they were', () => {
    pushScreen('settings')
    openMore()
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    const press = host()

    const outcome = performBack(press)

    expect(outcome).toBe('minimize')
    expect(press.minimize).toHaveBeenCalledTimes(1)
    expect(press.back).not.toHaveBeenCalled()
    expect(moreOpen()).toBe(true)
    expect(pushed()).toBe('settings')
  })

  it('is the run’s as before while the screen waits for the run to stop', () => {
    unregister = registerRunControls({
      tab: TAB_SINGING,
      roomLabel: 'Sing',
      isPlaying: () => true,
      isPaused: () => false,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
      park: vi.fn(),
    })
    openMore()
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })

    const outcome = performBack(host())

    expect(outcome).toBe('sheet')
    expect(moreOpen()).toBe(false)
  })
})
