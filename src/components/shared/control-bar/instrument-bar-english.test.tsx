// ============================================================
// The Piano and Guitar control bars in English, word for word
// ============================================================
//
// Both bars show symbols, so what they say is each control's name and its
// tip, held here in the order they stand, in every state that changes one:
// at rest, playing, paused, with a MIDI keyboard connected, with the extra
// controls open, and in the Piano bar on repeat with its cycles, and with
// MIDI keyboards to choose from. Where both have a control, both say the
// same words. Written before the English moved into messages, and left as
// it was by the move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GuitarControlBar } from '@/components/guitar/GuitarControlBar'
import { PianoControlBar } from '@/components/piano/PianoControlBar'
import { saidIn } from '@/tests/helpers/said-in'
import type { GuitarBarProps, PianoBarProps } from './instrument-bar.fixture'
import { guitarBar, MIDI_KEYBOARDS, pianoBar } from './instrument-bar.fixture'

// The bars' first button is the app's microphone button, whose words are
// its own.
vi.mock('@/components', () => ({ MicButton: () => null }))

/** What the Piano bar says, from its first control to its last. */
const piano = (over: Partial<PianoBarProps> = {}): string[] =>
  saidIn(render(() => <PianoControlBar {...pianoBar(over)} />).container)

/** What the Guitar bar says, from its first control to its last. */
const guitar = (over: Partial<GuitarBarProps> = {}): string[] =>
  saidIn(render(() => <GuitarControlBar {...guitarBar(over)} />).container)

/** The bar's first lines, up to `last`: its transport comes first. */
const upTo = (lines: string[], last: string): string[] =>
  lines.slice(0, lines.indexOf(last) + 1)

/** The lines from `first` up to `last`, both included. */
const between = (lines: string[], first: string, last: string): string[] =>
  upTo(lines.slice(lines.indexOf(first)), last)

afterEach(cleanup)

describe("the Piano bar's English", () => {
  it('names every control at rest, with its tip', () => {
    expect(piano()).toEqual([
      'name: Play',
      'tip: Play',
      'name: Stop',
      'tip: Stop',
      'name: Play mode',
      'name: Play once',
      'tip: Play once',
      'name: Repeat loop',
      'tip: Repeat loop',
      'name: Toggle MIDI keyboard',
      'tip: Connect MIDI keyboard',
      'name: Toggle note labels',
      'tip: Toggle note labels',
      'name: Set loop start (A)',
      'tip: Set loop start (A)',
      'A',
      'name: Set loop end (B)',
      'tip: Set loop end (B)',
      'B',
      'name: More controls',
      'tip: More controls',
      'name: BPM',
      'name: Increase',
      'name: Decrease',
      'name: BPM slider',
      'name: Volume',
      'name: Playback speed',
      '0.25x',
      '0.5x',
      '0.75x',
      '1x',
      '1.25x',
      '1.5x',
      '2x',
      'name: Zoom out',
      'tip: Zoom out',
      '150%',
      'name: Zoom in',
      'tip: Zoom in',
    ])
  })

  it('offers to pause while it plays, and to go on while it is paused', () => {
    expect([
      upTo(piano({ isPlaying: () => true }), 'tip: Stop'),
      upTo(piano({ isPaused: () => true }), 'tip: Stop'),
    ]).toEqual([
      ['name: Pause', 'tip: Pause', 'name: Stop', 'tip: Stop'],
      ['name: Resume', 'tip: Resume', 'name: Stop', 'tip: Stop'],
    ])
  })

  it('shows its cycles on repeat, the one it is in of all', () => {
    expect(
      between(
        piano({ playMode: () => 'repeat' }),
        'name: Repeat cycles',
        'name: Toggle MIDI keyboard',
      ),
    ).toEqual([
      'name: Repeat cycles',
      'name: Increase',
      'name: Decrease',
      '2/4',
      'name: Toggle MIDI keyboard',
    ])
  })

  it('offers to let go of a MIDI keyboard that is connected', () => {
    expect(
      between(
        piano({ midiConnected: () => true }),
        'name: Toggle MIDI keyboard',
        'name: Toggle note labels',
      ),
    ).toEqual([
      'name: Toggle MIDI keyboard',
      'tip: Disconnect MIDI keyboard',
      'name: Toggle note labels',
    ])
  })

  it('lists the MIDI keyboards by their own names, after none of them', () => {
    expect(
      between(
        piano({ midiDevices: () => MIDI_KEYBOARDS }),
        'name: MIDI input device',
        'name: BPM',
      ),
    ).toEqual([
      'name: MIDI input device',
      'No MIDI input',
      'CASIO USB-MIDI',
      'Launchkey Mini',
      'name: BPM',
    ])
  })

  it('offers to hide the extra controls once they are open', () => {
    piano()
    const more = screen.getByTestId('piano-more-toggle')
    const closed = saidIn(more)

    fireEvent.click(more)

    expect([closed, saidIn(more)]).toEqual([
      ['name: More controls', 'tip: More controls'],
      ['name: Hide extra controls', 'tip: Hide extra controls'],
    ])
  })
})

describe("the Guitar bar's English", () => {
  it('names every control at rest, with its tip', () => {
    expect(guitar()).toEqual([
      'name: Play',
      'tip: Play',
      'name: Stop',
      'tip: Stop',
      'name: Toggle MIDI keyboard',
      'tip: Connect MIDI keyboard',
      'name: Toggle note labels',
      'tip: Toggle note labels',
      'name: Toggle your played notes',
      'tip: Toggle your played notes',
      'name: More controls',
      'tip: More controls',
      'name: BPM',
      'name: Increase',
      'name: Decrease',
      'name: BPM slider',
      'name: Volume',
    ])
  })

  it('offers to pause while it plays, and to go on while it is paused', () => {
    expect([
      upTo(guitar({ isPlaying: () => true }), 'tip: Stop'),
      upTo(guitar({ isPaused: () => true }), 'tip: Stop'),
    ]).toEqual([
      ['name: Pause', 'tip: Pause', 'name: Stop', 'tip: Stop'],
      ['name: Resume', 'tip: Resume', 'name: Stop', 'tip: Stop'],
    ])
  })

  it('offers to let go of a MIDI keyboard that is connected', () => {
    expect(
      between(
        guitar({ midiConnected: () => true }),
        'name: Toggle MIDI keyboard',
        'name: Toggle note labels',
      ),
    ).toEqual([
      'name: Toggle MIDI keyboard',
      'tip: Disconnect MIDI keyboard',
      'name: Toggle note labels',
    ])
  })

  it('offers to hide the extra controls once they are open', () => {
    guitar()
    const more = screen.getByTestId('guitar-more-toggle')
    const closed = saidIn(more)

    fireEvent.click(more)

    expect([closed, saidIn(more)]).toEqual([
      ['name: More controls', 'tip: More controls'],
      ['name: Hide extra controls', 'tip: Hide extra controls'],
    ])
  })
})
