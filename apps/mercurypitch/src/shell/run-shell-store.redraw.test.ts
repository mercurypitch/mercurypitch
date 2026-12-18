// ============================================================
// Drawing the app again leaves no run behind
// ============================================================
//
// A change of language disposes everything render() drew and draws it anew
// (app-language.ts). A room under the stack can still be playing then:
// Settings is reached mid-run from the run's corner column (More) and from a
// room's own options. Before the redraw, the run on screen ends as Stop ends
// it, and the shell lets go of any run it holds, which the new drawing could
// not bring back.

import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_PROGRESS, TAB_SINGING } from '@/features/tabs/constants'
import type { NativeRunControls } from '@/stores/native-shell-store'
import { consumeRunParked, registerRunControls, } from '@/stores/native-shell-store'
import { setPlaybackState } from '@/stores/playback-state-store'
import { setActiveTab } from '@/stores/ui-store'
import { endRunsForRedraw, parked, parkRun, pauseRun, pushedStack, pushSettingsScreen, railVisible, resetRunShell, runOwner, runState, transportVisible, } from './run-shell-store'

// A build with a language to choose, whose Language screen the singer is on
// when the app is drawn again (LANGUAGE_CHOICE).
vi.mock('@/lib/i18n/locale', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  LANGUAGE_CHOICE: true,
}))

/** A room exactly as the Sing room registers one, with its own state. */
function room() {
  const [playing, setPlaying] = createSignal(false)
  const [paused, setPaused] = createSignal(false)
  const controls: NativeRunControls = {
    tab: TAB_SINGING,
    roomLabel: 'Sing',
    isPlaying: playing,
    isPaused: paused,
    pause: vi.fn(() => {
      setPlaying(false)
      setPaused(true)
    }),
    resume: vi.fn(() => {
      setPlaying(true)
      setPaused(false)
    }),
    stop: vi.fn(() => {
      setPlaying(false)
      setPaused(false)
    }),
    park: vi.fn(() => {
      setPlaying(false)
      setPaused(true)
    }),
  }
  return {
    controls,
    play: () => {
      setPlaying(true)
      setPaused(false)
    },
  }
}

const settled = (): Promise<void> =>
  new Promise((resolve) => {
    queueMicrotask(resolve)
  })

let unregister: (() => void) | null = null

function mount() {
  const made = room()
  unregister = registerRunControls(made.controls)
  return made
}

beforeEach(() => {
  vi.useFakeTimers()
  setActiveTab(TAB_SINGING)
  setPlaybackState('stopped')
  resetRunShell()
})

afterEach(() => {
  unregister?.()
  unregister = null
  resetRunShell()
  consumeRunParked(TAB_SINGING)
  vi.useRealTimers()
})

describe('before the app is drawn again', () => {
  it('ends a run on screen as Stop ends it, and leaves the rail as it was', async () => {
    const { controls, play } = mount()
    play()
    const during = [runState(), transportVisible()]

    endRunsForRedraw()
    await settled()

    expect(during).toEqual(['active', true])
    expect(controls.stop).toHaveBeenCalledTimes(1)
    expect(runState()).toBe('browsing')
    expect(runOwner()).toBeNull()
    expect(transportVisible()).toBe(false)
    expect(railVisible()).toBe(true)
  })

  it('ends a paused run on screen the same way', async () => {
    const { controls, play } = mount()
    play()
    pauseRun()
    await settled()

    endRunsForRedraw()
    await settled()

    expect(controls.stop).toHaveBeenCalledTimes(1)
    expect(runState()).toBe('browsing')
  })

  it('lets go of a parked run without asking its room anything', async () => {
    const { controls, play } = mount()
    play()
    parkRun()
    setActiveTab(TAB_PROGRESS)
    unregister?.()
    unregister = null
    await settled()
    const before = [parked(), runOwner()]

    endRunsForRedraw()
    await settled()

    expect(before).toEqual([true, TAB_SINGING])
    expect(controls.stop).not.toHaveBeenCalled()
    expect(parked()).toBe(false)
    expect(runOwner()).toBeNull()
  })

  it('drops a take still on screen, which the redraw takes away', async () => {
    const { controls, play } = mount()
    play()
    controls.stop()
    await settled()
    const before = runState()

    endRunsForRedraw()
    await settled()

    expect(before).toBe('ended')
    expect(runState()).toBe('browsing')
    expect(runOwner()).toBeNull()
  })

  it('leaves the pushed screens where they are, so the singer lands back on them', () => {
    const { play } = mount()
    play()
    pushSettingsScreen('language')

    endRunsForRedraw()

    expect(pushedStack()).toEqual(['settings', 'language'])
  })

  it('touches nothing while no run is held', () => {
    const { controls } = mount()

    endRunsForRedraw()

    expect(controls.stop).not.toHaveBeenCalled()
    expect(controls.park).not.toHaveBeenCalled()
    expect(runState()).toBe('browsing')
  })
})
