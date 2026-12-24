// ============================================================
// PianoControlBar — bespoke glass control bar for the Piano (falling-notes)
// tab, in the shared Singing-style. Sits inside a ControlOverlay on the
// falling-notes canvas. Primary cluster: mic, transport, play-mode (once /
// repeat), cycles, MIDI, note-labels. Collapsible "more": tempo, volume,
// speed, zoom. A controlled/presentational component — all state is threaded
// in by PianoPage from the falling-notes controller.
// ============================================================

import type { Component } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import { MicButton } from '@/components'
import styles from '@/components/shared/control-bar/control-bar.module.css'
import { IconClock, IconLabels, IconMidi, IconOnce, IconPause, IconPlay, IconRepeat, IconSpeed, IconStop, IconVolume, IconZoomIn, IconZoomOut, } from '@/components/shared/control-bar/icons'
import { INSTRUMENT_BAR } from '@/components/shared/control-bar/instrument-bar.messages'
import { LoopControls } from '@/components/shared/control-bar/LoopControls'
import { NumberStepper } from '@/components/shared/control-bar/NumberStepper'
import { SafeSelect } from '@/components/shared/SafeSelect'
import type { WebMidiInputDevice } from '@/features/piano/input/web-midi-input-port'
import { PLAYBACK_MODE_ONCE, PLAYBACK_MODE_REPEAT, } from '@/features/tabs/constants'
import { formatPlain, percentSign } from '@/lib/i18n/format'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { webMidiAvailable } from '@/lib/web-midi'
import type { PlaybackMode } from '@/types'
import { SlidersHorizontal } from '../icons'

interface PianoControlBarProps {
  isPlaying: () => boolean
  isPaused: () => boolean
  onPlay: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
  playMode: () => PlaybackMode
  playModeChange: (mode: PlaybackMode) => void
  practiceCycles: () => number
  onCyclesChange: (cycles: number) => void
  currentCycle: () => number
  isCountingIn: () => boolean
  countInBeat: () => number
  volume: () => number
  onVolumeChange: (vol: number) => void
  speed: () => number
  onSpeedChange: (speed: number) => void
  bpm: () => number
  onBpmChange: (bpm: number) => void
  micActive: () => boolean
  onMicToggle: () => void
  midiConnected: () => boolean
  onMidiToggle: () => void
  midiDevices: () => readonly WebMidiInputDevice[]
  selectedMidiInputId: () => string | null
  onMidiDeviceChange: (inputId: string | null) => void
  showNoteLabels: () => boolean
  onToggleNoteLabels: () => void
  zoomPercent: () => number
  onZoomIn: () => void
  onZoomOut: () => void
  // A-B Loop
  loopEnabled: () => boolean
  loopA: () => number
  loopB: () => number
  onSetLoopA: () => void
  onSetLoopB: () => void
  onToggleLoop: () => void
  onClearLoop: () => void
}

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]

