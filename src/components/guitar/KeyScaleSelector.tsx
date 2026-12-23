import type { Component, JSXElement } from 'solid-js'
import { createUniqueId, For } from 'solid-js'
import { GUITAR_MODES } from './guitar-modes.messages'

const KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

const SCALES = [
  'major',
  'natural-minor',
  'harmonic-minor',
  'melodic-minor',
  'pentatonic-major',
  'pentatonic-minor',
  'blues',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'locrian',
  'chromatic',
] as const

export interface KeyScaleSelectorProps {
  selectedKey: () => string
  selectedScale: () => string
  onKeyChange: (key: string) => void
  onScaleChange: (scale: string) => void
  children?: JSXElement
}

export const KeyScaleSelector: Component<KeyScaleSelectorProps> = (props) => {
  const keyId = createUniqueId()
  const scaleId = createUniqueId()

  return (
    <div class="gp-key-scale-row">
      <div class="gp-key-scale-group">
        <label class="gp-key-scale-label" for={keyId}>
          {GUITAR_MODES.key}
        </label>
        <select
          id={keyId}
          class="gp-key-scale-select"
          value={props.selectedKey()}
          onChange={(e) => props.onKeyChange(e.currentTarget.value)}
        >
          <For each={KEYS}>{(k) => <option value={k}>{k}</option>}</For>
        </select>
      </div>
      <div class="gp-key-scale-group">
        <label class="gp-key-scale-label" for={scaleId}>
          {GUITAR_MODES.scale}
        </label>
        <select
          id={scaleId}
          class="gp-key-scale-select"
          value={props.selectedScale()}
          onChange={(e) => props.onScaleChange(e.currentTarget.value)}
        >
          <For each={SCALES}>
            {(s) => <option value={s}>{GUITAR_MODES.scaleName(s)}</option>}
          </For>
        </select>
      </div>
      {props.children}
    </div>
  )
}
