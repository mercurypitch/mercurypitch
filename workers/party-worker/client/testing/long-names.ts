// ============================================================
// Names far too long, and where a page would let one run on
// ============================================================
//
// A song, an artist, a guest and a playlist are named by people, and some
// names are a paragraph. Every place that shows one cuts it with an ellipsis.
// The walks through the party's pages (scripts/long-names.test.mjs) and the
// app's party (apps/mercurypitch/src/shell/party/long-names.test.tsx) fill
// every name with these two and ask here which places don't. No browser lays
// anything out there, so a place counts as cut when its styles say so.

/** In both names, so a walk finds them wherever they are shown. */
const WORD = 'Lanternlight'

/** 120 characters, with spaces to break at and without any. */
export const LONG_NAMES: Readonly<Record<'spaced' | 'solid', string>> = {
  spaced: `${WORD} over the harbour `.repeat(5).slice(0, 119) + 'x',
  solid: WORD.repeat(10),
}

/** What a cut is made of. */
const PARTS = [
  'display',
  'overflow',
  'text-overflow',
  'white-space',
  '-webkit-line-clamp',
]

/** The rules for a cut that hold on every screen; one for a small one cuts
 * only there. A `::` is a part of an element, which no name stands in. */
function rulesOf(css: string): CSSStyleRule[] {
  const sheet = document.createElement('style')
  sheet.textContent = css
  document.head.append(sheet)
  const rules = [...(sheet.sheet?.cssRules ?? [])]
    .filter((rule): rule is CSSStyleRule => 'selectorText' in rule)
    .filter(
      ({ selectorText, style }) =>
        !selectorText.includes('::') &&
        PARTS.some((part) => style.getPropertyValue(part) !== ''),
    )
  sheet.remove()
  return rules
}

/** What the rules say of an element, the later one over the earlier. */
function styleOf(rules: CSSStyleRule[], el: Element) {
  const own = rules.filter((rule) => el.matches(rule.selectorText))
  return (property: string): string =>
    own
      .map(({ style }) => style.getPropertyValue(property))
      .filter((value) => value !== '')
      .pop() ?? ''
}

/** `white-space`, which an element without its own takes from its parent. */
const wraps = (rules: CSSStyleRule[], el: Element | null): string =>
  el === null
    ? ''
    : styleOf(rules, el)('white-space') || wraps(rules, el.parentElement)

/** Words in a line have no edge to be cut at, unless a flex row or a grid
 * makes a box of them. */
function isInline(rules: CSSStyleRule[], el: Element): boolean {
  const display = styleOf(rules, el)('display')
  if (display !== '') return display === 'inline'
  if (!/^(a|b|em|i|small|span|strong)$/i.test(el.tagName)) return false
  const row = el.parentElement
  return row === null || !/flex|grid/.test(styleOf(rules, row)('display'))
}

/** An ellipsis shows only where the rest is hidden: on a line that can't go on
 * to a second, or after the last line of a clamp. */
function cuts(rules: CSSStyleRule[], el: Element): boolean {
  const says = styleOf(rules, el)
  if (says('overflow') !== 'hidden' || isInline(rules, el)) return false
  return says('display').startsWith('-webkit-')
    ? says('-webkit-line-clamp') !== ''
    : says('text-overflow') === 'ellipsis' &&
        /^(nowrap|pre)$/.test(wraps(rules, el))
}

const nameOf = (el: Element): string =>
  el.tagName.toLowerCase() +
  (el.id === '' ? '' : `#${el.id}`) +
  [...el.classList].map((name) => `.${name}`).join('')

/**
 * Every place on the page that shows a long name and has no style that cuts
 * it, as a path. Words for a screen reader alone are whole on purpose.
 */
export function uncutNames(css: string, spokenOnly = '.sr-only'): string[] {
  const rules = rulesOf(css)
  const found = new Set<string>()
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (words.nextNode() !== null) {
    const el = words.currentNode.parentElement
    if (el === null || !words.currentNode.textContent?.includes(WORD)) continue
    if (el.closest(spokenOnly) !== null) continue
    const path: Element[] = []
    for (let up: Element | null = el; up !== null; up = up.parentElement)
      path.unshift(up)
    if (!path.some((up) => cuts(rules, up)))
      found.add(path.slice(-3).map(nameOf).join(' > '))
  }
  return [...found]
}

/** How many places show a long name. None would mean the walk went nowhere. */
export const placesNamed = (): number =>
  [...document.body.querySelectorAll('*')].filter((el) =>
    [...el.childNodes].some(
      (node) => node.nodeType === 3 && node.textContent?.includes(WORD),
    ),
  ).length
