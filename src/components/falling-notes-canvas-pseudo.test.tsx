// ============================================================
// The falling-notes canvas in the pseudo-language
// ============================================================
//
// The words the canvas draws come through the language layer
// (piano-room.messages.ts) and are read on every frame, so the frame after a
// change of language has none of them in plain English: the line that stands
// with no song, the bars' labels, the score, the combo, the notes hit and
// missed and the state a run waits in. Its name and its count of the keys
// held down follow too.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { CanvasProps } from './falling-notes-canvas.fixture'
import { canvasAt, readableCanvas } from './falling-notes-canvas.fixture'
import { FallingNotesCanvas } from './FallingNotesCanvas'

let canvas: ReturnType<typeof readableCanvas>

beforeEach(() => {
  canvas = readableCanvas()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the falling-notes canvas in the pseudo-language', () => {
  it.each<[string, Partial<CanvasProps>, number]>([
    ['with no song', { songNotes: () => [] }, 1],
    ['before a run', { gameState: () => 'idle' }, 3],
    ['in a run with a combo', { combo: () => 12, notesMissed: () => 3 }, 6],
    [
      'in a run of more than ten thousand notes',
      {
        score: () => 1_240_000,
        combo: () => 12_400,
        totalNotes: () => 22_700,
        notesMissed: () => 10_300,
      },
      6,
    ],
    ['counting in', { gameState: () => 'countdown' }, 6],
    ['paused', { gameState: () => 'paused' }, 6],
  ])('draws nothing in plain English %s', (_, over, count) => {
    render(() => <FallingNotesCanvas {...canvasAt(over)} />)
    const english = canvas.frame().map((run) => run.text)
    setAppLocale('en-XA')
    const drawn = canvas.frame().map((run) => run.text)

    expect([
      english.length,
      drawn.length,
      drawn.filter((text) => holdsPlain(text)),
    ]).toEqual([count, count, []])
  })

  it('names itself and counts the keys held down in the language shown', () => {
    render(() => (
      <FallingNotesCanvas
        {...canvasAt({ midiHeldNotes: () => [{ midi: 60, velocity: 90 }] })}
      />
    ))
    setAppLocale('en-XA')
    const element = screen.getByRole('img')

    expect([saidIn(element).length, plainIn(element)]).toEqual([2, []])
  })
})
