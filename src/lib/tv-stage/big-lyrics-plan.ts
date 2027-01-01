// ============================================================
// TV stage big lyrics — where its four lines go
// ============================================================
//
// Big lyrics show the line before, the line being sung, and the next two. On a
// screen too tight for all four, the furthest goes first.
//
// Tests: src/lib/tv-stage/renderer.lyrics.test.ts.

import type { TvStageLayout } from './layout'

/** Where the lyrics' lines are centred. */
export interface LyricSpots {
  readonly prev?: number
  readonly current: number
  readonly next: number
  readonly after?: number
}

/** Places big-lyrics lines vertically without shrinking below the floor: drops
 * `after` first, then `prev`, if the lyrics box is too tight for all four. */
export function planBigLyrics(
  layout: TvStageLayout,
  spots: LyricSpots,
  heights: {
    readonly curH: number
    readonly prevH: number
    readonly nextH: number
    readonly afterH: number
  },
): {
  readonly showPrev: boolean
  readonly showAfter: boolean
  readonly prevY: number
  readonly currentY: number
  readonly nextY: number
  readonly afterY: number
} {
  const box = layout.lyrics
  const minGap = 14 * layout.unit
  const hasPrev = heights.prevH > 0
  const hasNext = heights.nextH > 0
  const hasAfter = heights.afterH > 0
  const need = (usePrev: boolean, useAfter: boolean): number => {
    const parts = [
      usePrev && hasPrev ? heights.prevH : 0,
      heights.curH,
      hasNext ? heights.nextH : 0,
      useAfter && hasAfter ? heights.afterH : 0,
    ].filter((h) => h > 0)
    return (
      parts.reduce((sum, h) => sum + h, 0) +
      Math.max(0, parts.length - 1) * minGap
    )
  }
  const fits4 = need(true, true) <= box.h
  const showAfter = hasAfter && fits4
  const showPrev = hasPrev && (fits4 || need(true, false) <= box.h)
  if (fits4) {
    return {
      showPrev,
      showAfter,
      prevY: spots.prev ?? box.y + box.h * 0.13,
      currentY: spots.current,
      nextY: spots.next,
      afterY: spots.after ?? box.y + box.h * 0.88,
    }
  }
  // Distribute remaining lines cleanly inside the box without crowding.
  const entries: {
    readonly id: 'prev' | 'cur' | 'next'
    readonly h: number
  }[] = []
  if (showPrev) entries.push({ id: 'prev', h: heights.prevH })
  entries.push({ id: 'cur', h: heights.curH })
  if (hasNext) entries.push({ id: 'next', h: heights.nextH })
  const totalH = entries.reduce((sum, e) => sum + e.h, 0)
  const gap = Math.max(minGap, (box.h - totalH) / (entries.length + 1))
  let cursor = box.y + gap
  let prevY = spots.prev ?? box.y + box.h * 0.13
  let currentY = spots.current
  let nextY = spots.next
  for (const entry of entries) {
    const mid = cursor + entry.h / 2
    if (entry.id === 'prev') prevY = mid
    else if (entry.id === 'cur') currentY = mid
    else nextY = mid
    cursor += entry.h + gap
  }
  return {
    showPrev,
    showAfter: false,
    prevY,
    currentY,
    nextY,
    afterY: spots.after ?? box.y + box.h * 0.88,
  }
}
