// ============================================================
// Everything an element shows and says, in order, for a pin
// ============================================================
//
// A control bar shows symbols: its words are the buttons' names and tips, so
// a pin that reads its text alone holds nothing. This reads an element from
// the top down, a line for each thing said: the text of an element with
// words of its own, whole and as it is written (a number and the words
// beside it are one line, as they are on the screen), and each name, tip,
// description and spoken value, with what it is in front. A test holds the
// whole list, so a word that is lost, changed or moved shows where.
//
//   name: Pause        the `aria-label`
//   tip: Pause         the `title`
//   about: 2 keys      the `aria-description`
//   value: Soft        the `aria-valuetext`

const SPOKEN: readonly (readonly [attribute: string, what: string])[] = [
  ['aria-label', 'name'],
  ['title', 'tip'],
  ['placeholder', 'hint'],
  ['alt', 'picture'],
  ['aria-description', 'about'],
  ['aria-valuetext', 'value'],
]

const hasWords = (element: Element): boolean =>
  [...element.childNodes].some(
    (node) =>
      node.nodeType === Node.TEXT_NODE && (node.nodeValue ?? '').trim() !== '',
  )

/** What `root` and everything in it shows and says, a line each. */
export function saidIn(root: Element): string[] {
  const lines: string[] = []
  const read = (element: Element, inLine: boolean): void => {
    for (const [attribute, what] of SPOKEN) {
      const said = element.getAttribute(attribute)
      if (said !== null) lines.push(`${what}: ${said}`)
    }
    const starts = !inLine && hasWords(element)
    if (starts) lines.push(element.textContent ?? '')
    for (const child of element.children) read(child, inLine || starts)
  }
  read(root, false)
  return lines
}
