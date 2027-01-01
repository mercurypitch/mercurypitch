// ── The website's feedback survey, in the phone app ──────────────────
//
// App.tsx compiles the survey into both, and a native build draws nothing here
// and carries none of its words. What would open it is held to a list in
// apps/mercurypitch/src/feedback-survey-fold.test.ts.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import UserSurveyModal from './UserSurveyModal'

afterEach(cleanup)

describe('the feedback survey in the phone app', () => {
  it.each(['onboarding', 'feedback'] as const)(
    'draws nothing, opened as %s',
    (mode) => {
      const { container } = render(() => (
        <UserSurveyModal mode={mode} onClose={() => {}} />
      ))

      expect(container.innerHTML).toBe('')
      expect(document.body.textContent).toBe('')
    },
  )
})
