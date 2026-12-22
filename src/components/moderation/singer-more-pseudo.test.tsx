// ============================================================
// The "..." beside a singer, in the pseudo-language
// ============================================================
//
// Its name is all a screen reader has of it, and the singer's own name in it
// is nobody's to translate. The button is drawn in English and the app is
// turned under it, as a language changed in Settings turns a board that is
// open behind it.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { plainIn } from '@/tests/helpers/plain-letters'
import { SingerMoreButton } from './SingerMoreButton'

afterEach(() => {
  cleanup()
  resetLocaleForTests()
})

describe('the button beside a singer', () => {
  it("is named in the language of the app, and keeps the singer's name", () => {
    const { container } = render(() => (
      <SingerMoreButton subject={{ userId: 'user-9', displayName: 'Ada' }} />
    ))
    const button = screen.getByRole('button')
    expect(button.getAttribute('aria-label')).toBe('More about Ada')

    setAppLocale('en-XA')

    expect(button.getAttribute('aria-label')).toContain('Ada')
    expect(plainIn(container, ['Ada'])).toEqual([])
  })
})
