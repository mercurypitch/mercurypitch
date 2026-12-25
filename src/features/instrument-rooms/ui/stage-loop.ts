// ============================================================
// Stage loop: a picture a frame while the song plays, and none while it waits
// ============================================================

import { createEffect, onCleanup, untrack } from 'solid-js'
import { presentationFps } from '@/lib/device-tier'
import { createAdaptiveFrameRateLimiter } from '@/lib/frame-rate-limiter'

/**
 * Calls `draw` as often as this phone should while `running`, and once after
 * anything `follows` reads has changed.
 */
export function useStageLoop(
  running: () => boolean,
  follows: () => unknown,
  draw: () => void,
): void {
  const limiter = createAdaptiveFrameRateLimiter(presentationFps)
  let frame = 0
  const tick = (now: number): void => {
    frame = 0
    if (!untrack(running)) {
      untrack(draw)
      return
    }
    if (limiter.shouldRun(now / 1000)) untrack(draw)
    // What was drawn may have moved the song a bar on, and with it the effect
    // below, which has asked for the next frame already.
    if (frame === 0) frame = requestAnimationFrame(tick)
  }
  createEffect(() => {
    follows()
    running()
    if (frame === 0) frame = requestAnimationFrame(tick)
  })
  onCleanup(() => cancelAnimationFrame(frame))
}

/** Keeps a canvas as sharp as the screen and as large as its box. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  onSize: (width: number, height: number) => void,
): void {
  const fit = (): void => {
    const { clientWidth, clientHeight } = canvas
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(clientWidth * ratio)
    canvas.height = Math.round(clientHeight * ratio)
    canvas.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0)
    onSize(clientWidth, clientHeight)
  }
  const watcher = new ResizeObserver(fit)
  watcher.observe(canvas)
  fit()
  onCleanup(() => watcher.disconnect())
}
