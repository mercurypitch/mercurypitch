import type { Component } from 'solid-js'
import { createUniqueId, For } from 'solid-js'
import { GUITAR_MODES } from './guitar-modes.messages'

export type FretboardMode =
  | 'explore'
  | 'noteQuiz'
  | 'earTraining'
  | 'jam'
  | 'melodyTranscription'
  | 'callResponse'
  | 'cagedTrainer'
  | 'chordProgression'
  | 'singToFretboard'
  | 'transcriptionTrainer'
  | 'adaptiveJam'
  | 'tuner'
  | 'riffTracker'

const MODES: readonly FretboardMode[] = [
  'explore',
  'noteQuiz',
  'earTraining',
  'jam',
  'melodyTranscription',
  'callResponse',
  'cagedTrainer',
  'chordProgression',
  'singToFretboard',
  'transcriptionTrainer',
  'adaptiveJam',
  'tuner',
  'riffTracker',
]

export interface GuitarFretboardModeTabsProps {
  activeMode: () => FretboardMode
  onModeChange: (mode: FretboardMode) => void
}

export const GuitarFretboardModeTabs: Component<
  GuitarFretboardModeTabsProps
> = (props) => {
  const modeId = createUniqueId()

  return (
    <div class="gp-key-scale-group" data-tour="guitar.mode-select">
      <label class="gp-key-scale-label" for={modeId}>
        {GUITAR_MODES.mode}
      </label>
      <select
        id={modeId}
        class="gp-key-scale-select"
        value={props.activeMode()}
        onChange={(e) =>
          props.onModeChange(e.currentTarget.value as FretboardMode)
        }
      >
        <For each={MODES}>
          {(m) => <option value={m}>{GUITAR_MODES.modeName(m)}</option>}
        </For>
      </select>
    </div>
  )
}
