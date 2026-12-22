// ============================================================
// useKeyboardShortcuts — global hotkeys, mounted once by App
// ============================================================
//
// One document-level keydown listener for the whole app. Two guards matter and
// both are easy to forget when adding a shortcut:
//
//   isTyping -- true when the event target sits inside an input, textarea,
//               select or [contenteditable]. Check it before any bare-letter
//               or Space binding, or typing a lyric line triggers playback.
//   tab      -- most shortcuts are tab-scoped. The Karaoke tab (StemMixer)
//               and Studio drive their own audio graphs, so global transport
//               keys are explicitly excluded there rather than merely
//               unhandled.
//
// On a television the arrow keys are the remote's D-pad, so the speed keys
// leave them to the page there (isTvDevice()).

import type { Accessor, Setter } from 'solid-js'
import { onCleanup, onMount } from 'solid-js'
import type { ActiveTab } from '@/features/tabs/constants'
import { TAB_COMPOSE, TAB_EXERCISES, TAB_GUITAR, TAB_KARAOKE, TAB_PIANO, TAB_SINGING, TAB_STUDIO_NIGHT, } from '@/features/tabs/constants'
import { PLAYBACK_MODE_SESSION, TAB_VOICE_HISTORY, } from '@/features/tabs/constants'
import { isTvDevice } from '@/lib/device-tier'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import * as notifStore from '@/stores/notifications-store'
import * as transportStore from '@/stores/transport-store'
import * as uiStore from '@/stores/ui-store'
import type { PlaybackMode } from '@/types'

export interface KeyboardShortcutHandlers {
  isPlaying: Accessor<boolean>
  isPaused: Accessor<boolean>
  play: () => void
  pause: () => void
  resume: () => void
  stop: () => void
  seekToStart: () => void
  playMode: Accessor<PlaybackMode>
  setPlayMode: Setter<PlaybackMode>

  /** Active tab accessor so Space/Esc can be context-aware. */
  activeTab?: Accessor<ActiveTab>

  /** Temporarily yield all global shortcuts to an immersive child surface. */
  isSuspended?: Accessor<boolean>

  /** Piano tab game handlers — used when activeTab === 'piano'. */
  piano?: {
    isPlaying: Accessor<boolean>
    isPaused: Accessor<boolean>
    gameState: Accessor<string>
    startGame: () => void
    pauseGame: () => void
    resumeGame: () => void
    resetGame: () => void
  }

  /** Modal dismiss callbacks — Escape closes the topmost open modal. */
  modals?: {
    practiceResult: Accessor<unknown | null>
    closePracticeResult: () => void
    sessionSummary: Accessor<unknown | null>
    closeSessionSummary: () => void
    showScaleBuilder: Accessor<boolean>
    closeScaleBuilder: () => void
    showGuideSelection: Accessor<boolean>
    closeGuideSelection: () => void
  }

  /** Editor (compose tab) piano roll playback handlers. */
  editor?: {
    isPlaying: () => boolean
    isPaused: () => boolean
    play: () => Promise<void>
    pause: () => void
    resume: () => void
  }

  /** Mic toggle handler for keyboard shortcut. */
  onMicToggle?: () => void

  /** Voice control toggle — V key. */
  onVoiceToggle?: () => void
  /** Opens the spoken-command list (also reachable by saying it). */
  onShowVoiceCommands?: () => void

  /** Toggle shortcut help overlay. */
  onToggleShortcutHelp?: () => void

  /** Guitar tab strum handler — keys 1-6 or A-H to strum strings. */
  guitar?: {
    strumKeyboard: (e: KeyboardEvent) => void
    /** Toggle drum machine / jam playback in interactive view, or practice play in hero view. */
    togglePlayback?: () => void
    /**
     * Whether the CURRENT toggle target is running. Space never needed
     * this — a keypress means "flip it" — but the spoken words "play",
     * "pause" and "stop" carry direction, and a blind toggle made "stop"
     * START the drums on a quiet tab.
     */
    isPlaying?: () => boolean
  }
}

