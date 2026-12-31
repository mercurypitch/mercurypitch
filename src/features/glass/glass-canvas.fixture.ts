// ============================================================
// Canvases that keep the words painted on them, for the glass room's tests
// ============================================================
//
// jsdom has no canvas. The shatter card is painted on one, so its lines are in
// no element a test could read. `readableCanvases` gives every canvas of the
// page one pen, which writes down each run of text with where it went, its
// size and its color, and measures text as a font would.

import { vi } from 'vitest'
import type { Written } from '@/lib/tv-stage/recording-context.fixture'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'

/**
 * Every run of text painted from now on, in order. The stand-ins are
 * `vi.restoreAllMocks()`'s and `vi.unstubAllGlobals()`'s to take back.
 */
export function readableCanvases(): Written[] {
  const { ctx, texts } = recordingContext()
  Object.assign(ctx, { setLineDash: () => undefined })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    (() => ctx) as unknown as typeof HTMLCanvasElement.prototype.getContext,
  )
  vi.stubGlobal(
    'Path2D',
    class {
      moveTo(): void {}
      lineTo(): void {}
    },
  )
  return texts
}
