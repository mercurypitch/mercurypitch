// ============================================================
// A run's result card, and the first Escape after a run
// ============================================================
//
// A run leaves its result with the card's setting off too, which is how it
// starts. Escape used to close that result, which nobody saw, and do nothing
// else: focus mode took a second press to leave, and "close this" answered
// "Closed".

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KeyboardShortcutHandlers } from '@/features/keyboard/useKeyboardShortcuts'
import { tryDismissModal, useKeyboardShortcuts, } from '@/features/keyboard/useKeyboardShortcuts'
import { PLAYBACK_MODE_ONCE, TAB_SINGING } from '@/features/tabs/constants'
import { setShowPracticeResultPopup } from '@/stores/settings-store'
import * as uiStore from '@/stores/ui-store'
import type { PlaybackMode } from '@/types'
import { shownOnCard } from './result-card'

/** What a run leaves for its two cards. */
interface Left {
  result: { score: number } | null
  summary: { items: number } | null
}

/** App's shortcuts over a run that has ended, with a result and a summary. */
function afterARun() {
  return createRoot((dispose) => {
    const [playMode, setPlayMode] =
      createSignal<PlaybackMode>(PLAYBACK_MODE_ONCE)
    const left: Left = { result: { score: 82 }, summary: { items: 3 } }
    const handlers: KeyboardShortcutHandlers = {
      isPlaying: () => false,
      isPaused: () => false,
      play: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
      seekToStart: vi.fn(),
      playMode,
      setPlayMode,
      activeTab: () => TAB_SINGING,
      modals: {
        practiceResult: shownOnCard(() => left.result),
        closePracticeResult: () => {
          left.result = null
        },
        sessionSummary: shownOnCard(() => left.summary),
        closeSessionSummary: () => {
          left.summary = null
        },
        showScaleBuilder: () => false,
        closeScaleBuilder: vi.fn(),
        showGuideSelection: () => false,
        closeGuideSelection: vi.fn(),
      },
    }
    useKeyboardShortcuts(handlers)
    return { dispose, handlers, left }
  })
}

const escape = (): void => {
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', {
      code: 'Escape',
      bubbles: true,
      cancelable: true,
    }),
  )
}

describe("a run's result card", () => {
  beforeEach(async () => {
    // The welcome of a first visit is on the same chain, before focus mode.
    uiStore.dismissWelcome()
    uiStore.enterFocusMode()
    await Promise.resolve()
  })
  afterEach(() => {
    setShowPracticeResultPopup(false)
    uiStore.exitFocusMode()
  })

  it('is not there to close with its setting off, so the first Escape leaves focus mode', async () => {
    const run = afterARun()
    await Promise.resolve()

    escape()

    expect(uiStore.focusMode()).toBe(false)
    expect(run.left.result).toEqual({ score: 82 })
    expect(run.left.summary).toEqual({ items: 3 })
    // Voice control's "close this" asks the same chain: nothing to close.
    expect(tryDismissModal(run.handlers)).toBe(false)
    run.dispose()
  })

  it('closes first with its setting on, then the summary, and focus mode last', async () => {
    setShowPracticeResultPopup(true)
    const run = afterARun()
    await Promise.resolve()

    escape()
    expect(run.left.result).toBe(null)
    expect(run.left.summary).toEqual({ items: 3 })
    escape()
    expect(run.left.summary).toBe(null)
    expect(uiStore.focusMode()).toBe(true)
    escape()
    expect(uiStore.focusMode()).toBe(false)
    run.dispose()
  })
})
