// What lies over the top of the words: the stage's head while it is there, and
// the pitch strip while the microphone is on. A sung line that one of their
// edges would cut goes as a whole, and comes back as one: half a line under a
// box reads as a fault, and a fade long enough to hide that reached the line
// being sung on a low screen.

export interface OverTheWords {
  scroller: HTMLElement | undefined
  /** The stage's head, if it lies over the words. */
  head: HTMLElement | undefined
  /** The head is away. What stands above it stays: an iPhone's status bar, and
      in the app the shell's Back. */
  headAway: boolean
  strip: HTMLElement | undefined
}

/**
 * Marks with `data-cut` every line that starts above those edges, but never
 * the one being sung. Nothing over the words (the app's two columns): nothing
 * is marked.
 */
export function markCutLines(
  over: OverTheWords,
  lines: ReadonlyMap<number, HTMLElement>,
  current: number,
): void {
  const edge = lowestEdge(over)
  for (const [idx, line] of lines) {
    const cut =
      edge !== null &&
      idx !== current &&
      line.getBoundingClientRect().top < edge
    if (cut !== line.hasAttribute('data-cut')) {
      line.toggleAttribute('data-cut', cut)
    }
  }
}

/**
 * Where to scroll for the line being sung when the middle of its room is too
 * high for it: a long one in large letters on a small phone would begin under
 * the strip, so it begins right below, or where the stage has the words begin
 * (its scroll-padding). Null when the middle will do.
 */
export function scrollClearOfEdge(
  over: OverTheWords,
  line: HTMLElement,
): number | null {
  const { scroller } = over
  // The head comes back at any time.
  const edge = lowestEdge({ ...over, headAway: false })
  if (scroller === undefined || edge === null) return null
  const words = scroller.getBoundingClientRect()
  const box = line.getBoundingClientRect()
  const style = window.getComputedStyle(scroller)
  // A share of the height stays one in the computed style.
  const inPx = (padding: string): number => {
    const value = Number.parseFloat(padding) || 0
    return padding.endsWith('%') ? (value / 100) * words.height : value
  }
  const above = inPx(style.scrollPaddingTop)
  const below = inPx(style.scrollPaddingBottom)
  const middle = above + (words.height - above - below - box.height) / 2
  const from = Math.max(edge, words.top + above)
  return words.top + middle >= from ? null : scroller.scrollTop + box.top - from
}

function lowestEdge(over: OverTheWords): number | null {
  const { scroller, head, headAway, strip } = over
  if (scroller === undefined) return null
  const words = scroller.getBoundingClientRect()
  const edges: number[] = []
  if (head !== undefined) {
    // By its place in the stage: going, it also glides up a little.
    const depth = head.offsetTop + (headAway ? 0 : head.offsetHeight)
    edges.push(words.top + depth)
  }
  if (strip !== undefined) {
    const box = strip.getBoundingClientRect()
    const beside = box.right <= words.left || box.left >= words.right
    if (!beside && box.bottom > words.top) edges.push(box.bottom)
  }
  return edges.length === 0 ? null : Math.max(...edges)
}

/** Calls `work` once per frame, however often it is asked for in one. */
export function createFrameTask(work: () => void): {
  ask: () => void
  stop: () => void
} {
  let frame = 0
  return {
    ask: () => {
      if (frame !== 0) return
      frame = requestAnimationFrame(() => {
        frame = 0
        work()
      })
    },
    stop: () => {
      cancelAnimationFrame(frame)
      frame = 0
    },
  }
}
