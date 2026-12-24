// ============================================================
// The strings' marks on the falling-tab canvas
// ============================================================
//
// Each string's circle on the play line carries its number, and on a computer
// the key that plucks it besides. On a phone the letters stood there too,
// beside a guitar's strings, where they read like the names of notes.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readableTab, tabAt } from './guitar-fretboard-canvas.fixture'
import { GuitarFretboardCanvas } from './GuitarFretboardCanvas'

const viewport = vi.hoisted(() => ({ coarse: false }))

vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isCoarsePointer: () => viewport.coarse,
}))

/** The words in the six circles, from the first string on. */
function marks(): string[] {
  const canvas = readableTab()
  render(() => <GuitarFretboardCanvas {...tabAt()} />)
  return canvas
    .frame()
    .filter((run) => run.font === 'bold 11px monospace')
    .map((run) => run.text)
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  viewport.coarse = false
})

describe("the strings' marks", () => {
  it('say the key beside the number where there are keys', () => {
    expect(marks()).toEqual(['1/A', '2/S', '3/D', '4/F', '5/G', '6/H'])
  })

  it('are the numbers alone under a finger', () => {
    viewport.coarse = true
    expect(marks()).toEqual(['1', '2', '3', '4', '5', '6'])
  })
})
