// ============================================================
// MicrophoneScreen — the input, its level, its timing, its room
// ============================================================
//
// S6 step 8 (mock 7a to 7c). Which input is in use and in what format, a
// live peak, the latency with the day it was measured, the room-noise
// preset, auto-calibrate, and the latency wizard in a sheet. On the web
// these were two sections of the Practice tab and nothing said which input
// was in use.
//
// The microphone opens on arrival only on a phone that has granted it
// before (the Sing room's remembered grant); otherwise one tap asks, inside
// the moment of intent. Refused, the screen says so first and sends the
// singer to the one place that can change it; the latency stays, since it
// belongs to the input, not to the permission (7c). While the wizard's sheet
// is up the level check steps aside, so the wizard has the microphone and
// the speaker to itself.
//
// On a TV over AirPlay or HDMI, or on Bluetooth, the latency is the route's
// own once it is measured there (mic-latency-store.ts); until then the row
// shows the number the route borrows from the phone's own outputs and says
// it is not yet measured there, and the button offers to measure it.

import { onAppState, openAppSettings, } from '@irchiinnuss/mobile-runtime/platform'
import type { JSX } from 'solid-js'
import { createEffect, createSignal, on, onCleanup, onMount, Show, } from 'solid-js'
import { Sheet } from '@/components/mobile/Sheet'
import { autoCalibrateSensitivity } from '@/features/mic-feedback/auto-calibrate'
import { MicLatencyWizard } from '@/features/mic-feedback/MicLatencyWizard'
import { setSingMicGranted, singMicGranted, } from '@/features/sing-room/sing-room-settings'
import { deviceNoun } from '@/lib/device-noun'
import { withUnit } from '@/lib/i18n/format'
import { describeSensitivityPosition } from '@/lib/sensitivity-scale'
import { currentLatencyRoute, LATENCY_ROUTE_NAMES, micLatencyMeasuredOnRoute, micLatencyMs, } from '@/stores/mic-latency-store'
import { sensitivityPosition } from '@/stores/settings-store'
import { ExternalIcon, MicIcon, TimerIcon, TuneIcon, WaveIcon } from '../icons'
import { pushScreen } from '../run-shell-store'
import { forgetLatencyMeasured, latencyMeasuredAt, measuredLine, recordLatencyMeasured, } from './latency-measured'
import { closeLatencySheet, latencySheetOpen, openLatencySheet, } from './latency-sheet'
import type { LevelCheck, LevelCheckState } from './level-check'
import { createLevelCheck, inputLine, peakLabel, peakText } from './level-check'
import { MICROPHONE } from './microphone.messages'
import { SettingsGroup, SettingsRow } from './SettingsList'

/** 7b's first paragraph: what the singer sees, and no one to blame. */
function latencyIntro(): string {
  return MICROPHONE.latencyIntro(deviceNoun())
}

/** The input card's line while nothing is open. */
function closedLine(state: LevelCheckState): string {
  switch (state) {
    case 'idle':
      return MICROPHONE.closedIdle
    case 'opening':
      return MICROPHONE.closedOpening
    case 'unavailable':
      return MICROPHONE.closedUnavailable
    default:
      return ''
  }
}

function InputCard(props: { check: LevelCheck }): JSX.Element {
  const live = (): boolean => props.check.state() === 'live'
  return (
    <div class="mp-set-card mp-mic__card" data-testid="mic-input">
      <p class="mp-mic__eyebrow">{MICROPHONE.input}</p>
      <div class="mp-mic__input">
        <MicIcon size={20} />
        <strong>{props.check.input()?.label ?? MICROPHONE.microphone}</strong>
        <Show when={live()}>
          <span class="mp-mic__chip">{MICROPHONE.inUse}</span>
        </Show>
      </div>
      <p class="mp-mic__meta">
        <Show
          when={live() ? props.check.input() : null}
          fallback={closedLine(props.check.state())}
        >
          {(facts) => inputLine(facts())}
        </Show>
      </p>
    </div>
  )
}

function LevelCard(props: {
  check: LevelCheck
  onOpen: () => void
}): JSX.Element {
  const closedAsk = (): string =>
    props.check.state() === 'unavailable'
      ? MICROPHONE.closedAskUnavailable
      : MICROPHONE.closedAsk

  return (
    <div class="mp-set-card mp-mic__card" data-testid="mic-level">
      <p class="mp-mic__eyebrow">{MICROPHONE.levelCheck}</p>
      <Show
        when={props.check.state() === 'live'}
        fallback={
          <div class="mp-mic__closed">
            <p class="mp-mic__ask">{closedAsk()}</p>
            <Show when={props.check.state() !== 'opening'}>
              <button
                type="button"
                class="mp-set-button mp-set-button--secondary mp-set-button--small"
                data-testid="mic-check-start"
                onClick={() => {
                  props.onOpen()
                }}
              >
                {props.check.state() === 'unavailable'
                  ? MICROPHONE.tryAgain
                  : MICROPHONE.checkLevel}
              </button>
            </Show>
          </div>
        }
      >
        <div class="mp-mic__row">
          <span class="mp-mic__ask">{MICROPHONE.sayAtSingingVolume}</span>
          <span class="mp-mic__peak">{peakText(props.check.peak())}</span>
        </div>
        <div
          class="mp-mic__meter"
          role="img"
          aria-label={peakLabel(props.check.peak())}
          data-testid="mic-meter"
        >
          <span
            class="mp-mic__fill"
            style={{ '--p': `${Math.round(props.check.level() * 100)}%` }}
          />
        </div>
      </Show>
    </div>
  )
}

