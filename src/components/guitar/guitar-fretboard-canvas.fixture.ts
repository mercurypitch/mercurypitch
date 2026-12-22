// ============================================================
// The falling-tab canvas at rest, for its tests
// ============================================================
//
// The Guitar room's Practice view with no notes on their way, on a canvas
// that can be read back: `readableTab` is falling-notes-canvas.fixture.ts's
// canvas, with the resize observer this canvas asks for besides.

import { vi } from 'vitest'
import { readableCanvas } from '@/components/falling-notes-canvas.fixture'
import type { GuitarFretboardCanvasProps } from './GuitarFretboardCanvas'

export type TabProps = GuitarFretboardCanvasProps

/** A note judged, as the canvas is told of it. */
type Judged = ReturnType<TabProps['hitResults']>[number]

/** Canvases that can be read: `frame()` draws once and gives its words. */
export function readableTab(): ReturnType<typeof readableCanvas> {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = (): void => undefined
      disconnect = (): void => undefined
    },
  )
  return readableCanvas()
}

/** The canvas's props before a run, with `over` in place. */
export const tabAt = (over: Partial<TabProps> = {}): TabProps => ({
  fallingNotes: () => [],
  gameState: () => 'idle',
  playheadBeat: () => 0,
  hitResults: () => [],
  combo: () => 0,
  score: () => 0,
  visibleBeatWindow: () => 8,
  showNoteLabels: () => true,
  ...over,
})

/** A note judged on each string from the first on, one for each timing. */
export const judged = (...timings: readonly Judged['timing'][]): Judged[] =>
  timings.map((timing, stringIndex) => ({
    itemIndex: `note-${stringIndex}`,
    midiNote: 64,
    noteName: 'E4',
    stringIndex,
    timing,
    score: 0,
    timestamp: 0,
  }))
