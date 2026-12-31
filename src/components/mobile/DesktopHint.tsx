// ============================================================
// DesktopHint — the "full studio lives on desktop" upsell row.
// ============================================================
//
// The deliberate funnel from the ad-driven phone visit to the desktop
// experience (decision D4). One shared component so the copy, action and
// analytics stay identical wherever it appears (More sheet, options
// sheets). Copies the site link via the platform share service.

import type { Component } from 'solid-js'
import { platform } from '@/lib/platform'
import { showNotification } from '@/stores/notifications-store'
import { DESKTOP_HINT } from './desktop-hint.messages'
import styles from './DesktopHint.module.css'

interface DesktopHintProps {
  /** Hint copy; defaults to the generic studio line. */
  message?: string
}

export const DesktopHint: Component<DesktopHintProps> = (props) => {
  const copyDesktopLink = (): void => {
    void platform
      .share({ title: 'Mercury Pitch', url: window.location.origin })
      .then((ok) => {
        if (ok) showNotification(DESKTOP_HINT.copied)
      })
  }

  return (
    <div class={styles.hint}>
      <p>{props.message ?? DESKTOP_HINT.studio}</p>
      <button class={styles.btn} onClick={copyDesktopLink}>
        {DESKTOP_HINT.copyLink}
      </button>
    </div>
  )
}
