// ============================================================
// MIDI track picker: the heading names the song being opened
// ============================================================

import { render, screen } from '@solidjs/testing-library'
import { describe, expect, it } from 'vitest'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { MidiTrackPickerModal } from './MidiTrackPickerModal'

describe('MidiTrackPickerModal heading', () => {
  it('reads "Choose Tracks: <song name>"', () => {
    const song = { name: 'Canon in D', tracks: [] } as unknown as SavedMidiSong
    render(() => (
      <MidiTrackPickerModal
        song={() => song}
        prefix="gp"
        radioName="score-track"
        pendingScoreId={() => ''}
        setPendingScoreId={() => undefined}
        pendingBackingIds={() => new Set<string>()}
        setPendingBackingIds={() => undefined}
        onApply={() => undefined}
        onClose={() => undefined}
      />
    ))

    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe(
      'Choose Tracks: Canon in D',
    )
  })
})
