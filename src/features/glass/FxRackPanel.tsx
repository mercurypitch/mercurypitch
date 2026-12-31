// ============================================================
// Glass — the FX rack rail (plan §17.1): three crafted sliders
// (Echo · Reverb · Hall) + the cosmic preset pills. Docked left
// of the mirror on desktop, stacked beneath it on mobile. The
// live-monitor toggle is headphone-gated: enabling it requires
// an explicit "I'm wearing headphones" confirmation.
// ============================================================

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { VOICE_FX } from '@/lib/voice-fx.messages'
import type { FxPresetName, FxSettings } from './fx-rack'
import { FX_PRESETS, presetNameFor } from './fx-rack'
import { GLASS_EFFECTS } from './glass-effects.messages'

const SLIDERS: readonly (keyof FxSettings)[] = ['echo', 'reverb', 'hall']

export const FxRackPanel: Component<{
  settings: FxSettings
  onChange: (settings: FxSettings) => void
  /** Fired on slider release / preset tap — the funnel commit point. */
  onCommit: (settings: FxSettings) => void
  /** Monitor controls only make sense while singing live. */
  showMonitor: boolean
  monitorOn: boolean
  monitorConfirming: boolean
  /** The room put the monitor off by itself, because it fed back. */
  monitorFedBack: boolean
  onMonitorToggle: () => void
  onMonitorConfirm: () => void
  onMonitorCancel: () => void
}> = (props) => {
  const activePreset = (): FxPresetName | null => presetNameFor(props.settings)

  const setValue = (key: keyof FxSettings, value: number): void => {
    props.onChange({ ...props.settings, [key]: value })
  }

  return (
    <aside class="glass-fx" aria-label={GLASS_EFFECTS.panel}>
      <p class="glass-fx-title">{GLASS_EFFECTS.title}</p>
      <For each={SLIDERS}>
        {(slider) => (
          <label class="glass-fx-row">
            <span class="glass-fx-label">{VOICE_FX.slider(slider)}</span>
            <input
              class="glass-slider"
              type="range"
              min="0"
              max="100"
              step="1"
              value={props.settings[slider]}
              style={{
                '--fill': `${props.settings[slider]}%`,
              }}
              onInput={(event) =>
                setValue(slider, Number(event.currentTarget.value))
              }
              onChange={() => props.onCommit(props.settings)}
            />
            <span class="glass-fx-value">{props.settings[slider]}</span>
          </label>
        )}
      </For>
      <div
        class="glass-fx-presets"
        role="group"
        aria-label={GLASS_EFFECTS.presets}
      >
        <For each={FX_PRESETS}>
          {(preset) => (
            <button
              type="button"
              class="glass-fx-pill"
              classList={{ on: activePreset() === preset.name }}
              aria-pressed={activePreset() === preset.name}
              onClick={() => {
                props.onChange({ ...preset.settings })
                props.onCommit(preset.settings)
              }}
            >
              {VOICE_FX.preset(preset.name)}
            </button>
          )}
        </For>
      </div>

      <Show when={props.showMonitor}>
        <div class="glass-fx-monitor">
          <Show
            when={props.monitorConfirming}
            fallback={
              <button
                type="button"
                class="glass-fx-pill glass-fx-monitor-toggle"
                classList={{ on: props.monitorOn }}
                aria-pressed={props.monitorOn}
                onClick={() => props.onMonitorToggle()}
              >
                {GLASS_EFFECTS.live(props.monitorOn ? 'on' : 'off')}
              </button>
            }
          >
            <p class="glass-fx-confirm">{GLASS_EFFECTS.speakers}</p>
            <div class="glass-fx-confirm-actions">
              <button
                type="button"
                class="glass-fx-pill on"
                onClick={() => props.onMonitorConfirm()}
              >
                {GLASS_EFFECTS.headphones}
              </button>
              <button
                type="button"
                class="glass-fx-pill"
                onClick={() => props.onMonitorCancel()}
              >
                {GLASS_EFFECTS.cancel}
              </button>
            </div>
          </Show>
          <Show when={props.monitorFedBack}>
            <p class="glass-fx-notice">{GLASS_EFFECTS.fedBack}</p>
          </Show>
        </div>
      </Show>
    </aside>
  )
}
