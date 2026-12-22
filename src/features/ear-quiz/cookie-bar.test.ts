// The quiz's one rule about the cookie bar (ear-quiz.css) names it by the root
// it is mounted in, which is another file's. This holds the rule to the real
// bar: the browser test (src/e2e/ear-quiz.spec.ts) has one standing in, since
// its build mounts none.

import { screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { setupConsent } from '@/components/ConsentBanner'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  CONSENT_PREVIEW: true,
}))

it('names the cookie bar as the app mounts it', () => {
  vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(
    () =>
      ({
        resolvedOptions: () => ({ timeZone: 'Europe/Zagreb' }),
      }) as unknown as Intl.DateTimeFormat,
  )
  setupConsent()

  const sheet = readFileSync('src/features/ear-quiz/ear-quiz.css', 'utf8')
  const named = /body:has\([^{]+?\)\s+(#[^{]+?)\s*\{/.exec(sheet)?.[1]
  const bar = screen.getByRole('dialog', { name: 'Cookie consent' })
  expect(named).toBeDefined()
  expect(bar.matches(named ?? '')).toBe(true)
})
