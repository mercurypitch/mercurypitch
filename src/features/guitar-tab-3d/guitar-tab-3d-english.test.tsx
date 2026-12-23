// ============================================================
// The 3D tab view in English, word for word
// ============================================================
//
// What the 3D view says around its canvas and draws on it, held to its whole
// English: its name and its keys for a screen reader, the dial that turns
// the camera, the monitor of the input, and the marks beside a bent string.
// Written before the English moved into messages, and left as it was by the
// move. The bar and the score card have pins of their own, beside them.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readableCanvas } from '@/components/falling-notes-canvas.fixture'
import type { GuitarTechnique } from '@/lib/guitar/guitar-notation'
import { saidIn } from '@/tests/helpers/said-in'
import type { GuitarTab3DViewProps } from './GuitarTab3DView'
import { GuitarTab3DView } from './GuitarTab3DView'
import { DEFAULT_CAMERA } from './renderer/camera'
import { VELVET_DISPLAY } from './renderer/TabRenderer'
import { controlsAt, judgedAs, marksDrawn, noteAt } from './tab-3d.fixture'
import { NavGizmo } from './ui/NavGizmo'
import type { Tab3DControls } from './ui/Tab3DHud'
import { Tab3DInputMonitor } from './ui/Tab3DInputMonitor'

beforeEach(() => {
  readableCanvas()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the 3D view in English', () => {
  const view = (over: Partial<GuitarTab3DViewProps> = {}): HTMLElement =>
    render(() => (
      <GuitarTab3DView
        fallingNotes={() => []}
        playheadBeat={() => 0}
        visibleBeatWindow={() => 8}
        showNoteLabels={() => true}
        showFretboard={() => true}
        isActive={() => true}
        showGizmo={() => false}
        {...over}
      />
    )).container

  it('names itself, its keys and its canvas for a screen reader', () => {
    expect(saidIn(view())).toEqual([
      'name: 3D performance view controls',
      'Use the arrow keys to orbit the view, Shift plus the arrow keys to pan, plus or minus to zoom, and R, zero, or Home to reset it.',
      'name: Interactive guitar tab fretboard',
      'An interactive guitar fretboard with notes approaching the play line.',
    ])
  })

  it('says what kind of control it is, and describes itself by its keys', () => {
    view()
    const group = screen.getByRole('group')

    expect(group).toHaveAttribute(
      'aria-roledescription',
      'interactive performance view',
    )
    expect(group).toHaveAccessibleDescription(
      'Use the arrow keys to orbit the view, Shift plus the arrow keys to pan, plus or minus to zoom, and R, zero, or Home to reset it.',
    )
  })

  it('leaves the canvas to the room that names it', () => {
    const said = saidIn(
      view({
        ariaLabel: () => 'Practice phrase fretboard',
        fallbackText: () => 'Four bars in E minor.',
      }),
    )

    expect(said.slice(-2)).toEqual([
      'name: Practice phrase fretboard',
      'Four bars in E minor.',
    ])
  })
})

describe('the dial that turns the camera, in English', () => {
  const nothing = (): void => undefined

  it('says what a drag does, and what each ball and button does', () => {
    const { container } = render(() => (
      <NavGizmo
        camera={() => DEFAULT_CAMERA}
        onOrbit={nothing}
        onPan={nothing}
        onZoom={nothing}
        onReset={nothing}
        onSnapAxis={nothing}
      />
    ))
    const [drag, ...rest] = saidIn(container)

    expect(drag).toBe('Drag to rotate')
    expect(rest.slice(0, -8).sort()).toEqual([
      'View along the X axis',
      'View along the Y axis',
      'View along the Z axis',
      'X',
      'Y',
      'Z',
    ])
    expect(rest.slice(-8)).toEqual([
      'name: Pan (drag the dial to move)',
      'tip: Pan (drag the dial to move)',
      'name: Zoom out',
      'tip: Zoom out',
      'name: Zoom in',
      'tip: Zoom in',
      'name: Reset view',
      'tip: Reset view',
    ])

    fireEvent.click(
      screen.getByRole('button', { name: 'Pan (drag the dial to move)' }),
    )
    expect(saidIn(container)[0]).toBe('Drag to pan')
  })
})

