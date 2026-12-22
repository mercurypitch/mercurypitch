// ============================================================
// The 3D tab's bar and score card in English, word for word
// ============================================================
//
// What the Guitar page's 3D view writes over its canvas, held to its whole
// English in a native build: the bar in both of its docks, at rest and while
// a tab plays, the panel of the practice loop, and the card a finished run
// ends on, at each of its grades. Written before the English moved into
// messages, and left as it was by the move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import { saidIn } from '@/tests/helpers/said-in'
import { controlsAt } from '../tab-3d.fixture'
import type { Tab3DControls } from './Tab3DHud'
import { Tab3DHud } from './Tab3DHud'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
// An Android web view, which can ask for a keyboard.
vi.mock('@/lib/web-midi', () => ({ webMidiAvailable: () => true }))

/** What a button that shows a symbol says: its name, and the same as a tip. */
const button = (word: string): string[] => [`name: ${word}`, `tip: ${word}`]

/** A switch of the bar: its word as a tip, and on its face. */
const toggle = (word: string): string[] => [`tip: ${word}`, word]

const GRIP = [
  'name: Move control bar',
  'tip: Drag to move (top/bottom) · click to flip',
]

/** The bar's controls, from Play on, as they stand at rest. */
const RAIL = [
  ...button('Play'),
  'Speed',
  ...button('Down'),
  '1.00×',
  ...button('Up'),
  '0.50×',
  '0.75×',
  '1.00×',
  'Transpose',
  ...button('Octave down'),
  ...button('Down'),
  '0',
  ...button('Up'),
  ...button('Octave up'),
  ...toggle('Names'),
  ...toggle('Neck'),
  ...toggle('Axes'),
  ...toggle('Loop'),
  ...toggle('Mic'),
  ...toggle('MIDI'),
  ...toggle('Signal'),
]

function hud(over: Partial<Tab3DControls> = {}): HTMLElement {
  return render(() => <Tab3DHud controls={controlsAt(over)} />).container
}

/** What the part of the bar with `className` says. */
const part = (root: Element, className: string): string[] =>
  saidIn(root.querySelector(`.${className}`)!)

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe("the 3D tab's bar in English", () => {
  it('names the tab, and each control, at the bottom of the view', () => {
    expect(saidIn(hud())).toEqual([
      'Canon in D',
      'Bar',
      '1.1',
      'BPM',
      '96',
      ...GRIP,
      ...RAIL,
    ])
  })

  it('says the same at the top, once its grip is clicked', () => {
    const root = hud()
    const grip = screen.getByRole('button', { name: 'Move control bar' })
    fireEvent.pointerDown(grip)
    fireEvent.pointerUp(grip)

    expect(root.querySelector('.gp-hud-rail')).toBeNull()
    expect(part(root, 'gp-hud-bar--top')).toEqual([
      'Canon in D',
      'Bar',
      '1.1',
      'BPM',
      '96',
      ...GRIP,
      ...RAIL,
    ])
  })

  it('says a tab has no name', () => {
    expect(part(hud({ songName: () => '' }), 'gp-hud-status')[0]).toBe(
      'Untitled tab',
    )
  })

  it('counts a tab that plays: its bar, its shift, its score and the note heard', () => {
    const root = hud({
      gameState: () => 'playing',
      playheadBeat: () => 9.5,
      playbackRate: () => 0.75,
      transpose: () => 2,
      score: () => 340.6,
      combo: () => 4,
      detectedMidi: () => 64,
    })

    expect(part(root, 'gp-hud-status')).toEqual([
      'Canon in D',
      'Bar',
      '3.2',
      'BPM',
      '72',
      'Shift',
      '+2 st',
      'Score',
      '340',
      'Combo',
      '4×',
      'You',
      'E4',
    ])
    expect(part(root, 'gp-hud-rail').slice(2, 4)).toEqual(button('Pause'))
  })

  it('writes a shift down with its sign, and a single semitone alike', () => {
    expect(
      part(hud({ transpose: () => -1 }), 'gp-hud-status').slice(-2),
    ).toEqual(['Shift', '-1 st'])
  })

  it.each([
    [false, 'Start loop'],
    [true, 'Exit loop'],
  ])('names the practice loop, on: %s', (on, last) => {
    const root = hud({ loopEnabled: () => on })
    fireEvent.click(screen.getByTitle('Loop'))
    const steps = (value: string): string[] => [
      ...button('Down'),
      value,
      ...button('Up'),
    ]

    expect(part(root, 'gp-hud-loop')).toEqual([
      'A',
      ...steps('4'),
      ...button('Set to playhead'),
      'B',
      ...steps('12'),
      ...button('Set to playhead'),
      ...toggle('Ramp'),
      'From',
      ...steps('0.50×'),
      'Step',
      ...steps('0.05×'),
      last,
    ])
  })
})

describe("the 3D tab's score card in English", () => {
  /** The card of a run that hit `hit` of a hundred notes. */
  const card = (hit: number, over: Partial<Tab3DControls> = {}): string[] =>
    part(
      hud({
        gameState: () => 'finished',
        score: () => hit * 100,
        totalNotes: () => 100,
        maxCombo: () => 12,
        ...over,
      }),
      'gp-tab3d-score',
    )

  it.each([
    [90, 'Pitch perfect!'],
    [89, 'Excellent!'],
    [80, 'Excellent!'],
    [79, 'Good!'],
    [65, 'Good!'],
    [64, 'Okay!'],
    [50, 'Okay!'],
    [49, 'Keep practicing!'],
  ])('grades a run at %i percent', (hit, grade) => {
    expect(card(hit)).toEqual([
      'name: Session score',
      'Complete',
      `${hit}%`,
      grade,
      '100 notes · 12× combo',
      'Play again',
      'Dismiss',
    ])
  })

  it('lists the runs before it, once there is one', () => {
    expect(card(90, { recentScores: () => [90, 72, 41] })).toEqual([
      'name: Session score',
      'Complete',
      '90%',
      'Pitch perfect!',
      '100 notes · 12× combo',
      '72%',
      '41%',
      'Play again',
      'Dismiss',
    ])
  })

  it('counts one note as it counts a hundred, and none', () => {
    const facts = (notes: number): string | undefined =>
      card(0, { totalNotes: () => notes, maxCombo: () => 1 }).find((line) =>
        line.includes('combo'),
      )

    const one = facts(1)
    cleanup()

    expect([one, facts(0)]).toEqual([
      '1 notes · 1× combo',
      '0 notes · 1× combo',
    ])
  })
})
