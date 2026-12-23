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
import { CONSTELLATION_CURTAIN } from './constellation-curtain.messages'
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
              {CONSTELLATION_CURTAIN.opening}
            </h2>
            <p role="status" aria-live="polite">
              {CONSTELLATION_CURTAIN.restoring}
            </p>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={() => props.onClose()}
            aria-label={CONSTELLATION_CURTAIN.cancel}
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
              {CONSTELLATION_CURTAIN.failed}
            </h2>
            <p>{CONSTELLATION_CURTAIN.tryAgain}</p>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={() => props.onClose()}
            aria-label={CONSTELLATION_CURTAIN.close}
          >
            <X />
          </button>
        </div>
      </div>
    </Portal>
  )
}
