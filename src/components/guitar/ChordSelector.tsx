import type { Component } from 'solid-js'
import { createMemo, For } from 'solid-js'
import { NOTE_NAMES } from '@/lib/note-utils'
import { SCALE_DEFINITIONS } from '@/lib/scale-data'
import { GUITAR_MODES } from './guitar-modes.messages'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

/** A chord of the key: what it is, by its id in CHORD_TYPES, and where. */
interface DiatonicChord {
  value: 'maj' | 'min' | 'dim' | 'aug'
  degree: string
  root: string
}

export interface ChordSelectorProps {
  selectedKey: () => string
  selectedScale: () => string
  selectedChord: () => string | null
  onChordChange: (chord: string | null) => void
}

export const ChordSelector: Component<ChordSelectorProps> = (props) => {
  const diatonicChords = createMemo(() => {
    const keyIdx = NOTE_NAMES.indexOf(props.selectedKey())
    if (keyIdx === -1) return []
    const scale = SCALE_DEFINITIONS[props.selectedScale()]
    if (scale === undefined) return []

    const degs = scale.degrees
    const chords: DiatonicChord[] = []

    // Build triads from the scale — use up to 7 degrees for diatonic harmony
    const n = Math.min(degs.length, 7)
    for (let i = 0; i < n; i++) {
      const root = (keyIdx + degs[i]) % 12
      const rootName = NOTE_NAMES[root]

      // Build triad: root, third (i+2), fifth (i+4) — wrap within the scale
      const thirdDeg = degs[(i + 2) % degs.length]
      const fifthDeg = degs[(i + 4) % degs.length]
      const third = (keyIdx + thirdDeg) % 12
      const fifth = (keyIdx + fifthDeg) % 12

      const thirdInterval = (third - root + 12) % 12
      const fifthInterval = (fifth - root + 12) % 12
      let quality: DiatonicChord['value'] = 'maj'
      if (fifthInterval === 6) quality = 'dim'
      else if (thirdInterval === 3) quality = 'min'
      else if (thirdInterval === 4 && fifthInterval === 8) quality = 'aug'

      chords.push({ value: quality, degree: ROMAN[i], root: rootName })
    }

    return chords
  })

  return (
    <div class="gp-key-scale-group">
      <label class="gp-key-scale-label">{GUITAR_MODES.chord}</label>
      <select
        class="gp-key-scale-select gp-chord-select"
        value={props.selectedChord() ?? ''}
        onChange={(e) => {
          const v = e.currentTarget.value
          props.onChordChange(v || null)
        }}
      >
        <option value="">{GUITAR_MODES.noChord}</option>
        <For each={diatonicChords()}>
          {(c) => (
            <option value={c.value}>
              {GUITAR_MODES.chordChoice(c.value, {
                degree: c.degree,
                root: c.root,
              })}
            </option>
          )}
        </For>
      </select>
    </div>
  )
}