export function useKeyboardShortcuts(handlers: KeyboardShortcutHandlers): void {
  const onKeyDown = (e: KeyboardEvent) => {
    if (handlers.isSuspended?.() === true) return

    // Skip if typing in input/select/textarea. instanceof guard: synthetic
    // events can target window itself, which has no closest().
    const isTyping =
      e.target instanceof Element &&
      e.target.closest('input,textarea,select,[contenteditable]') !== null

    const tab = handlers.activeTab?.()

    // ── Karaoke and Studio exclusions ─────────────────────────
    // The Karaoke tab (StemMixer) and Studio handle their own audio playback
    // graphs. Skip global transport controls to avoid triggering
    // Singing/Piano playback. Studio's Space is its workspace's own toggle
    // (installSpacePlaybackToggle) and its Home seeks its own song, so here
    // the keys would only change the singing transport behind the page.
    if ((tab === TAB_KARAOKE || tab === TAB_STUDIO_NIGHT) && !isTyping) {
      if (
        ['Space', 'Home', 'KeyR', 'KeyP', 'ArrowUp', 'ArrowDown'].includes(
          e.code,
        )
      ) {
        return
      }
    }

    // ── Guitar strum keys ──────────────────────────────────────
    // Route to guitar tab when active; handler silently ignores non-strum keys
    if (tab === TAB_GUITAR && handlers.guitar && !isTyping) {
      handlers.guitar.strumKeyboard(e)
    }

    // ── Escape ────────────────────────────────────────────────
    if (e.code === 'Escape') {
      // 1. Close the topmost open modal/overlay first
      if (tryDismissModal(handlers)) {
        e.preventDefault()
        return
      }

      if (isTyping) return

      // 2. Exit focus mode
      if (uiStore.focusMode()) {
        e.preventDefault()
        uiStore.exitFocusMode()
        return
      }

      // 3. Stop piano game
      if (tab === TAB_PIANO && handlers.piano) {
        const gs = handlers.piano.gameState()
        if (gs === 'playing' || gs === 'paused' || gs === 'countdown') {
          e.preventDefault()
          handlers.piano.resetGame()
          return
        }
      }

      // 4. Stop singing playback
      if (handlers.isPlaying() || handlers.isPaused()) {
        e.preventDefault()
        handlers.stop()
        handlers.seekToStart()
      }
    }

    // ── ? — toggle shortcut help overlay ──────────────────
    // The website's own sheet: it lists voice control, which the native app
    // has no place for, so the app draws none and leaves the key to the page.
    if (
      !IS_NATIVE_BUILD &&
      e.code === 'Slash' &&
      e.shiftKey &&
      !isTyping &&
      !e.ctrlKey &&
      !e.metaKey
    ) {
      e.preventDefault()
      handlers.onToggleShortcutHelp?.()
      return
    }

    // ── M — toggle microphone ──────────────────────────────
    if (e.code === 'KeyM' && !isTyping && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      handlers.onMicToggle?.()
      return
    }

    // ── V — voice control; Shift+V — what can I say ────────
    // "?" belongs to the shortcut-help overlay above (on a US layout it IS
    // Shift+/, so a second "?" binding here could never fire) — the voice
    // command center gets the V family instead: V toggles the ear,
    // Shift+V shows what it answers to.
    //
    // Not in the native app. Voice control has no place there yet (no pill,
    // and no header for one to dock in), so V would open a recognizer that
    // nothing on screen shows or can stop. Both keys are left to the page.
    if (
      !IS_NATIVE_BUILD &&
      e.code === 'KeyV' &&
      !isTyping &&
      !e.ctrlKey &&
      !e.metaKey
    ) {
      e.preventDefault()
      if (e.shiftKey) {
        handlers.onShowVoiceCommands?.()
      } else {
        handlers.onVoiceToggle?.()
      }
      return
    }

    // ── Space — play/pause toggle ─────────────────────────────
    // Exercises and Hear Yourself own Space inside their page controllers.
    // Swallowing the key here would both bypass their playback state and kill
    // native button activation for controls that deliberately keep Space.
    if (
      e.code === 'Space' &&
      !isTyping &&
      tab !== TAB_EXERCISES &&
      tab !== TAB_VOICE_HISTORY
    ) {
      e.preventDefault()

      // Piano tab — delegate to piano game handlers
      if (tab === TAB_PIANO && handlers.piano) {
        const gs = handlers.piano.gameState()
        if (gs === 'playing') {
          handlers.piano.pauseGame()
        } else if (gs === 'paused') {
          handlers.piano.resumeGame()
        } else if (gs === 'idle' || gs === 'finished') {
          handlers.piano.startGame()
        }
        return
      }

      // Guitar tab — toggle drum machine / jam / practice playback
      if (tab === TAB_GUITAR && handlers.guitar?.togglePlayback) {
        handlers.guitar.togglePlayback()
        return
      }

      // Singing tab — play/pause playback
      if (tab === TAB_SINGING) {
        if (handlers.isPlaying()) {
          handlers.pause()
        } else if (handlers.isPaused()) {
          handlers.resume()
        } else {
          handlers.play()
        }
      }

      // Compose tab — play/pause editor piano roll
      if (tab === TAB_COMPOSE && handlers.editor) {
        if (handlers.editor.isPlaying()) {
          handlers.editor.pause()
        } else if (handlers.editor.isPaused()) {
          handlers.editor.resume()
        } else {
          void handlers.editor.play()
        }
      }
    }

    // Home -> go to beginning
    if (e.code === 'Home' && !isTyping) {
      e.preventDefault()
      handlers.seekToStart()
    }

    // R -> toggle Repeat mode (but allow Ctrl+R / Cmd+R for browser reload)
    if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !isTyping) {
      e.preventDefault()
      if (handlers.playMode() !== 'repeat') {
        handlers.setPlayMode('repeat')
        notifStore.showNotification('Mode: Repeat', 'info')
      }
    }

    // P -> toggle Practice mode
    if (e.code === 'KeyP' && !isTyping) {
      e.preventDefault()
      if (handlers.playMode() !== PLAYBACK_MODE_SESSION) {
        handlers.setPlayMode(PLAYBACK_MODE_SESSION)
        notifStore.showNotification('Mode: Practice', 'info')
      }
    }

    // Up and Down set the speed, except on a television: there they are the
    // D-pad, and cancelling them left a remote unable to leave its row.
    const arrowsSetSpeed = !isTyping && !isTvDevice()

    // Up arrow -> faster playback
    if (e.code === 'ArrowUp' && arrowsSetSpeed) {
      e.preventDefault()
      const current = transportStore.playbackSpeed()
      const steps = [0.25, 0.5, 0.75, 1.0, 1.5, 2.0]
      const idx = steps.indexOf(current)
      if (idx < steps.length - 1) {
        const next = steps[idx + 1]
        transportStore.setPlaybackSpeed(next)
      }
    }

    // Down arrow -> slower playback
    if (e.code === 'ArrowDown' && arrowsSetSpeed) {
      e.preventDefault()
      const current = transportStore.playbackSpeed()
      const steps = [0.25, 0.5, 0.75, 1.0, 1.5, 2.0]
      const idx = steps.indexOf(current)
      if (idx > 0) {
        const next = steps[idx - 1]
        transportStore.setPlaybackSpeed(next)
      }
    }
  }

  onMount(() => {
    window.addEventListener('keydown', onKeyDown)
  })

  onCleanup(() => {
    window.removeEventListener('keydown', onKeyDown)
  })
}

