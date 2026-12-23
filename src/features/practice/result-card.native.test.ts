// The app draws no result card, so none is ever up there: its setting comes
// to a phone with the account, and a result it kept must hold up no key of a
// tablet's keyboard and no prompt.

import { afterEach, expect, it, vi } from 'vitest'
import { setShowPracticeResultPopup } from '@/stores/settings-store'
import { shownOnCard } from './result-card'

vi.mock('@/lib/native-build', () => ({
  IS_NATIVE_BUILD: true,
  CAN_TAKE_PAYMENT: false,
}))

afterEach(() => {
  setShowPracticeResultPopup(false)
})

it('shows no result on a card in the app, whatever the setting says', () => {
  const card = shownOnCard(() => ({ score: 82 }))
  expect(card()).toBe(null)
  setShowPracticeResultPopup(true)
  expect(card()).toBe(null)
})
