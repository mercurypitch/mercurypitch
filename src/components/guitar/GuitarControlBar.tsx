// ============================================================
// GuitarControlBar — bespoke glass control bar for the Guitar fretboard
// (non-3D) views, in the shared Singing-style. Placed in the panel via a
// static ControlOverlay (the 3D view keeps its own HUD controls). Controls:
// mic, transport, MIDI, note-labels, user-notes; collapsible tempo + volume.
// Controlled/presentational — all state threaded in by GuitarPage.
// ============================================================

import type { Component } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { MicButton } from '@/components'
import styles from '@/components/shared/control-bar/control-bar.module.css'
import { IconClock, IconLabels, IconMidi, IconNotes, IconPause, IconPlay, IconStop, IconVolume, } from '@/components/shared/control-bar/icons'
import { INSTRUMENT_BAR } from '@/components/shared/control-bar/instrument-bar.messages'
import { NumberStepper } from '@/components/shared/control-bar/NumberStepper'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { webMidiAvailable } from '@/lib/web-midi'
import { SlidersHorizontal } from '../icons'

interface GuitarControlBarProps {
  isPlaying: () => boolean
  isPaused: () => boolean
  onPlay: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
  isCountingIn: () => boolean
  countInBeat: () => number
  volume: () => number
  onVolumeChange: (vol: number) => void
  bpm: () => number
  onBpmChange: (bpm: number) => void
  micActive: () => boolean
  onMicToggle: () => void
  midiConnected: () => boolean
  onMidiToggle: () => void
  showNoteLabels: () => boolean
  onToggleNoteLabels: () => void
  showUserNotes: () => boolean
  onToggleUserNotes: () => void
}

export const GuitarControlBar: Component<GuitarControlBarProps> = (props) => {
  const [pinned, setPinned] = createSignal(false)
  const stopped = () => !props.isPlaying() && !props.isPaused()
  /** What the extra controls' button does next. */
  const moreName = (): string =>
    pinned() ? INSTRUMENT_BAR.hideExtraControls : INSTRUMENT_BAR.moreControls

  return (
    <div class={styles.bar} data-testid="guitar-control-bar">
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

      {/* MIDI + note-labels + user-notes toggles. A MIDI keyboard reaches
          the page through Web MIDI, which the iPad's web view does not have:
          a native build draws the MIDI button only where the web view can
          ask for a keyboard (src/lib/web-midi.ts), as the Piano tab does.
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
      <button
        type="button"
        class={styles.btn}
        classList={{ [styles.active]: props.showUserNotes() }}
        aria-pressed={props.showUserNotes()}
        title={INSTRUMENT_BAR.togglePlayedNotes}
        aria-label={INSTRUMENT_BAR.togglePlayedNotes}
        onClick={() => props.onToggleUserNotes()}
      >
        <IconNotes />
      </button>

      {/* Count-in badge */}
      <Show when={props.isCountingIn()}>
        <div id="countin-display" class={styles.countin}>
          {props.countInBeat()}
        </div>
      </Show>

      {/* Expand group — tempo / volume */}
      <div class={styles.moreWrap} classList={{ [styles.pinned]: pinned() }}>
        <button
          type="button"
          class={styles.btn}
          classList={{ [styles.active]: pinned() }}
          data-testid="guitar-more-toggle"
          title={moreName()}
          aria-label={moreName()}
          aria-expanded={pinned()}
          onClick={() => setPinned((v) => !v)}
        >
          <SlidersHorizontal />
        </button>

        <div class={styles.moreGroup}>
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
        </div>
      </div>
    </div>
  )
}
