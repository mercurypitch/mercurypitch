// ============================================================
// The pseudo-language sweep, reading a message within a message
// ============================================================
//
// `untranslatedText` (src/lib/i18n/testing.ts) takes each ⟦ to the first ⟧
// after it. A message served in another message's placeholder (a room's
// name in a door's, the two counts in the line that joins them, the state
// in a pill's name) is bracketed twice, and the sweep reports the outer
// message's tail, though every word of it came through the layer. This
// asks the sweep, then holds each string it reported to the same rules
// with the brackets taken out innermost first, and keeps only what is still
// outside every one of them.

import type { SweepOptions } from '@/lib/i18n/testing'
import { holdsNumberByHand, untranslatedText } from '@/lib/i18n/testing'

const INNERMOST = /⟦[^⟦⟧]*⟧/gu

/** The text with every bracketed message taken out, innermost first. */
export function outsideMessages(text: string): string {
  let rest = text
  for (;;) {
    const next = rest.replace(INNERMOST, ' ')
    if (next === rest) return rest
    rest = next
  }
}

/**
 * The strings under `root` that did not come through a copy object, on a
 * page in the pseudo-language: `untranslatedText`, with a message nested
 * in another read as the layer's.
 */
export function plainEnglish(
  root: Element,
  options: SweepOptions = {},
): string[] {
  return untranslatedText(root, options).filter((text) => {
    if (holdsNumberByHand(text, options.names)) return true
    const probe = root.ownerDocument.createElement('p')
    probe.textContent = outsideMessages(text)
    return untranslatedText(probe, options).length > 0
  })
}
