// ============================================================
// Mic Troubleshooting — compact recovery guide for unreliable input
// ============================================================
//
// Browsers expose hard capture failures, but not reliable ownership data when
// another tab is allowed to share a microphone. This keeps that limitation and
// the practical recovery steps next to the place where a singer starts a run.

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { Mic } from '@/components/icons'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { micActive } from '@/stores/mic-store'
import { MIC_LEVEL_METER } from './mic-level-meter.messages'
import { MIC_TROUBLESHOOTING } from './mic-troubleshooting.messages'
import { MicLevelMeter } from './MicLevelMeter'
import styles from './MicTroubleshooting.module.css'

const WebMicTroubleshooting: Component = () => {
  return (
    <details class={styles.root}>
      <summary class={styles.summary}>
        <Mic />
        <span>{MIC_TROUBLESHOOTING.title}</span>
      </summary>
      <div class={styles.body}>
        {/* The meter answers the first question the steps below can only guess
            at: is anything arriving at all. Armed, because opening this panel
            means something is already wrong. */}
        <Show when={micActive()} fallback={<p>{MIC_TROUBLESHOOTING.turnOn}</p>}>
          <MicLevelMeter label={MIC_LEVEL_METER.hearing} armed />
        </Show>
        <p>{MIC_TROUBLESHOOTING.sharing}</p>
        <ol>
          <li>{MIC_TROUBLESHOOTING.closeOthers}</li>
          <li>{MIC_TROUBLESHOOTING.offAndOn}</li>
          <li>{MIC_TROUBLESHOOTING.checkInput}</li>
        </ol>
      </div>
    </details>
  )
}

/** The website's: its steps are a browser's and its tabs'. The phone app
 *  never opens the challenge that draws it. */
export const MicTroubleshooting: Component = IS_NATIVE_BUILD
  ? () => null
  : WebMicTroubleshooting
