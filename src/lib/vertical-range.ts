// ============================================================
// Vertical range support — can this engine stand a slider on its end?
// ============================================================
//
// The mixer's fader deck draws each stem's volume as a vertical
// `<input type="range">` through `writing-mode: vertical-lr`. Chromium only
// lays a range out vertically that way from 124 (Firefox 120, Safari 17.4).
// An older engine keeps it horizontal inside the tall box, so its 4px track
// and its thumb sit in the box's top-left corner, off the strip's centre
// line, and the fader cannot be dragged up or down. TV browsers are that
// old: LG webOS 22 is Chromium 87. No `@supports` query can ask about form
// control layout, so this measures one.

export interface RangeBox {
  width: number
  height: number
}

/** Lay out a hidden vertical range and report its box. */
function measureVerticalRange(doc: Document): RangeBox | null {
  const body = doc.body as HTMLElement | null
  if (body === null) return null
  const input = doc.createElement('input')
  input.type = 'range'
  input.setAttribute('aria-hidden', 'true')
  input.tabIndex = -1
  input.style.cssText =
    'position:absolute;visibility:hidden;pointer-events:none;' +
    'writing-mode:vertical-lr;'
  body.appendChild(input)
  const rect = input.getBoundingClientRect()
  input.remove()
  return { width: rect.width, height: rect.height }
}

/**
 * True or false from a measured box; null when nothing was laid out
 * (no body yet, or a DOM without layout such as jsdom), which callers
 * treat as supported so they keep the authored styles.
 */
export function verticalRangeFromBox(box: RangeBox | null): boolean | null {
  if (box === null || box.width <= 0 || box.height <= 0) return null
  // A vertical range swaps its intrinsic size: about 16 x 129 instead of
  // 129 x 16.
  return box.height > box.width
}

let cached: boolean | null | undefined

/** Whether `writing-mode: vertical-lr` makes a range vertical here. */
export function supportsVerticalRange(doc: Document = document): boolean {
  if (cached === undefined || cached === null) {
    cached = verticalRangeFromBox(measureVerticalRange(doc))
  }
  return cached !== false
}

export function __resetVerticalRangeForTests(): void {
  cached = undefined
}
