// ============================================================
// The pseudo-language sweep, reading a message drawn around an element
// ============================================================
//
// A message with an element inside it (src/lib/i18n/rich-text.ts: a link in
// the small print, an address in bold) is drawn as text either side of the
// element, so `untranslatedText` meets its opening bracket in one text node
// and its closing bracket in another, and reports both halves, though every
// word came through the layer. This reads each block named as the one line
// a singer reads, then sweeps as `plainEnglish` does, so a message nested
// in the line (a link's name, a count) is read as the layer's too.

import type { SweepOptions } from '@/lib/i18n/testing'
import { plainEnglish } from './pseudo-sweep'

/**
 * `plainEnglish` over a copy of `root` in which each element that `blocks`
 * matches is one string: its whole text, the elements inside it dropped.
 * Their spoken attributes go with them, so name a block only where the
 * elements inside it have none (a link, a `strong`).
 */
export function plainEnglishAcross(
  root: Element,
  blocks: string,
  options: SweepOptions = {},
): string[] {
  const copy = root.cloneNode(true) as Element
  const flat = [...copy.querySelectorAll(blocks)]
  if (copy.matches(blocks)) flat.push(copy)
  for (const block of flat) {
    const whole = block.textContent
    block.textContent = whole
  }
  return plainEnglish(copy, options)
}
