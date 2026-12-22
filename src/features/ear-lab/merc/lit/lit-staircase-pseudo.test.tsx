// ============================================================
// The plate's staircases in the pseudo-language
// ============================================================
//
// One run's and a calibration's (LitStaircase.tsx), drawn in English and
// turned to the pseudo-language as they stand. Neither has a word in it: what
// is walked is their names to a screen reader, and the walk is held to every
// message of their module. A track is named by its letter in every language.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, expect, it, vi } from 'vitest'
import type { TracePoint } from '@/features/ear-lab/stage-room'
import { formatFixed } from '@/lib/i18n/format'
import { PSEUDO_LOCALE, setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { STILL_MS } from './clock'
import { LitStaircase, LitTracks } from './LitStaircase'

vi.mock('./lit-staircase.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ LIT_STAIRCASE: object }>()
  return {
    LIT_STAIRCASE: noteAsked('i18n:ear-lit-staircase', module.LIT_STAIRCASE),
  }
})

afterEach(cleanup)

const RUN: TracePoint[] = [
  { level: 50, turn: false, correct: true },
  { level: 42, turn: true, correct: false },
  { level: 50, turn: false, correct: false },
]

const names = (): string[] =>
  screen
    .getAllByRole('img')
    .map((drawing) => drawing.getAttribute('aria-label') ?? '')

it('names a run and a calibration through the language layer', () => {
  render(() => (
    <>
      <LitStaircase points={RUN} reading={46} unitShort="" t={STILL_MS} />
      <LitTracks
        tracks={[RUN, [], RUN]}
        readings={[formatFixed(9.4, 1), null, formatFixed(9.9, 1)]}
        unitShort=""
        t={STILL_MS}
      />
    </>
  ))
  expect(names()).toEqual([
    'The staircase: 3 answers, 1 turn, 2 misses',
    'The three tracks: A 9.4, B no reading, C 9.9',
  ])

  setAppLocale(PSEUDO_LOCALE)
  for (const name of names()) {
    expect(name).toMatch(/^⟦.*⟧$/u)
    expect(name.replaceAll(/\b[ABC]\b/gu, '')).not.toMatch(/[a-z]|\d\.\d/iu)
  }
  expect(neverAsked('i18n:ear-lit-staircase')).toEqual([])
})
