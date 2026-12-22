// ── The Riff Tracker's panel, while a riff is played and scored ──────

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RiffTrackerState } from '@/features/guitar-practice/RiffTrackerState'
import { createRiffTracker } from '@/features/guitar-practice/RiffTrackerState'
import { GuitarRiffTracker } from './GuitarRiffTracker'
import styles from './GuitarRiffTracker.module.css'

const E4 = 64
const G4 = 67
const A4 = 69

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** The panel, and the riff it shows. */
function panel(): { riff: RiffTrackerState; root: HTMLElement } {
  const riff = createRiffTracker()
  const { container } = render(() => <GuitarRiffTracker state={riff} />)
  return { riff, root: container }
}

/** Plays `midis` into the riff, each `everyMs` after the one before. */
function play(riff: RiffTrackerState, midis: readonly number[], everyMs = 500) {
  for (const midi of midis) {
    vi.advanceTimersByTime(everyMs)
    riff.addNote(midi, 440, 0.9)
  }
}

/** The notes on the timeline: where each stands, and the color it has. */
const timeline = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(`.${styles.timelineNote}`)].map(
    (note) => [
      note.textContent,
      Math.round(parseFloat(note.style.left)),
      note.classList.contains(styles.timelineNoteCorrect)
        ? 'green'
        : note.classList.contains(styles.timelineNoteWrong)
          ? 'red'
          : 'plain',
    ],
  )

describe('a riff being recorded', () => {
  it('shows its time as it runs', () => {
    const { riff, root } = panel()
    riff.startRecording()
    const timer = root.querySelector(`.${styles.recordingTimer}`)
    const said = [timer?.textContent]
    for (const ms of [100, 1200, 3000]) {
      vi.advanceTimersByTime(ms)
      said.push(timer?.textContent)
    }

    expect(said).toEqual(['0.0s', '0.1s', '1.3s', '4.3s'])
  })

  it('keeps each note on the timeline, at its share of the time so far', () => {
    const { riff, root } = panel()
    riff.startRecording()
    play(riff, [E4])
    const first = timeline(root)
    play(riff, [G4])
    const both = timeline(root)
    vi.advanceTimersByTime(1000)

    expect([first, both, timeline(root)]).toEqual([
      [['E4', 100, 'plain']],
      [
        ['E4', 50, 'plain'],
        ['G4', 100, 'plain'],
      ],
      [
        ['E4', 25, 'plain'],
        ['G4', 50, 'plain'],
      ],
    ])
  })

  it('stands still once it is stopped', () => {
    const { riff, root } = panel()
    riff.startRecording()
    play(riff, [E4, G4], 1000)
    vi.advanceTimersByTime(2000)
    fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }))
    vi.advanceTimersByTime(5000)

    expect(root.querySelector(`.${styles.timelineLabel}`)?.textContent).toBe(
      'Recorded (2 notes) · 4.0s',
    )
    expect(timeline(root)).toEqual([
      ['E4', 25, 'plain'],
      ['G4', 50, 'plain'],
    ])
  })
})

describe('a riff that is scored', () => {
  /** Records `midis`, sets `target` and presses Score. */
  function scored(midis: readonly number[], target: string) {
    const shown = panel()
    shown.riff.startRecording()
    play(shown.riff, midis)
    vi.advanceTimersByTime(500)
    shown.riff.stopRecording()
    setTarget(target)
    fireEvent.click(screen.getByRole('button', { name: 'Score riff' }))
    return shown
  }

  const setTarget = (target: string) => {
    fireEvent.input(
      screen.getByRole('textbox', { name: 'Target melody notes' }),
      { target: { value: target } },
    )
    fireEvent.click(screen.getByRole('button', { name: 'Set target melody' }))
  }

  const colors = (root: HTMLElement) =>
    timeline(root).map(([note, , color]) => [note, color])

  it('colors each note by what the score made of it', () => {
    const { root } = scored([E4, G4, 70], 'E4, G4, C5')

    expect(colors(root)).toEqual([
      ['E4', 'green'],
      ['G4', 'green'],
      ['A#4', 'red'],
    ])
  })

  it('counts a note once, and colors one too many red', () => {
    const { root } = scored([E4, E4, A4], 'E4, A4')

    expect(colors(root)).toEqual([
      ['E4', 'green'],
      ['E4', 'red'],
      ['A4', 'green'],
    ])
  })

  it('takes its colors and its score back with another target', () => {
    const { riff, root } = scored([E4, G4], 'E4, G4')
    const before = [riff.score(), colors(root)]
    setTarget('A4')

    expect([before, [riff.phase(), riff.score(), colors(root)]]).toEqual([
      [
        75,
        [
          ['E4', 'green'],
          ['G4', 'green'],
        ],
      ],
      [
        'reviewing',
        0,
        [
          ['E4', 'plain'],
          ['G4', 'plain'],
        ],
      ],
    ])
  })
})
