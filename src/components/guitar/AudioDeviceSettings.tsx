// ============================================================
// AudioDeviceSettings — pick the guitar input / output devices
// ============================================================
//
// A small "what's hooked where" panel for the guitar page: choose which audio
// INPUT to capture (e.g. an interface's instrument input feeding your guitar)
// so pitch detection / scoring listens to the right signal, an OUTPUT device
// where supported, and a live input level meter to confirm signal is arriving.
// Device labels only appear after mic permission is granted.

import type { Accessor } from 'solid-js'
import { createSignal, createUniqueId, For, onCleanup, onMount, Show, } from 'solid-js'
import { listAudioInputs, listAudioOutputs } from '@/lib/mic-manager'
import { GUITAR_TOOLS } from './guitar-tools.messages'

// TODO (after the next release): migrate onto @irchiinnuss/audio-io.
//
// Beside Cue now shares that package for exactly this job -- the
// remembered input device, silence detection on an open stream, and a
// Solid picker/meter -- and the native app will need the same. Two
// things to carry ACROSS rather than replace, because this component
// got them right first:
//
//   - the `devicechange` listener below. The package's MicInput shipped
//     without one and offered "System default" and nothing else, because
//     Chrome only populates device ids after a grant and the list was
//     built once, on mount.
//   - output device selection, which the package does not have at all.
//
// And one to leave behind: this list shows Chrome's synthetic `default`
// and `communications` mirrors, so a single microphone appears two or
// three times. The package drops them for one explicit "System default"
// row.
//
// Deliberately not done yet -- this is the shipping guitar path, and the
// swap is not worth doing between a release and a test pass.

export interface AudioDeviceSettingsProps {
  inputDeviceId: Accessor<string>
  setInputDevice: (id: string) => void
  outputDeviceId: Accessor<string>
  setOutputDevice: (id: string) => void
  outputSupported: boolean
  getInputLevel: () => number
  isMicActive: Accessor<boolean>
  startMic: () => void
}

export function AudioDeviceSettings(props: AudioDeviceSettingsProps) {
  const [inputs, setInputs] = createSignal<MediaDeviceInfo[]>([])
  const [outputs, setOutputs] = createSignal<MediaDeviceInfo[]>([])
  const [level, setLevel] = createSignal(0)

  const hasLabels = () => inputs().some((d) => d.label !== '')

  const refresh = async () => {
    setInputs(await listAudioInputs())
    setOutputs(await listAudioOutputs())
  }

  onMount(() => {
    void refresh()
    const onChange = () => void refresh()
    navigator.mediaDevices?.addEventListener?.('devicechange', onChange)

    let raf = 0
    const tick = () => {
      setLevel(props.getInputLevel())
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    onCleanup(() => {
      navigator.mediaDevices?.removeEventListener?.('devicechange', onChange)
      cancelAnimationFrame(raf)
    })
  })

  const inputLabel = (d: MediaDeviceInfo, i: number) =>
    d.label !== '' ? d.label : GUITAR_TOOLS.inputNumber({ n: i + 1 })
  const outputLabel = (d: MediaDeviceInfo, i: number) =>
    d.label !== '' ? d.label : GUITAR_TOOLS.outputNumber({ n: i + 1 })

  const inputId = createUniqueId()
  const outputId = createUniqueId()

  return (
    <div class="gp-devices">
      <div class="gp-devices-row">
        <label class="gp-devices-label" for={inputId}>
          {GUITAR_TOOLS.input}
        </label>
        {/* The devices are listed after the list is drawn, and again as one
            is plugged in: each says itself whether it is the one in use. */}
        <select
          id={inputId}
          class="gp-devices-select"
          onChange={(e) => props.setInputDevice(e.currentTarget.value)}
        >
          <option value="" selected={props.inputDeviceId() === ''}>
            {GUITAR_TOOLS.systemDefault}
          </option>
          <For each={inputs()}>
            {(d, i) => (
              <option
                value={d.deviceId}
                selected={d.deviceId === props.inputDeviceId()}
              >
                {inputLabel(d, i())}
              </option>
            )}
          </For>
        </select>
      </div>

      <Show when={props.outputSupported}>
        <div class="gp-devices-row">
          <label class="gp-devices-label" for={outputId}>
            {GUITAR_TOOLS.output}
          </label>
          <select
            id={outputId}
            class="gp-devices-select"
            onChange={(e) => props.setOutputDevice(e.currentTarget.value)}
          >
            <option value="" selected={props.outputDeviceId() === ''}>
              {GUITAR_TOOLS.systemDefault}
            </option>
            <For each={outputs()}>
              {(d, i) => (
                <option
                  value={d.deviceId}
                  selected={d.deviceId === props.outputDeviceId()}
                >
                  {outputLabel(d, i())}
                </option>
              )}
            </For>
          </select>
        </div>
      </Show>

      <div class="gp-devices-row">
        <span class="gp-devices-label">{GUITAR_TOOLS.signal}</span>
        <div class="gp-devices-meter" title={GUITAR_TOOLS.levelTip}>
          <div
            class="gp-devices-meter-fill"
            style={{ width: `${Math.min(100, Math.round(level() * 250))}%` }}
          />
        </div>
      </div>

      <Show when={!hasLabels()}>
        <div class="gp-devices-hint">
          <span>{GUITAR_TOOLS.turnOnInput}</span>
          <button
            class="gp-btn"
            onClick={() => {
              props.startMic()
              window.setTimeout(() => void refresh(), 600)
            }}
          >
            {GUITAR_TOOLS.enableInput}
          </button>
        </div>
      </Show>
    </div>
  )
}