/** A route with a delay of its own that has no number of its own yet, by name. */
function routeStillToMeasure(): string | null {
  const route = currentLatencyRoute()
  return route === null || micLatencyMeasuredOnRoute()
    ? null
    : LATENCY_ROUTE_NAMES[route]
}

/** The measure button's words: again, or for a route still to measure. */
function measureLabel(): string {
  const route = routeStillToMeasure()
  if (route !== null) return MICROPHONE.measureFor({ route })
  return micLatencyMs() > 0 ? MICROPHONE.measureAgain : MICROPHONE.measure
}

function LatencyRow(): JSX.Element {
  const measured = (): string | undefined => {
    if (micLatencyMs() === 0) return undefined
    const route = routeStillToMeasure()
    if (route !== null) return MICROPHONE.notYetMeasuredOn({ route })
    const at = latencyMeasuredAt()
    return at === null ? undefined : measuredLine(at)
  }
  return (
    <SettingsRow
      id="mic-latency"
      icon={<TimerIcon />}
      label={MICROPHONE.latency}
      sub={measured()}
      value={
        micLatencyMs() > 0
          ? withUnit(String(micLatencyMs()), 'ms')
          : MICROPHONE.notMeasured
      }
    />
  )
}

/** 7c: said first, with the one way to change it. */
function Refused(): JSX.Element {
  return (
    <>
      <div
        class="mp-set-note mp-set-note--warn"
        role="status"
        data-testid="mic-denied"
      >
        <MicIcon size={20} />
        <p>
          <strong>{MICROPHONE.refusedLead}</strong> {MICROPHONE.refusedRest}
        </p>
      </div>
      <button
        type="button"
        class="mp-set-button"
        data-testid="mic-open-settings"
        onClick={() => {
          void openAppSettings()
        }}
      >
        <ExternalIcon size={18} />
        {MICROPHONE.openSettings}
      </button>
      <SettingsGroup>
        <SettingsRow
          id="mic-input"
          icon={<MicIcon />}
          label={MICROPHONE.input}
          value={MICROPHONE.notAvailable}
        />
        <LatencyRow />
      </SettingsGroup>
    </>
  )
}

function LatencySheet(): JSX.Element {
  return (
    <Sheet
      isOpen={latencySheetOpen()}
      close={closeLatencySheet}
      ariaLabel={MICROPHONE.sheet}
    >
      <Show when={latencySheetOpen()}>
        <MicLatencyWizard
          class="mp-latency"
          intro={latencyIntro()}
          onClose={closeLatencySheet}
          onApplied={() => {
            recordLatencyMeasured()
          }}
          onCleared={forgetLatencyMeasured}
        />
      </Show>
    </Sheet>
  )
}

export function MicrophoneScreen(): JSX.Element {
  const check = createLevelCheck()
  const [calibrating, setCalibrating] = createSignal(false)
  let gone = false

  async function open(): Promise<void> {
    if (gone) return
    await check.start()
    // The Sing room's remembered grant is the same fact, so both surfaces
    // agree on whether to ask before opening.
    if (check.state() === 'live') setSingMicGranted(true)
    else if (check.state() === 'denied') setSingMicGranted(false)
  }

  async function calibrate(): Promise<void> {
    setCalibrating(true)
    try {
      await autoCalibrateSensitivity(() => check.rms())
    } finally {
      setCalibrating(false)
    }
  }

  onMount(() => {
    if (singMicGranted()) void open()
    // Back from the phone's Settings with access turned on: look again.
    onCleanup(
      onAppState((state) => {
        if (state === 'active' && check.state() === 'denied') void open()
      }),
    )
  })

  // The wizard needs the microphone and the speaker to itself.
  createEffect(
    on(
      latencySheetOpen,
      (up) => {
        if (up) check.stop()
        else if (singMicGranted()) void open()
      },
      { defer: true },
    ),
  )

  onCleanup(() => {
    gone = true
    check.stop()
    closeLatencySheet()
  })

  const live = (): boolean => check.state() === 'live'

  return (
    <div class="mp-set" data-testid="microphone-screen">
      <Show when={check.state() !== 'denied'} fallback={<Refused />}>
        <InputCard check={check} />
        <LevelCard
          check={check}
          onOpen={() => {
            void open()
          }}
        />
        <SettingsGroup>
          <LatencyRow />
          <SettingsRow
            id="mic-room-noise"
            icon={<WaveIcon />}
            label={MICROPHONE.roomNoise}
            value={describeSensitivityPosition(sensitivityPosition())}
            onPress={() => {
              pushScreen('room-noise')
            }}
          />
          <SettingsRow
            id="mic-auto-calibrate"
            icon={<TuneIcon />}
            label={MICROPHONE.autoCalibrate}
            sub={MICROPHONE.autoCalibrateLine}
            accessory={
              <button
                type="button"
                class="mp-set-button mp-set-button--secondary mp-set-button--small"
                aria-label={MICROPHONE.autoCalibrate}
                disabled={!live() || calibrating()}
                onClick={() => {
                  void calibrate()
                }}
              >
                {MICROPHONE.run}
              </button>
            }
          />
        </SettingsGroup>
        <button
          type="button"
          class="mp-set-button mp-set-button--secondary"
          data-testid="latency-measure"
          onClick={openLatencySheet}
        >
          {measureLabel()}
        </button>
      </Show>
      <LatencySheet />
    </div>
  )
}
