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
import { formatPlain, withUnit } from '@/lib/i18n/format'
import { AppIcon, CopyIcon, GraphicsIcon, InfoIcon, MicIcon, PhoneIcon, SpeakerIcon, WaveIcon, } from '../icons'
import { copyText } from './copy-text'
import type { DeviceFacts } from './device-facts'
import { audioRate, audioSession, audioSessionLine, detailsText, graphicsTier, loadDeviceFacts, tierLabel, } from './device-facts'
import { knownInput } from './level-check'
import { SettingsGroup, SettingsRow } from './SettingsList'
import type { ThisPhoneWords } from './this-phone.messages'
import { THIS_PHONE, THIS_PHONE_ENGLISH } from './this-phone.messages'

interface Reading {
  id: string
  label: string
  icon: () => JSX.Element
  value: string
}

/** The microphone's state in a word: what the phone last said about it. */
function microphoneLine(words: ThisPhoneWords): string {
  const heard = knownInput()
  if (heard === 'denied') return words.microphoneOff
  if (heard !== null || singMicGranted()) return words.microphoneAllowed
  return words.microphoneNotAsked
}

/** How a number and its unit are written: as the app does, or as a copy. */
type Figure = (value: number, unit: string) => string

function audioLine(words: ThisPhoneWords, figure: Figure): string {
  const rate = audioRate()
  return rate === null
    ? words.audioFirstSound
    : figure(Number((rate / 1000).toFixed(1)), 'kHz')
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

  const phone = (words: ThisPhoneWords): Reading[] => [
    {
      id: 'phone-model',
      label: words.model,
      icon: () => <PhoneIcon />,
      value: facts()?.model ?? words.notAvailable,
    },
    {
      id: 'phone-system',
      label: words.system,
      icon: () => <InfoIcon />,
      value: facts()?.system ?? words.notAvailable,
    },
    {
      id: 'phone-app',
      label: words.app,
      icon: () => <AppIcon />,
      value: facts()?.version ?? words.notAvailable,
    },
    {
      id: 'phone-graphics',
      label: words.graphics,
      icon: () => <GraphicsIcon />,
      value: tierLabel(graphicsTier(), words),
    },
  ]

  const sound = (words: ThisPhoneWords, figure: Figure): Reading[] => [
    {
      id: 'phone-audio',
      label: words.audio,
      icon: () => <SpeakerIcon />,
      value: audioLine(words, figure),
    },
    {
      id: 'phone-session',
      label: words.audioSession,
      icon: () => <WaveIcon />,
      value: audioSessionLine(audioSession(), words),
    },
    {
      id: 'phone-mic',
      label: words.microphone,
      icon: () => <MicIcon />,
      value: microphoneLine(words),
    },
  ]

  async function copy(): Promise<void> {
    // In English whatever the app's language: we are the ones who read it.
    const text = detailsText([
      ...phone(THIS_PHONE_ENGLISH),
      ...sound(THIS_PHONE_ENGLISH, (value, unit) => `${value} ${unit}`),
    ])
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
            <For each={phone(THIS_PHONE)}>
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
            <For
              each={sound(THIS_PHONE, (value, unit) =>
                withUnit(formatPlain(value), unit),
              )}
            >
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
