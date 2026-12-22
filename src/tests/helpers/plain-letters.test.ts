// ============================================================
// The pseudo-language sweep, letter by letter, for bars of symbols
// ============================================================

import { describe, expect, it } from 'vitest'
import { holdsPlain, plainIn } from './plain-letters'

function page(html: string): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = html
  return root
}

describe('holdsPlain', () => {
  it.each([
    ['⟦Ļöàďéď: Canon in D··⟧', ['Canon in D']],
    ['⟦⟦3⟧ ñöţéš···⟧', []],
    ['C4', []],
    ['B♭ ⟦ɱàĵöŕ··⟧', []],
    ['96 · 150٪', []],
    ['4:05 · 2/4', []],
    ['⟦Ṽéŕšîöñ 0.6.0··⟧', ['0.6.0']],
  ])('passes what the layer wrote and the given names: %s', (text, names) => {
    expect(holdsPlain(text, names)).toBe(false)
  })

  it.each([
    'Stop',
    '⟦Ŝţöþ··⟧ now',
    // A word handed to a message as its value.
    '⟦Ļöàďéď: piano··⟧',
    // Letters with marks, and no message around them.
    'Þļàý',
    // Numbers in the marks code types, in a message's brackets or out.
    '⟦Ɓéšţ··⟧ 9.4',
    '⟦Ļîþ ŕöļļ: 86% ļîţ··⟧',
    '10000 / 10000',
  ])('finds what something else wrote: %s', (text) => {
    expect(holdsPlain(text)).toBe(true)
  })
})

describe('plainIn', () => {
  it('reads the attributes a sweep of names and tips leaves out', () => {
    const root = page(
      '<button aria-label="⟦Þļàý··⟧" title="Play">⟦Þļàý··⟧</button>' +
        '<canvas aria-description="2 keys"></canvas>' +
        '<input aria-valuetext="Soft">',
    )

    expect(plainIn(root)).toEqual(['tip: Play', 'about: 2 keys', 'value: Soft'])
  })
})
