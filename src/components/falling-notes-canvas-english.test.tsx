// ============================================================
// The falling-notes canvas in English, word for word
// ============================================================
//
// What the Piano room's canvas draws and says, held to its whole English:
// the line that stands on it with no song, the labels of the bars, the
// readouts along its top while a run plays (the score at the left, a combo
// in the middle, the notes hit and missed at the right, and under those the
// state it waits in), its name and its count of the keys held down. Written
// before the English moved into messages, and left as it was by the move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CanvasProps, CanvasText } from './falling-notes-canvas.fixture'
import { canvasAt, readableCanvas } from './falling-notes-canvas.fixture'
import { FallingNotesCanvas } from './FallingNotesCanvas'

let canvas: ReturnType<typeof readableCanvas>

/** The words of the canvas's first frame, with where and how they stand. */
function drawn(over: Partial<CanvasProps> = {}): CanvasText[] {
  render(() => <FallingNotesCanvas {...canvasAt(over)} />)
  return canvas.frame()
}

const words = (runs: CanvasText[]): string[] => runs.map((run) => run.text)

/** What the microphone hears of a voice on middle C. */
const C4 = { noteName: 'C', octave: 4, frequency: 261.6 }

beforeEach(() => {
  canvas = readableCanvas()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("the falling-notes canvas's English", () => {
  it('asks for a song while there is none, on one line in its middle', () => {
    expect(drawn({ songNotes: () => [] })).toEqual([
      {
        text: 'Select a song to start practicing',
        font: '18px sans-serif',
        align: 'center',
        x: 195,
        y: 300,
      },
    ])
  })

  it('labels the bars and nothing else before a run', () => {
    expect(words(drawn({ gameState: () => 'idle' }))).toEqual([
      'Bar 1',
      'Bar 2',
      'Bar 3',
    ])
  })

  it('counts the bars from the one the song is in', () => {
    expect(
      words(drawn({ gameState: () => 'idle', playheadBeat: () => 42 })),
    ).toEqual(['Bar 12', 'Bar 13'])
  })

  it('stands the score at the left and the notes hit and missed at the right', () => {
    expect(
      drawn({
        score: () => 3240,
        combo: () => 1,
        notesMissed: () => 3,
      }).slice(3),
    ).toEqual([
      {
        text: 'Score: 3240',
        font: 'bold 20px sans-serif',
        align: 'left',
        x: 14,
        y: 24,
      },
      {
        text: '37/40  Miss: 3',
        font: '13px sans-serif',
        align: 'right',
        x: 376,
        y: 18,
      },
    ])
  })

  it('shows a combo in the middle from the second note on', () => {
    expect(drawn({ combo: () => 12 }).slice(3)).toEqual([
      {
        text: 'Score: 0',
        font: 'bold 20px sans-serif',
        align: 'left',
        x: 14,
        y: 24,
      },
      {
        text: '12x Combo!',
        font: 'bold 20px sans-serif',
        align: 'center',
        x: 195,
        y: 24,
      },
      {
        text: '40/40  Miss: 0',
        font: '13px sans-serif',
        align: 'right',
        x: 376,
        y: 18,
      },
    ])
  })

  it.each([
    ['countdown', 'Get Ready...'],
    ['paused', 'Paused'],
  ])('says under the notes what it waits for: %s', (state, line) => {
    expect(drawn({ gameState: () => state }).at(-1)).toEqual({
      text: line,
      font: 'bold 14px sans-serif',
      align: 'right',
      x: 376,
      y: 34,
    })
  })

  it('writes over the key how far off a voice sings it, and which way', () => {
    const off = (cents: number): string[] => {
      const pitch = { ...C4, cents }
      const runs = drawn({
        gameState: () => 'idle',
        isMicActive: () => true,
        currentPitch: () => pitch,
      })
      cleanup()
      return words(runs).slice(3)
    }

    expect([off(14.6), off(-21.4)]).toEqual([['+15¢'], ['\u221221¢']])
  })

  it('says no state while the run plays, nor once it ended', () => {
    const playing = words(drawn()).slice(3)
    cleanup()
    const finished = words(drawn({ gameState: () => 'finished' })).slice(3)

    expect([playing, finished]).toEqual([
      ['Score: 0', '40/40  Miss: 0'],
      ['Score: 0', '40/40  Miss: 0'],
    ])
  })

  it('names itself, and counts the keys held down', () => {
    const held = (count: number): (string | null)[] => {
      drawn({
        midiHeldNotes: () =>
          Array.from({ length: count }, (_, index) => ({
            midi: 60 + index,
            velocity: 90,
          })),
      })
      const element = screen.getByRole('img')
      const said = [
        element.getAttribute('aria-label'),
        element.getAttribute('aria-description'),
      ]
      cleanup()
      return said
    }
    const name =
      'Falling-notes piano. Play the falling notes with a connected MIDI keyboard or the on-screen piano keys.'

    expect([held(0), held(1), held(3)]).toEqual([
      [name, '0 active piano keys'],
      [name, '1 active piano key'],
      [name, '3 active piano keys'],
    ])
  })
})
