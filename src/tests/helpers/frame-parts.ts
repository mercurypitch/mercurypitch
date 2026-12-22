// ============================================================
// A room's parts by test id, the page walked once a frame
// ============================================================
//
// A demo's test plays the whole demo on a fake clock, some 1,400 frames of
// it, and reads a dozen of the room's parts on every one. Found one at a
// time, as testing-library does, each read walks the whole page: a whole demo
// took 3 to 5 s, against Vitest's limit of 5 s (TESTING.md section 3.7: fix
// the cost, do not raise the ceiling). So `readFrame` walks the page once,
// into an index by test id, and every read inside it looks its part up there;
// outside it each read walks the page itself.
//
// `part` and `partThere` answer as `queryByTestId` and `getByTestId` do: null
// or an error for a part that is not there, and an error for one that is
// there twice.

/** The parts on the page by test id, in page order. */
type Parts = Map<string, HTMLElement[]>

/** The frame being read, walked once; null between frames. */
let frame: Parts | null = null

function walkParts(): Parts {
  const parts: Parts = new Map()
  for (const el of document.querySelectorAll<HTMLElement>('[data-testid]')) {
    const id = el.getAttribute('data-testid') ?? ''
    const same = parts.get(id)
    if (same === undefined) parts.set(id, [el])
    else same.push(el)
  }
  return parts
}

/** Run `read` over one frame: the page must not change until it returns. */
export function readFrame<T>(read: () => T): T {
  frame = walkParts()
  try {
    return read()
  } finally {
    frame = null
  }
}

/** Every part with this test id, in page order. */
export const partsWith = (testId: string): HTMLElement[] =>
  (frame ?? walkParts()).get(testId) ?? []

/** The part with this test id, or null. */
export function part(testId: string): HTMLElement | null {
  const found = partsWith(testId)
  if (found.length > 1)
    throw new Error(`${found.length} parts with the test id ${testId}`)
  return found[0] ?? null
}

/** The part with this test id, which must be there. */
export function partThere(testId: string): HTMLElement {
  const found = part(testId)
  if (found === null) throw new Error(`no part with the test id ${testId}`)
  return found
}
