// ============================================================
// The Sing room in English, word for word
// ============================================================
//
// The words the Sing room builds with values, rendered or called with
// sample values and held to their whole English: the pitch pill quiet,
// flat and sharp, as shown and as a screen reader hears it; the key chip
// in each of the app's scales and in one the singer built; the song chip's
// name; the room visibility slider at each of its four stops; and the
// options sheet's rows that carry the tempo and the volume. Written before
// the English moved into messages, and left as it was by the move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { bpm, setBpm } from '@/stores'
import type { PitchResult } from '@/types'
import { keyChipLabel, noteChipSignal } from './hud-signals'
import { formatSingGlassValue, singGlassLabel } from './sing-glass'
import { SingRoomHud } from './SingRoomHud'
import { SingRoomOptions } from './SingRoomOptions'

afterEach(cleanup)

function pitch(cents: number): PitchResult {
  return {
    freq: 220,
    midi: 57,
    note: 'A3',
    noteName: 'A',
    targetMidi: 0,
    targetNote: '',
    cents,
    frequency: 220,
    clarity: 0.9,
    octave: 3,
  }
}

function hud(over: Partial<Parameters<typeof SingRoomHud>[0]> = {}): void {
  render(() => (
    <SingRoomHud
      note={() => noteChipSignal(pitch(2))}
      keyLabel={() => 'C major'}
      micState={() => 'listening'}
      micAction={() => 'mute'}
      songName={() => null}
      onOpenKey={vi.fn()}
      onToggleMic={vi.fn()}
      onOpenSong={vi.fn()}
      onOpenTakes={vi.fn()}
      {...over}
    />
  ))
}

describe('the pitch pill', () => {
  it('says how far sharp, shown and spoken', () => {
    const signal = noteChipSignal(pitch(40))
    expect(signal.cents).toBe('+40\u00a0cents')
    expect(signal.announce).toBe('A3, 40\u00a0cents sharp')
    hud({ note: () => signal })
    expect(
      screen.getByTestId('sing-note-chip').getAttribute('aria-label'),
    ).toBe('A3, +40\u00a0cents. A3, 40\u00a0cents sharp. Tap for your takes')
  })

  it('says how far flat, shown and spoken', () => {
    const signal = noteChipSignal(pitch(-23.6))
    expect(signal.cents).toBe('−24\u00a0cents')
    expect(signal.announce).toBe('A3, 24\u00a0cents flat')
    hud({ note: () => signal })
    expect(
      screen.getByTestId('sing-note-chip').getAttribute('aria-label'),
    ).toBe('A3, −24\u00a0cents. A3, 24\u00a0cents flat. Tap for your takes')
  })

  it('says No voice when nothing is heard, shown and spoken', () => {
    const signal = noteChipSignal(null)
    expect(signal.note).toBe('--')
    expect(signal.announce).toBe('No voice')
    hud({ note: () => signal })
    const pill = screen.getByTestId('sing-note-chip')
    expect(pill.getAttribute('aria-label')).toBe(
      '--, No voice. No voice. Tap for your takes',
    )
    expect(pill.textContent).toBe('--No voice')
  })

  it('says an octave the pitch did not give as nothing at all', () => {
    const signal = noteChipSignal({ ...pitch(0), octave: Number.NaN })
    expect(signal.announce).toBe('A, in tune')
  })
})

describe('the key chip', () => {
  it("names the key in each of the app's scales", () => {
    expect(keyChipLabel('C', 'major')).toBe('C major')
    expect(keyChipLabel('A', 'natural-minor')).toBe('A natural minor')
    expect(keyChipLabel('A', 'harmonic-minor')).toBe('A harmonic minor')
    expect(keyChipLabel('A', 'melodic-minor')).toBe('A melodic minor')
    expect(keyChipLabel('E', 'phrygian')).toBe('E phrygian')
    expect(keyChipLabel('F', 'lydian')).toBe('F lydian')
    expect(keyChipLabel('B', 'locrian')).toBe('B locrian')
    expect(keyChipLabel('G', 'pentatonic-major')).toBe('G pentatonic major')
    expect(keyChipLabel('E', 'pentatonic-minor')).toBe('E pentatonic minor')
    expect(keyChipLabel('A', 'blues')).toBe('A blues')
    expect(keyChipLabel('C', 'chromatic')).toBe('C chromatic')
    expect(keyChipLabel('D', 'dorian')).toBe('D dorian')
    expect(keyChipLabel('G', 'mixolydian')).toBe('G mixolydian')
    expect(keyChipLabel('Eb', 'major')).toBe('E♭ major')
    expect(keyChipLabel('C#', 'harmonic-minor')).toBe('C♯ harmonic minor')
  })

  it('names a scale the singer built by its own name, its hyphens as spaces', () => {
    expect(keyChipLabel('C', 'my-own-scale')).toBe('C my own scale')
    expect(keyChipLabel('D', 'custom')).toBe('D custom')
  })

  it('says the key in the chip and in its name', () => {
    hud({ keyLabel: () => keyChipLabel('Bb', 'mixolydian') })
    const chip = screen.getByTestId('sing-key-chip')
    expect(chip.textContent).toBe('B♭ mixolydian')
    expect(chip.getAttribute('aria-label')).toBe(
      'Key: B♭ mixolydian. Tap to change it',
    )
  })
})

describe('the song chip', () => {
  it('names the melody, and what a tap does', () => {
    hud({ songName: () => 'Twinkle' })
    expect(
      screen.getByTestId('sing-song-chip').getAttribute('aria-label'),
    ).toBe('Melody: Twinkle. Tap for what to do with it')
  })
})

describe('the room visibility slider', () => {
  it('says each of its four stops, and the room shown in percent', () => {
    expect(singGlassLabel(0)).toBe('Focused')
    expect(formatSingGlassValue(0)).toBe('Focused · 0% room visibility')
    expect(formatSingGlassValue(0.3)).toBe('Soft · 30% room visibility')
    expect(formatSingGlassValue(0.65)).toBe('Clear · 65% room visibility')
    expect(formatSingGlassValue(1)).toBe('Open · 100% room visibility')
    expect(formatSingGlassValue(Number.NaN)).toBe('Clear · 50% room visibility')
  })
})

describe('the options sheet', () => {
  const before = bpm()

  afterEach(() => {
    setBpm(before)
  })

  function options(): void {
    const none = (): undefined => undefined
    render(() => (
      <SingRoomOptions
        isOpen
        close={none}
        songName={() => 'Scales'}
        onOpenSong={none}
        onChangeKey={none}
        onChangeScale={none}
        onOctaveShift={none}
        speed={() => 1}
        onSpeedChange={none}
        volume={() => 65}
        onVolumeChange={none}
        metronomeEnabled={() => true}
        onMetronomeToggle={none}
        onAutoCalibrate={none}
        micOnArrival={() => false}
        onMicOnArrivalChange={none}
        perNoteBurn={() => false}
        onPerNoteBurnChange={none}
        onSessionSkip={none}
        onSessionEnd={none}
        onOpenExercises={none}
      />
    ))
  }

  /** Each row's label, as the sheet draws them, top to bottom. */
  function rowLabels(): string[] {
    return [...document.querySelectorAll('label > span:first-child')].map(
      (span) => span.textContent ?? '',
    )
  }

  it('names the tempo and the melody volume in their rows', () => {
    setBpm(132)
    options()
    const labels = rowLabels()
    expect(labels).toContain('Tempo 132 BPM')
    expect(labels).toContain('Melody volume 65%')
    expect(labels).toContain('Metronome (132 bpm)')
  })
})
