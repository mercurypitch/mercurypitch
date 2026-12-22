import type { Component } from 'solid-js'
import { For } from 'solid-js'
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
  return (
    <div class="gp-key-scale-group" data-tour="guitar.mode-select">
      <label class="gp-key-scale-label">{GUITAR_MODES.mode}</label>
      <select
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
