// ============================================================
// Voice Constellation's curtain: what stands there until it has loaded
// ============================================================
//
// App.tsx opens the constellation over the page and loads it on demand. This
// is the card drawn while it loads, and the one drawn when it cannot. Both
// load with the app, since they stand in for a chunk that has not come. The
// phone opens a screen of its own (the shell's ConstellationScreen).

import type { Component } from 'solid-js'
import { Portal } from 'solid-js/web'
import { Voice, X } from '@/components/icons'
import { useFocusTrap } from '@/lib/use-focus-trap'
import styles from './ConstellationCurtain.module.css'

export const VoiceConstellationLoadingShell: Component<{
  onClose: () => void
}> = (props) => {
  let dialog: HTMLDivElement | undefined
  let closeButton: HTMLButtonElement | undefined
  useFocusTrap(() => dialog, {
    isOpen: () => true,
    onClose: () => props.onClose(),
    initialFocus: () => closeButton,
  })

  return (
    <Portal>
      <div
        ref={dialog}
        class={styles.curtain}
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-constellation-loading-title"
        tabindex="-1"
      >
        <div class={styles.card}>
          <span aria-hidden="true">
            <Voice />
          </span>
          <div>
            <h2 id="voice-constellation-loading-title">
              Opening your voice constellation
            </h2>
            <p role="status" aria-live="polite">
              Restoring your saved Voice Mirror history…
            </p>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={() => props.onClose()}
            aria-label="Cancel opening voice constellation"
          >
            <X />
          </button>
        </div>
      </div>
    </Portal>
  )
}

export const VoiceConstellationRouteError: Component<{
  onClose: () => void
}> = (props) => {
  let dialog: HTMLDivElement | undefined
  let closeButton: HTMLButtonElement | undefined
  useFocusTrap(() => dialog, {
    isOpen: () => true,
    onClose: () => props.onClose(),
    initialFocus: () => closeButton,
  })

  return (
    <Portal>
      <div
        ref={dialog}
        class={styles.curtain}
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-constellation-load-error"
        tabindex="-1"
      >
        <div class={styles.card}>
          <span aria-hidden="true">
            <Voice />
          </span>
          <div>
            <h2 id="voice-constellation-load-error">
              The constellation could not open
            </h2>
            <p>Close this view and try again.</p>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={() => props.onClose()}
            aria-label="Close voice constellation"
          >
            <X />
          </button>
        </div>
      </div>
    </Portal>
  )
}
