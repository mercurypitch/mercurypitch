// ============================================================
// The pseudo-language sweep, reading a message within a message
// ============================================================

import { describe, expect, it } from 'vitest'
import { untranslatedText } from '@/lib/i18n/testing'
import { outsideMessages, plainEnglish } from './pseudo-sweep'

function page(html: string): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = html
  return root
}

/** A door's name in the pseudo-language: the room's name nested in it. */
const NESTED = '⟦⟦Þîàñö··⟧, Nocturne Studio. ⟦Ƒàļļîñĝ ñöţéš.····⟧····· ···⟧'

describe('outsideMessages', () => {
  it('takes the brackets out innermost first', () => {
    expect(outsideMessages(`a ${NESTED} b`)).toBe('a   b')
  })

  it('leaves text that no bracket closes', () => {
    expect(outsideMessages('⟦Ŝéţ ⟦Ļööþ··⟧')).toBe('⟦Ŝéţ  ')
  })
})

describe('plainEnglish', () => {
  it("reads a message nested in another as the layer's, where the flat sweep does not", () => {
    const root = page(`<button aria-label="${NESTED}"></button>`)

    expect(untranslatedText(root)).toEqual([NESTED])
    expect(plainEnglish(root)).toEqual([])
  })

  it('still reports text outside every bracket, beside a nested message', () => {
    const root = page(
      `<p>Ends in ⟦⟦3⟧ ďàýš···⟧</p><p>${NESTED}</p><p>Holding your rung</p>`,
    )

    expect(plainEnglish(root)).toEqual([
      'Ends in ⟦⟦3⟧ ďàýš···⟧',
      'Holding your rung',
    ])
  })

  it('reports a number code wrote by hand, however deep it was handed in', () => {
    const root = page(
      '<p>⟦⟦Ɓéšţ 9.4 š··⟧ öñ A3··⟧</p><p>⟦⟦Ɓéšţ 9٫4 š··⟧ öñ A3··⟧</p>',
    )

    expect(plainEnglish(root)).toEqual(['⟦⟦Ɓéšţ 9.4 š··⟧ öñ A3··⟧'])
  })

  it('lets the names it is given and note names stand, as the sweep does', () => {
    const root = page(
      '<p>Nocturne Studio</p><p>C4</p><p>Mercury Pitch Cloud</p>',
    )

    expect(plainEnglish(root, { names: ['Nocturne Studio'] })).toEqual([
      'Mercury Pitch Cloud',
    ])
  })
})
