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

/** The rules that hold on every screen; one for a small one cuts only there. */
function rulesOf(css: string): CSSStyleRule[] {
  const sheet = document.createElement('style')
  sheet.textContent = css
  document.head.append(sheet)
  const rules = [...(sheet.sheet?.cssRules ?? [])].filter(
    (rule): rule is CSSStyleRule => 'selectorText' in rule,
  )
  sheet.remove()
  return rules
}

/** An ellipsis shows only where the rest is hidden. */
const cuts = ({ style }: CSSStyleRule): boolean =>
  style.getPropertyValue('overflow') === 'hidden' &&
  (style.getPropertyValue('text-overflow') === 'ellipsis' ||
    (style.getPropertyValue('-webkit-line-clamp') !== '' &&
      style.getPropertyValue('display').startsWith('-webkit-')))

const nameOf = (el: Element): string =>
  el.tagName.toLowerCase() +
  (el.id === '' ? '' : `#${el.id}`) +
  [...el.classList].map((name) => `.${name}`).join('')

/**
 * Every place on the page that shows a long name and has no style that cuts
 * it, as a path. Words for a screen reader alone are whole on purpose.
 */
export function uncutNames(css: string, spokenOnly = '.sr-only'): string[] {
  const cutting = rulesOf(css).filter(cuts)
  const isCut = (el: Element): boolean =>
    cutting.some((rule) => el.matches(rule.selectorText))
  const found = new Set<string>()
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (words.nextNode() !== null) {
    const el = words.currentNode.parentElement
    if (el === null || !words.currentNode.textContent?.includes(WORD)) continue
    if (el.closest(spokenOnly) !== null) continue
    const path: Element[] = []
    for (let up: Element | null = el; up !== null; up = up.parentElement)
      path.unshift(up)
    if (!path.some(isCut)) found.add(path.slice(-3).map(nameOf).join(' > '))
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
