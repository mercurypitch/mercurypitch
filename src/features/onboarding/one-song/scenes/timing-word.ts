// ============================================================
// One song: how a hit or a key sat on the beat, in a small word over it
// ============================================================

import { clamp, easeOut, roundRect, setFont } from '../canvas-ink'
import type { Drawing } from './scene'

/** How long a word stands, seconds. */
export const WORD_SEC = 1

/** `x` is the middle of what was hit, `foot` a little over its upper edge. */
export function drawTimingWord(
  d: Drawing,
  word: string,
  since: number,
  { x, foot }: { x: number; foot: number },
): void {
  const { ctx } = d
  ctx.globalAlpha = d.alpha * clamp((WORD_SEC - since) * 2.4)
  setFont(ctx, 600, d.layout.shape === 'tall' ? 17 : 22, 'center', 'middle')
  const w = ctx.measureText(word).width + 22
  const middle = clamp(x, w / 2 + 10, d.layout.w - w / 2 - 10)
  const rise = d.still ? 0 : easeOut(clamp(since * 2)) * 14
  const y = foot - rise
  ctx.fillStyle = 'rgba(8, 8, 11, 0.82)'
  roundRect(ctx, middle - w / 2, y - 15, w, 30, 15)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.fillText(word, middle, y + 1)
}
