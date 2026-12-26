// ============================================================
// The voice rest's button: its name begins with the word on it
// ============================================================
//
// Somebody who controls the phone by voice says the word they see on a
// button, so its name has to hold that word, and to begin with it (WCAG
// 2.5.3, Label in Name). Held in English and in each language the pill has
// been translated into.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import type { Locale } from '@/lib/i18n/locale'
import { PLANNED_LOCALES } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import { pass, pill, timer, timerOff } from './voice-rest.fixture'

const CATALOGS = import.meta.glob('/src/stores/voice-rest.messages.*.ts')
const catalogOf = (locale: Locale): string =>
  `/src/stores/voice-rest.messages.${locale}.ts`

afterEach(() => {
  cleanup()
  timerOff()
})

/**
 * The word on the button, and the part of its name before the colon, without
 * the space that French sets there.
 */
function namedBy(drawn: HTMLElement): [string, string] {
  const button = drawn.querySelector('button')
  const name = button?.getAttribute('aria-label') ?? ''
  return [
    button?.textContent ?? 'no button',
    name.slice(0, name.indexOf(':')).trimEnd(),
  ]
}

describe("the pill's button", () => {
  it('is named by the word on it, while the voice works and while it rests', async () => {
    const translated = PLANNED_LOCALES.filter(
      (locale) => catalogOf(locale) in CATALOGS,
    )
    await Promise.all(translated.map((locale) => CATALOGS[catalogOf(locale)]()))

    const named = (['en', ...translated] as const).flatMap((locale) =>
      withLocale(locale, () => {
        timer(5, 1)
        pass(60, 'singing')
        const working = namedBy(pill().element)
        pass(4 * 60, 'singing')
        return [working, namedBy(pill().element)]
      }),
    )

    expect(named.slice(0, 4)).toEqual([
      ['Rest', 'Rest'],
      ['Resume', 'Resume'],
      ['Descansar', 'Descansar'],
      ['Reanudar', 'Reanudar'],
    ])
    expect(named.filter(([word, name]) => word !== name)).toEqual([])
  })
})
