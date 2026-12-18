// ============================================================
// ThisPhoneScreen — a readout a singer can paste into a message
// ============================================================
//
// S6 step 9 (8a). The phone and the app (model, system, the version with
// its build, the graphics tier), then the sound (the audio rate, the audio
// session, the microphone's state), and one button that copies it all as a
// block. Until now the only readout was the Developer screen's, in test
// builds only. Nothing on it is personal: the phone's own name is never
// read.

import type { JSX } from 'solid-js'
import { createSignal, For, onCleanup, onMount } from 'solid-js'
import { singMicGranted } from '@/features/sing-room/sing-room-settings'
import { AppIcon, CopyIcon, GraphicsIcon, InfoIcon, MicIcon, PhoneIcon, SpeakerIcon, WaveIcon, } from '../icons'
import { copyText } from './copy-text'
import type { DeviceFacts } from './device-facts'
import { audioRate, audioSession, audioSessionLine, detailsText, graphicsTier, loadDeviceFacts, tierLabel, } from './device-facts'
import { knownInput } from './level-check'
import { SettingsGroup, SettingsRow } from './SettingsList'
import { THIS_PHONE } from './this-phone.messages'

interface Reading {
  id: string
  label: string
  icon: () => JSX.Element
  value: string
}

/** The microphone's state in a word: what the phone last said about it. */
function microphoneLine(): string {
  const heard = knownInput()
  if (heard === 'denied') return THIS_PHONE.microphoneOff
  if (heard !== null || singMicGranted()) return THIS_PHONE.microphoneAllowed
  return THIS_PHONE.microphoneNotAsked
}

function audioLine(): string {
  const rate = audioRate()
  return rate === null
    ? THIS_PHONE.audioFirstSound
    : `${Number((rate / 1000).toFixed(1))} kHz`
}

export function ThisPhoneScreen(): JSX.Element {
  const [facts, setFacts] = createSignal<DeviceFacts | null>(null)
  const [copied, setCopied] = createSignal(false)
  let copiedTimer: ReturnType<typeof setTimeout> | undefined
  let live = true
  onCleanup(() => {
    live = false
    clearTimeout(copiedTimer)
  })

  onMount(() => {
    void loadDeviceFacts().then((read) => {
      if (live) setFacts(read)
    })
  })

  const phone = (): Reading[] => [
    {
      id: 'phone-model',
      label: THIS_PHONE.model,
      icon: () => <PhoneIcon />,
      value: facts()?.model ?? THIS_PHONE.notAvailable,
    },
    {
      id: 'phone-system',
      label: THIS_PHONE.system,
      icon: () => <InfoIcon />,
      value: facts()?.system ?? THIS_PHONE.notAvailable,
    },
    {
      id: 'phone-app',
      label: THIS_PHONE.app,
      icon: () => <AppIcon />,
      value: facts()?.version ?? THIS_PHONE.notAvailable,
    },
    {
      id: 'phone-graphics',
      label: THIS_PHONE.graphics,
      icon: () => <GraphicsIcon />,
      value: tierLabel(graphicsTier()),
    },
  ]

  const sound = (): Reading[] => [
    {
      id: 'phone-audio',
      label: THIS_PHONE.audio,
      icon: () => <SpeakerIcon />,
      value: audioLine(),
    },
    {
      id: 'phone-session',
      label: THIS_PHONE.audioSession,
      icon: () => <WaveIcon />,
      value: audioSessionLine(audioSession()),
    },
    {
      id: 'phone-mic',
      label: THIS_PHONE.microphone,
      icon: () => <MicIcon />,
      value: microphoneLine(),
    },
  ]

  async function copy(): Promise<void> {
    const text = detailsText([...phone(), ...sound()])
    if (!(await copyText(text)) || !live) return
    setCopied(true)
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div class="mp-set" data-testid="this-phone-screen">
      <div class="mp-set__cols">
        <div class="mp-set__col">
          <SettingsGroup>
            <For each={phone()}>
              {(reading) => (
                <SettingsRow
                  id={reading.id}
                  icon={reading.icon()}
                  label={reading.label}
                  value={reading.value}
                />
              )}
            </For>
          </SettingsGroup>
        </div>
        <div class="mp-set__col">
          <SettingsGroup>
            <For each={sound()}>
              {(reading) => (
                <SettingsRow
                  id={reading.id}
                  icon={reading.icon()}
                  label={reading.label}
                  value={reading.value}
                />
              )}
            </For>
          </SettingsGroup>
          <button
            type="button"
            class="mp-set-button mp-set-button--secondary"
            data-testid="phone-copy"
            onClick={() => {
              void copy()
            }}
          >
            <CopyIcon size={18} />
            {copied() ? THIS_PHONE.copied : THIS_PHONE.copyDetails}
          </button>
          <p class="mp-set__caption mp-set__caption--center">
            {THIS_PHONE.pasteLine}
          </p>
        </div>
      </div>
    </div>
  )
}
