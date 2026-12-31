// ── "Your mic is open in another tab", in the phone app ──────────────
//
// The app has no tabs, so it never asks this (lib/mic-lock.ts).

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import { setMicBlockedBy } from '@/stores/mic-store'
import { MicHandoffPrompt } from './MicHandoffPrompt'

afterEach(() => {
  cleanup()
  setMicBlockedBy(null)
})

it('asks nothing in the app', () => {
  setMicBlockedBy({ tabId: 'other', label: 'Practice', at: Date.now() })

  const { container } = render(() => <MicHandoffPrompt />)

  expect(document.body.textContent).toBe('')
  expect(container.innerHTML).toBe('')
})
