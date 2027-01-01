// ============================================================
// What a reset says it is doing, in another language
// ============================================================
//
// The danger zone draws the name of each step as the step is reported. So the
// name is read then, and not when the steps were put together.

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/reset-steps.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:reset-steps',
    'RESET_STEP',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import type { ResetStep } from '@/lib/reset-app-data'
import { RESET_STEPS } from '@/lib/reset-app-data'
import { neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'

afterEach(() => setAppLocale('en'))

describe('the steps of a reset, in another language', () => {
  it('are named in the language of the moment', () => {
    const steps = Object.values(RESET_STEPS).flat()
    const names = (): string[] => steps.map(({ label }: ResetStep) => label)
    expect(names()).toContain('Closing the database…')

    setAppLocale('en-XA')

    expect(names().filter((name) => holdsPlain(name))).toEqual([])
    expect(neverAsked('i18n:reset-steps')).toEqual([])
  })
})
