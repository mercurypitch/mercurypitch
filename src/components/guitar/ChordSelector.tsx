import type { Component } from 'solid-js'
import { createMemo, createUniqueId, Index } from 'solid-js'
import { keyChords } from '@/lib/guitar/key-chords'
import { GUITAR_MODES } from './guitar-modes.messages'

export interface ChordSelectorProps {
  selectedKey: () => string
  selectedScale: () => string
  /** The degree picked, "IV", or none. */
  chordDegree: () => string | null
  onDegreeChange: (degree: string | null) => void
}

export const ChordSelector: Component<ChordSelectorProps> = (props) => {
  const chordId = createUniqueId()
  const chords = createMemo(() =>
    keyChords(props.selectedKey(), props.selectedScale()),
  )

  return (
    <div class="gp-key-scale-group">
      <label class="gp-key-scale-label" for={chordId}>
        {GUITAR_MODES.chord}
      </label>
      <select
        id={chordId}
        class="gp-key-scale-select gp-chord-select"
        onChange={(e) => {
          const v = e.currentTarget.value
          props.onDegreeChange(v || null)
        }}
      >
        <option value="">{GUITAR_MODES.noChord}</option>
        {/* The entries stay as the key changes, and each says itself whether
            it is the one picked: a list whose entries are made anew falls
            back on its first. */}
        <Index each={chords()}>
          {(chord) => (
            <option
              value={chord().degree}
              selected={chord().degree === props.chordDegree()}
            >
              {GUITAR_MODES.chordChoice(chord().quality, {
                degree: chord().degree,
                root: chord().root,
              })}
            </option>
          )}
        </Index>
      </select>
    </div>
  )
}