describe('the monitor of the input, in English', () => {
  const monitor = (over: Partial<Tab3DControls> = {}, note = true): string[] =>
    saidIn(
      render(() => (
        <Tab3DInputMonitor
          controls={controlsAt(over)}
          fallingNotes={() => (note ? [noteAt({ startBeat: 0 })] : [])}
          playheadBeat={() => 0}
          songBpm={() => 96}
        />
      )).container,
    )

  it('has a line for each thing it watches, with nothing heard or due', () => {
    expect(monitor({}, false)).toEqual([
      'name: Input signal monitor',
      'Input monitor',
      'keyboard',
      'You',
      '--',
      'Target',
      '--',
      'Match',
      '--',
    ])
  })

  it.each([
    ['mic', 64, 'E4 (64)', 'yes'],
    ['mic', 52, 'E3 (52)', 'yes'],
    ['midi', 52, 'E3 (52)', 'no'],
    ['keyboard', 65, 'F4 (65)', 'no'],
  ] as const)(
    'tells by the %s input whether note %i is the one due',
    (mode, midi, you, match) => {
      expect(
        monitor({ inputMode: () => mode, detectedMidi: () => midi }),
      ).toEqual([
        'name: Input signal monitor',
        'Input monitor',
        mode,
        'You',
        you,
        'Target',
        'E4 (64)',
        'Match',
        match,
      ])
    },
  )

  it.each(['perfect', 'great', 'good', 'miss'] as const)(
    'says how the last note was judged: %s',
    (timing) => {
      const said = monitor({
        hitResults: () => [judgedAs('good'), judgedAs(timing)],
      })

      expect(said.slice(-2)).toEqual(['Last', timing])
    },
  )
})

describe('what the canvas writes beside a note, in English', () => {
  /** The bend's mark: the canvas's one run of text drawn from its left, the
   *  ends of the loop aside. */
  const bend = (
    bendType: Extract<GuitarTechnique, { kind: 'bend' }>['bendType'],
    semitones: number,
  ): unknown[] =>
    marksDrawn([{ kind: 'bend', bendType, semitones }])
      .filter((run) => run.align === 'left' && !/^[AB]$/u.test(run.text))
      .map(({ text, font }) => [text, font])

  it.each([
    ['bend', 0.5, '¼'],
    ['bend', 1, '½'],
    ['bend', 2, 'full'],
    ['bend', 1.5, '1.5 st'],
    ['bend', 3, '3.0 st'],
    ['custom', 2, 'full'],
    ['bend-release', 2, 'full'],
    ['prebend', 2, 'pre full'],
    ['prebend-bend', 1, 'pre ½'],
    ['prebend-release', 3, 'pre 3.0 st'],
    ['release', 0.5, 'rel ¼'],
    ['release', 2, 'rel full'],
    ['release', 3, 'rel 3.0 st'],
    ['hold', 1, 'hold ½'],
    ['hold', 2, 'hold full'],
    ['hold', 1.5, 'hold 1.5 st'],
  ] as const)('writes a %s of %d semitones as %s', (kind, semitones, mark) => {
    expect(bend(kind, semitones)).toEqual([
      [mark, '700 9px ui-sans-serif, system-ui, sans-serif'],
    ])
  })

  it("writes the tablature's own signs, and no other word", () => {
    const signs = marksDrawn([
      { kind: 'hammer-on', toFret: 7, toNoteId: 'next' },
      { kind: 'pull-off', toFret: 7, toNoteId: 'next' },
      { kind: 'slide', slideType: 'legato', toFret: 7, toNoteId: 'next' },
      { kind: 'slide', slideType: 'pick-slide-up' },
      { kind: 'vibrato', width: 'wide' },
      { kind: 'palm-mute' },
      { kind: 'let-ring' },
    ])
      .map((run) => run.text)
      .filter((text) => !/^(?:\d+|[A-Ge]#?)$/u.test(text))

    expect(signs).toEqual(['H', 'P', 'SL', 'P.S.', 'PM', 'LR'])
  })

  it("marks the line with a word in the look of the website's Guitar Night alone", () => {
    const now = (display?: typeof VELVET_DISPLAY): string[] =>
      marksDrawn([], display)
        .map((run) => run.text)
        .filter((text) => text.length > 2)

    expect([now(), now(VELVET_DISPLAY)]).toEqual([[], ['NOW']])
  })
})
