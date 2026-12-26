// The Piano page's keys are drawn on a canvas and played with several fingers.
import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, expect, it, vi } from 'vitest'
import { ownsHeldFinger } from '@/tests/helpers/held-finger'
import { canvasAt, readableCanvas } from './falling-notes-canvas.fixture'
import { FallingNotesCanvas } from './FallingNotesCanvas'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('is not taken by iOS to select text while a finger holds a key', () => {
  readableCanvas()
  render(() => <FallingNotesCanvas {...canvasAt({})} />)
  expect(ownsHeldFinger(screen.getByRole('img'))).toBe(true)
})
