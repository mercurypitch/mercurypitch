// ============================================================
// The help of every exercise, in the pseudo-language
// ============================================================
//
// Every drill of the website with its help open, turned with it up: each
// line comes through the language layer. The walk is held to every message,
// so one that no drill shows would be named here.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./exercise-voice-take', () => ({ keepExerciseVoiceTake: vi.fn() }))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))
vi.mock('./drill-help.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:drill-help',
    'DRILL_HELP',
    original,
  ),
)

import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { DRILLS, helpOf } from './exercise-help.fixture'

afterEach(cleanup)

describe('the help of every exercise, in the pseudo-language', () => {
  it.each(DRILLS)('turns what %s says of itself', (drill) => {
    const [before, after, plain] = turned(helpOf(drill))
    // A line in bold and three paragraphs, at the least.
    expect(before).toBeGreaterThan(3)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it('has no message that none of them shows', () => {
    forgetAsked()
    for (const drill of DRILLS) helpOf(drill)
    expect(neverAsked('i18n:drill-help')).toEqual([])
  })
})
