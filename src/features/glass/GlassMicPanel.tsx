// ============================================================
// Glass, the screen that asks for the microphone
// ============================================================
//
// It waits for the browser's permission, listens for a moment, and stays when
// it hears little: the browser's own choice is often not the microphone in
// front of the singer.

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { MIC_PANEL } from '@/lib/mic-panel.messages'
import { GLASS_MIC } from './glass-mic.messages'
import { LevelBar, TrustInfo } from './glass-widgets'

export const MicPanel: Component<{
  error: string | null
  checking: boolean
  silent: boolean
  level: () => number
  devices: MediaDeviceInfo[]
  activeId: string
  activeLabel: string
  onSelectDevice: (deviceId: string) => void
  onRetry: () => void
  onTestAgain: () => void
  onContinueAnyway: () => void
  onStartOver: () => void
}> = (props) => {
  // The picker: which input is live + a one-tap switch. The default device
  // is often a webcam/virtual input that probes ~0 with AGC off.
  const picker = (): ReturnType<Component> => (
    <Show when={props.devices.length > 1}>
      <div class="glass-micpick">
        <label class="glass-micpick-label" for="glass-mic-select">
          {MIC_PANEL.microphone}
        </label>
        <select
          id="glass-mic-select"
          class="glass-select"
          value={props.activeId}
          onChange={(e) => props.onSelectDevice(e.currentTarget.value)}
        >
          <For each={props.devices}>
            {(device) => (
              <option value={device.deviceId}>
                {device.label !== '' ? device.label : MIC_PANEL.microphone}
              </option>
            )}
          </For>
        </select>
      </div>
    </Show>
  )
  return (
    <section class="glass-panel">
      <TrustInfo />
      <h2>{MIC_PANEL.title}</h2>
      <p class="glass-trust">{GLASS_MIC.here}</p>
      <Show when={props.error}>
        <p class="glass-error">{props.error}</p>
        <div class="glass-actions">
          <button class="glass-cta" onClick={() => props.onRetry()}>
            {MIC_PANEL.tryAgain}
          </button>
          <button
            class="glass-cta glass-cta-secondary"
            onClick={() => props.onStartOver()}
          >
            {MIC_PANEL.backToStart}
          </button>
        </div>
      </Show>
      <Show when={props.error === null && props.checking}>
        <p class="glass-dim">{MIC_PANEL.checking}</p>
        <LevelBar level={props.level} />
        <Show when={props.activeLabel !== ''}>
          <p class="glass-dim glass-mic-hearing">
            {withSlots(MIC_PANEL.listeningTo(slots('mic')), {
              mic: () => props.activeLabel,
            })}
          </p>
        </Show>
      </Show>
      <Show when={props.error === null && props.silent && !props.checking}>
        <p class="glass-error">{MIC_PANEL.quiet}</p>
        <Show
          when={props.devices.length > 1}
          fallback={<p class="glass-dim">{GLASS_MIC.quietWays}</p>}
        >
          <p class="glass-dim">
            {withSlots(
              MIC_PANEL.picked(
                props.activeLabel !== '' ? 'named' : 'unnamed',
                slots('mic'),
              ),
              { mic: () => <strong>{props.activeLabel}</strong> },
            )}
          </p>
        </Show>
        {picker()}
        <LevelBar level={props.level} />
        <div class="glass-actions">
          <button class="glass-cta" onClick={() => props.onTestAgain()}>
            {MIC_PANEL.testAgain}
          </button>
          <button
            class="glass-cta glass-cta-secondary"
            onClick={() => props.onContinueAnyway()}
          >
            {MIC_PANEL.continueAnyway}
          </button>
          <button
            class="glass-cta glass-cta-secondary"
            onClick={() => props.onStartOver()}
          >
            {MIC_PANEL.backToStart}
          </button>
        </div>
      </Show>
      <Show when={props.error === null && !props.checking && !props.silent}>
        <p class="glass-dim">{MIC_PANEL.waiting}</p>
      </Show>
    </section>
  )
}