export const PianoControlBar: Component<PianoControlBarProps> = (props) => {
  const [pinned, setPinned] = createSignal(false)
  const stopped = () => !props.isPlaying() && !props.isPaused()
  /** What the extra controls' button does next. */
  const moreName = (): string =>
    pinned() ? INSTRUMENT_BAR.hideExtraControls : INSTRUMENT_BAR.moreControls

  return (
    <div class={styles.bar} data-testid="piano-control-bar">
      <MicButton
        active={props.micActive()}
        onClick={props.onMicToggle}
        disabled={false}
      />

      {/* Transport */}
      <div class={styles.transport}>
        <Show when={stopped()}>
          <button
            type="button"
            class={`${styles.hero} ${styles.heroPlay}`}
            data-testid="play-btn"
            title={INSTRUMENT_BAR.play}
            aria-label={INSTRUMENT_BAR.play}
            onClick={() => void props.onPlay()}
          >
            <IconPlay />
          </button>
        </Show>
        <Show when={props.isPlaying()}>
          <button
            type="button"
            class={styles.hero}
            data-testid="pause-btn"
            title={INSTRUMENT_BAR.pause}
            aria-label={INSTRUMENT_BAR.pause}
            onClick={() => void props.onPause()}
          >
            <IconPause />
          </button>
        </Show>
        <Show when={props.isPaused()}>
          <button
            type="button"
            class={`${styles.hero} ${styles.heroPlay}`}
            data-testid="resume-btn"
            title={INSTRUMENT_BAR.resume}
            aria-label={INSTRUMENT_BAR.resume}
            onClick={() => void props.onResume()}
          >
            <IconPlay />
          </button>
        </Show>
        <button
          type="button"
          class={`${styles.btn} ${styles.stop}`}
          classList={{ [styles.btnDisabled]: stopped() }}
          data-testid="stop-btn"
          title={INSTRUMENT_BAR.stop}
          aria-label={INSTRUMENT_BAR.stop}
          disabled={stopped()}
          onClick={() => void props.onStop()}
        >
          <IconStop />
        </button>
      </div>

      {/* Play mode (once / repeat) */}
      {/* A radiogroup rather than a group of plain buttons: which mode is
          armed was carried by a tint, so nothing announced it and nothing
          confirmed a change. */}
      <div
        class={styles.segment}
        role="radiogroup"
        aria-label={INSTRUMENT_BAR.playMode}
      >
        <button
          type="button"
          id="btn-once"
          data-testid="btn-once"
          role="radio"
          aria-checked={props.playMode() === PLAYBACK_MODE_ONCE}
          class={styles.segBtn}
          classList={{
            [styles.active]: props.playMode() === PLAYBACK_MODE_ONCE,
          }}
          title={INSTRUMENT_BAR.playOnce}
          aria-label={INSTRUMENT_BAR.playOnce}
          onClick={() => props.playModeChange(PLAYBACK_MODE_ONCE)}
        >
          <IconOnce />
        </button>
        <button
          type="button"
          id="btn-repeat"
          data-testid="btn-repeat"
          role="radio"
          aria-checked={props.playMode() === PLAYBACK_MODE_REPEAT}
          class={styles.segBtn}
          classList={{
            [styles.active]: props.playMode() === PLAYBACK_MODE_REPEAT,
          }}
          title={INSTRUMENT_BAR.repeatLoop}
          aria-label={INSTRUMENT_BAR.repeatLoop}
          onClick={() => props.playModeChange(PLAYBACK_MODE_REPEAT)}
        >
          <IconRepeat />
        </button>
      </div>

      {/* Cycles — repeat mode only */}
      <Show when={props.playMode() === PLAYBACK_MODE_REPEAT}>
        <div class={styles.cyclesGroup}>
          <div class={styles.numWrap}>
            <input
              id="cycles"
              class={styles.cyclesInput}
              type="number"
              min="2"
              max="100"
              value={props.practiceCycles()}
              aria-label={INSTRUMENT_BAR.repeatCycles}
              onInput={(e) =>
                props.onCyclesChange(
                  Math.max(
                    2,
                    Math.min(100, Number(e.currentTarget.value) || 2),
                  ),
                )
              }
            />
            <NumberStepper
              value={props.practiceCycles}
              min={2}
              max={100}
              onChange={props.onCyclesChange}
            />
          </div>
          <span
            class={styles.cyclesProgress}
            data-testid="cycle-progress-value"
          >
            {props.currentCycle()}/{props.practiceCycles()}
          </span>
        </div>
      </Show>

      {/* MIDI + note-labels toggles. A MIDI keyboard reaches the page
          through Web MIDI, which the iPad's web view does not have: a native
          build draws the MIDI button only where the web view can ask for a
          keyboard (src/lib/web-midi.ts), as the phone's options sheet does.
          The web draws it in every browser. */}
      {IS_NATIVE_BUILD && !webMidiAvailable() ? null : (
        <button
          type="button"
          class={styles.btn}
          classList={{ [styles.active]: props.midiConnected() }}
          aria-pressed={props.midiConnected()}
          title={
            props.midiConnected()
              ? INSTRUMENT_BAR.disconnectMidi
              : INSTRUMENT_BAR.connectMidi
          }
          aria-label={INSTRUMENT_BAR.toggleMidi}
          onClick={() => props.onMidiToggle()}
        >
          <IconMidi />
        </button>
      )}
      <button
        type="button"
        class={styles.btn}
        classList={{ [styles.active]: props.showNoteLabels() }}
        aria-pressed={props.showNoteLabels()}
        title={INSTRUMENT_BAR.toggleNoteLabels}
        aria-label={INSTRUMENT_BAR.toggleNoteLabels}
        onClick={() => props.onToggleNoteLabels()}
      >
        <IconLabels />
      </button>

      {/* A-B Loop controls */}
      <LoopControls
        loopEnabled={props.loopEnabled}
        loopA={props.loopA}
        loopB={props.loopB}
        onSetLoopA={props.onSetLoopA}
        onSetLoopB={props.onSetLoopB}
        onToggleLoop={props.onToggleLoop}
        onClearLoop={props.onClearLoop}
      />

      {/* Count-in badge */}
      <Show when={props.isCountingIn()}>
        <div id="countin-display" class={styles.countin}>
          {props.countInBeat()}
        </div>
      </Show>

      {/* Expand group — tempo / volume / speed / zoom */}
      <div class={styles.moreWrap} classList={{ [styles.pinned]: pinned() }}>
        <button
          type="button"
          class={styles.btn}
          classList={{ [styles.active]: pinned() }}
          data-testid="piano-more-toggle"
          title={moreName()}
          aria-label={moreName()}
          aria-expanded={pinned()}
          onClick={() => setPinned((v) => !v)}
        >
          <SlidersHorizontal />
        </button>

        <div class={styles.moreGroup}>
          <Show when={props.midiDevices().length > 0}>
            <div class={styles.field}>
              <IconMidi />
              <SafeSelect
                id="piano-midi-input-select"
                class={styles.select}
                value={props.selectedMidiInputId() ?? ''}
                aria-label={INSTRUMENT_BAR.midiDevice}
                onChange={(event) =>
                  props.onMidiDeviceChange(event.currentTarget.value || null)
                }
              >
                <option value="">{INSTRUMENT_BAR.noMidiInput}</option>
                <For each={props.midiDevices()}>
                  {(device) => <option value={device.id}>{device.name}</option>}
                </For>
              </SafeSelect>
            </div>
          </Show>

          {/* Tempo */}
          <div class={styles.field} data-testid="tempo-group">
            <IconClock />
            <div class={styles.numWrap}>
              <input
                id="bpm-input"
                class={styles.numInput}
                type="number"
                min="40"
                max="280"
                value={props.bpm()}
                aria-label={INSTRUMENT_BAR.bpm}
                onInput={(e) =>
                  props.onBpmChange(
                    Math.max(
                      40,
                      Math.min(280, Number(e.currentTarget.value) || 40),
                    ),
                  )
                }
              />
              <NumberStepper
                value={props.bpm}
                min={40}
                max={280}
                onChange={props.onBpmChange}
              />
            </div>
            <input
              id="tempo"
              class={styles.slider}
              type="range"
              min="40"
              max="280"
              value={props.bpm()}
              aria-label={INSTRUMENT_BAR.bpmSlider}
              onInput={(e) => props.onBpmChange(Number(e.currentTarget.value))}
            />
          </div>

          {/* Volume */}
          <div class={styles.field}>
            <IconVolume />
            <input
              id="volume"
              class={styles.slider}
              type="range"
              min="0"
              max="80"
              value={props.volume()}
              aria-label={INSTRUMENT_BAR.volume}
              onInput={(e) =>
                props.onVolumeChange(Number(e.currentTarget.value))
              }
            />
          </div>

          {/* Speed */}
          <div class={styles.field}>
            <IconSpeed />
            <SafeSelect
              id="speed-select"
              class={styles.select}
              value={props.speed().toString()}
              aria-label={INSTRUMENT_BAR.playbackSpeed}
              onChange={(e) =>
                props.onSpeedChange(parseFloat(e.currentTarget.value))
              }
            >
              <For each={SPEEDS}>
                {(s) => <option value={s.toString()}>{formatPlain(s)}x</option>}
              </For>
            </SafeSelect>
          </div>

          {/* Zoom */}
          <div class={styles.field}>
            <button
              type="button"
              class={styles.btn}
              title={INSTRUMENT_BAR.zoomOut}
              aria-label={INSTRUMENT_BAR.zoomOut}
              onClick={() => props.onZoomOut()}
            >
              <IconZoomOut />
            </button>
            <span class={styles.cyclesProgress}>
              {props.zoomPercent()}
              {percentSign()}
            </span>
            <button
              type="button"
              class={styles.btn}
              title={INSTRUMENT_BAR.zoomIn}
              aria-label={INSTRUMENT_BAR.zoomIn}
              onClick={() => props.onZoomIn()}
            >
              <IconZoomIn />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