/**
 * Attempt to close the topmost open modal/overlay.
 * Returns true if a modal was dismissed, false if nothing was open.
 * Order: specific overlays first, then library modals, then walkthrough.
 * Exported for voice control's "close this" — one dismiss chain, two inputs.
 */
export function tryDismissModal(handlers: KeyboardShortcutHandlers): boolean {
  // App-level modals passed via the handlers
  const m = handlers.modals
  if (m) {
    if (m.practiceResult() !== null) {
      m.closePracticeResult()
      return true
    }
    if (m.sessionSummary() !== null) {
      m.closeSessionSummary()
      return true
    }
    if (m.showScaleBuilder()) {
      m.closeScaleBuilder()
      return true
    }
    if (m.showGuideSelection()) {
      m.closeGuideSelection()
      return true
    }
  }

  // Store-level modals
  if (uiStore.isLibraryModalOpen()) {
    uiStore.hideLibrary()
    return true
  }
  if (uiStore.isSessionLibraryModalOpen()) {
    uiStore.hideSessionLibrary()
    return true
  }
  if (uiStore.showSessionBrowser()) {
    uiStore.hideSessionPresetsLibrary()
    return true
  }
  if (uiStore.showWelcome()) {
    uiStore.dismissWelcome()
    return true
  }

  return false
}
