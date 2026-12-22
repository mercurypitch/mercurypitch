// ============================================================
// DrumMachinePanel — interactive drum pattern editor
// ============================================================

import type { Component } from 'solid-js'
import { createEffect, createSignal, createUniqueId, For, onCleanup, untrack, } from 'solid-js'
import { INSTRUMENT_BAR } from '@/components/shared/control-bar/instrument-bar.messages'
import type { DrumMachine } from '@/lib/guitar/drum-machine'
import type { DrumPattern, DrumSound, PresetName, } from '@/lib/guitar/drum-machine'
import { DRUM_SOUNDS } from '@/lib/guitar/drum-machine'
import { GUITAR_TOOLS } from './guitar-tools.messages'

interface DrumMachinePanelProps {
  drumMachine: DrumMachine
}

/** The presets, in the order the list offers them. */
const PRESETS: readonly PresetName[] = [
  'basic-rock',
  'funk',
  'hip-hop',
  'jazz',
  'latin',
  'empty',
]

export const DrumMachinePanel: Component<DrumMachinePanelProps> = (props) => {
  const dm = untrack(() => props.drumMachine)
  const [preset, setPreset] = createSignal(dm.preset)
  const [pattern, setPattern] = createSignal<DrumPattern>(dm.pattern)
  const [bpm, setBpm] = createSignal(dm.bpm)
  const [playing, setPlaying] = createSignal(dm.playing)
  const [currentStep, setCurrentStep] = createSignal(dm.currentStep)
  const [volumes, setVolumes] = createSignal(dm.volumes)
  let unmounted = false

  // Each label names the list or the slider beside it.
  const presetId = createUniqueId()
  const bpmId = createUniqueId()
  const volumesId = createUniqueId()

  onCleanup(() => {
    unmounted = true
  })

  // Subscribe to drum machine state changes
  createEffect(() => {
    const drumMachine = props.drumMachine
    const unsub = drumMachine.onChange(() => {
      setPreset(drumMachine.preset)
      setPattern({ ...drumMachine.pattern })
      setPlaying(drumMachine.playing)
      setCurrentStep(drumMachine.currentStep)
      setBpm(drumMachine.bpm)
      setVolumes({ ...drumMachine.volumes })
    })
    onCleanup(() => {
      // The panel owns direct transport activation. Stop before dropping the
      // listener so view/mode teardown also cancels a pending audio resume.
      drumMachine.stop()
      unsub()
    })
  })

  const handleToggleStep = (sound: DrumSound, step: number) => {
    props.drumMachine.toggleStep(sound, step)
    setPattern({ ...props.drumMachine.pattern })
  }

  const handlePresetChange = (preset: PresetName) => {
    props.drumMachine.loadPreset(preset)
    setPattern({ ...props.drumMachine.pattern })
    setBpm(props.drumMachine.bpm)
  }

  const handleBpmChange = (value: number) => {
    props.drumMachine.setBpm(value)
    setBpm(value)
  }

  const handleVolumeChange = (sound: DrumSound, value: number) => {
    props.drumMachine.setVolume(sound, value)
    setVolumes({ ...props.drumMachine.volumes })
  }

  const handleClear = () => {
    props.drumMachine.clearPattern()
    setPattern({ ...props.drumMachine.pattern })
  }

  const runAfterInit = (
    action: (drumMachine: DrumMachine) => void | Promise<void>,
  ): void => {
    // Capture the prop while still in the click handler; the continuation runs
    // asynchronously after Web Audio has been initialized by this gesture.
    const drumMachine = props.drumMachine
    void drumMachine
      .init()
      .then(() => {
        if (!unmounted) return action(drumMachine)
      })
      .catch((err) => {
        console.error('[DrumMachinePanel] audio activation failed:', err)
      })
  }

  const handleTrigger = (sound: DrumSound) => {
    runAfterInit((drumMachine) => drumMachine.trigger(sound))
  }

  const handleTogglePlay = () => {
    if (props.drumMachine.playing) {
      props.drumMachine.stop()
    } else {
      runAfterInit((drumMachine) => drumMachine.start())
    }
  }

  return (
    <div class="drum-machine-panel">
      <div class="dm-header">
        <h3 class="dm-title">{GUITAR_TOOLS.drumMachine}</h3>
        <button class="dm-btn dm-btn-play" onClick={handleTogglePlay}>
          {playing() ? GUITAR_TOOLS.stop : GUITAR_TOOLS.play}
        </button>
        <div class="dm-status">
          {GUITAR_TOOLS.drumsAre(playing() ? 'playing' : 'stopped')}
        </div>
      </div>

      {/* Preset selector */}
      <div class="dm-control-row">
        <label class="dm-label" for={presetId}>
          {GUITAR_TOOLS.preset}
        </label>
        <select
          id={presetId}
          class="dm-select"
          value={preset()}
          onChange={(e) =>
            handlePresetChange(e.currentTarget.value as PresetName)
          }
        >
          <For each={PRESETS}>
            {(name) => (
              <option value={name}>{GUITAR_TOOLS.presetName(name)}</option>
            )}
          </For>
        </select>
        <button class="dm-btn dm-btn-clear" onClick={handleClear}>
          {GUITAR_TOOLS.clear}
        </button>
      </div>

      {/* BPM control */}
      <div class="dm-control-row">
        <label class="dm-label" for={bpmId}>
          {INSTRUMENT_BAR.bpm}
        </label>
        <input
          id={bpmId}
          type="range"
          class="dm-slider"
          min="40"
          max="300"
          step="1"
          value={bpm()}
          onInput={(e) => handleBpmChange(Number(e.currentTarget.value))}
        />
        <span class="dm-bpm-value">{bpm()}</span>
      </div>

      {/* Pattern grid */}
      <div class="dm-grid">
        <div class="dm-grid-header">
          <div class="dm-sound-col" />
          <For each={Array.from({ length: 16 }, (_, i) => i)}>
            {(step) => (
              <div
                class="dm-step-header"
                classList={{
                  'dm-beat-accent': step % 4 === 0,
                  'dm-step-current': step === currentStep(),
                }}
              >
                {step + 1}
              </div>
            )}
          </For>
        </div>
        <For each={DRUM_SOUNDS}>
          {(sound) => (
            <div class="dm-row">
              <div class="dm-sound-col">
                <button
                  class="dm-sound-trigger"
                  onClick={() => handleTrigger(sound)}
                  title={GUITAR_TOOLS.testDrum({
                    drum: GUITAR_TOOLS.drumName(sound),
                  })}
                >
                  {GUITAR_TOOLS.drumName(sound)}
                </button>
              </div>
              <For each={Array.from({ length: 16 }, (_, i) => i)}>
                {(step) => (
                  <button
                    class="dm-step"
                    classList={{
                      'dm-step-on': pattern()[sound]?.[step] ?? false,
                      'dm-beat-accent': step % 4 === 0,
                      'dm-step-current': step === currentStep(),
                    }}
                    onClick={() => handleToggleStep(sound, step)}
                    aria-pressed={pattern()[sound]?.[step] ?? false}
                    title={GUITAR_TOOLS.drumStep({
                      drum: GUITAR_TOOLS.drumName(sound),
                      n: step + 1,
                    })}
                  />
                )}
              </For>
            </div>
          )}
        </For>
      </div>

      {/* Volume controls */}
      <div class="dm-volume-section">
        <For each={DRUM_SOUNDS}>
          {(sound) => (
            <div class="dm-volume-row">
              <label class="dm-volume-label" for={`${volumesId}-${sound}`}>
                {GUITAR_TOOLS.drumName(sound)}
              </label>
              <input
                id={`${volumesId}-${sound}`}
                type="range"
                class="dm-volume-slider"
                min="0"
                max="1"
                step="0.05"
                value={volumes()[sound]}
                onInput={(e) =>
                  handleVolumeChange(sound, Number(e.currentTarget.value))
                }
              />
            </div>
          )}
        </For>
      </div>
    </div>
  )
}
