// ============================================================
// A screen's words in order, for a test that pins its English
// ============================================================
//
// What a singer reads and what a screen reader says, block by block from the
// top, so that a test holds a whole screen to its English at once and a word
// that is lost, changed or moved shows where. A block is the outermost
// element with words of its own, read whole: a sentence with a bold start,
// or a number and its percent sign, is one line here as it is on the
// screen. An `aria-label` is a line in brackets, before what is inside it.

const hasWords = (element: Element): boolean =>
  [...element.childNodes].some(
    (node) =>
      node.nodeType === Node.TEXT_NODE &&
      (node.textContent ?? '').trim() !== '',
  )

/** The words under `root`, a line a block, names in brackets. */
export function wordsIn(root: Element): string[] {
  const lines: string[] = []
  const read = (element: Element): void => {
    const name = element.getAttribute('aria-label')
    if (name !== null) lines.push(`[${name}]`)
    if (hasWords(element)) {
      lines.push(element.textContent.replace(/\s+/gu, ' ').trim())
      return
    }
    for (const child of element.children) read(child)
  }
  read(root)
  return lines
}
