// ============================================================
// The canvases that write the names of notes tell which ones
// ============================================================
//
// No one can read a name off a canvas's pixels. So each of these tells
// (`wroteNote`), for the line that says what the app's note names mean
// (src/lib/note-b.ts): the Piano's keys and the Guitar's strings here, the
// Sing room's rows in PitchCanvas.test.tsx.

import { cleanup, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { hasWrittenNote } from '@/lib/note-b'
import { canvasAt, readableCanvas } from './falling-notes-canvas.fixture'
import { FallingNotesCanvas } from './FallingNotesCanvas'
import { readableTab, tabAt } from './guitar/guitar-fretboard-canvas.fixture'
import { GuitarFretboardCanvas } from './guitar/GuitarFretboardCanvas'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** What a canvas has told, before its first frame and after it. */
function told(
  readable: () => { readonly frame: () => unknown },
  draw: () => JSX.Element,
): { any: boolean; b: boolean }[] {
  const pen = readable()
  render(draw)
  const canvas = document.querySelector('canvas')!
  const now = (): { any: boolean; b: boolean } => ({
    any: hasWrittenNote(canvas, 'all'),
    b: hasWrittenNote(canvas, 'B'),
  })
  const before = now()
  pen.frame()
  return [before, now()]
}

describe('a canvas that writes names of notes', () => {
  it.each<[string, () => { any: boolean; b: boolean }[]]>([
    [
      "the Piano's keys",
      () => told(readableCanvas, () => <FallingNotesCanvas {...canvasAt()} />),
    ],
    [
      "the Guitar's strings",
      () => told(readableTab, () => <GuitarFretboardCanvas {...tabAt()} />),
    ],
  ])('tells them once it has drawn: %s', (_which, look) => {
    expect(look()).toEqual([
      { any: false, b: false },
      { any: true, b: true },
    ])
  })
})
