// ============================================================
// The pseudo-language sweep, reading a message drawn around an element
// ============================================================

import { describe, expect, it } from 'vitest'
import { untranslatedText } from '@/lib/i18n/testing'
import { plainEnglishAcross } from './pseudo-rich'

function page(html: string): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = html
  return root
}

/** The small print in the pseudo-language: two links' names nested in it. */
const FINE =
  '<p class="fine">⟦Ƀý ċöñţîñûîñĝ ýöû àççéþţ ţĥé <a href="#">⟦Ţéŕɱš·⟧</a> àñð ţĥé <a href="#">⟦Þŕîṽàçý þöļîçý···⟧</a>.······⟧</p>'

describe('plainEnglishAcross', () => {
  it('reads a line drawn around its links as one message, where the flat sweep does not', () => {
    const root = page(FINE)

    expect(untranslatedText(root)).toEqual([
      '⟦Ƀý ċöñţîñûîñĝ ýöû àççéþţ ţĥé',
      'àñð ţĥé',
    ])
    expect(plainEnglishAcross(root, '.fine')).toEqual([])
  })

  it('still reports plain English in the line, and outside it', () => {
    const root = page(
      `${FINE}<p class="fine">Sent to <strong>⟦ýöû⟧</strong></p><p>Holding your rung</p>`,
    )

    expect(plainEnglishAcross(root, '.fine')).toEqual([
      'Sent to ⟦ýöû⟧',
      'Holding your rung',
    ])
  })

  it('reads the root itself as a line when it matches, and leaves the page it was given as it was', () => {
    const root = page('')
    root.className = 'fine'
    root.innerHTML = '⟦Ŝéñţ ţö <strong>singer@example.test</strong>·⟧'

    expect(plainEnglishAcross(root, '.fine')).toEqual([])
    expect(root.querySelector('strong')?.textContent).toBe(
      'singer@example.test',
    )
  })

  it('lets the names it is given stand, as the sweep does', () => {
    const root = page('<p class="fine">Mercury Pitch <b>⟦ţéšţ⟧</b></p>')

    expect(
      plainEnglishAcross(root, '.fine', { names: ['Mercury Pitch'] }),
    ).toEqual([])
  })
})
