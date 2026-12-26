// ============================================================
// A moment's numbers in Spanish, on its card and on the page
// ============================================================
//
// "82 %" there, with a space that does not break, and "+3,5" for a best by
// three points and a half. The pseudo-language's walks find a number that
// code writes by hand; here every moment the model can make is drawn on its
// share card in Spanish, described for a screen reader, and read as the page
// takes it. The phone's Progress page itself is in
// apps/mercurypitch/src/shell/numbers-spanish.test.tsx.
//
// They are made once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'
import { ENGLISH_NUMBER } from '@/tests/helpers/english-numbers'
import type { MomentName } from './progress-moments.fixture'
import { MOMENT_NAMES, momentIn } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'
import { progressMomentToView } from './progress-view-model'
import { describeProgressShareMoment, renderProgressShareCard, } from './share-card'

/** What a moment says: on its card, to a screen reader, and on the page. */
async function said(name: MomentName): Promise<string[]> {
  const { model, moment } = momentIn(name)
  const shared = buildProgressShareMoment(moment, model)
  const canvas = recordingContext()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    canvas.ctx as never,
  )
  await renderProgressShareCard(shared, 'square', { backgroundUrl: null })
  const { evidence } = progressMomentToView(model, moment)
  return [
    ...canvas.texts.map(({ text }) => text),
    describeProgressShareMoment(shared),
    ...evidence.map(({ label, value }) => `${label}: ${value}`),
  ]
}

const walked = new Map<MomentName, string[]>()

beforeAll(async () => {
  await loadLocale('es')
  setAppLocale('es')
  for (const name of MOMENT_NAMES) walked.set(name, await said(name))
})

afterAll(() => {
  setAppLocale('en')
  vi.restoreAllMocks()
})

describe("a moment's numbers in Spanish", () => {
  it('are Spanish wherever a moment is told', () => {
    const english = [...walked].flatMap(([name, lines]) =>
      lines
        .filter((line) => ENGLISH_NUMBER.test(line))
        .map((line) => `${name}: ${line}`),
    )
    expect(walked.size).toBe(MOMENT_NAMES.length)
    expect(english).toEqual([])
  })

  it.each([
    [
      'a best by 3.5 points',
      ['64,5\u00a0%', '61\u00a0%', '+3,5', 'Diferencia: 3,5 puntos'],
    ],
    ['every measure moved', ['+4\u00a0pts', '−1,5\u00a0pts']],
    ['a challenge', ['82\u00a0% en Octave Leap', '82\u00a0%', '80\u00a0%']],
    ['practice with a score', ['Última práctica: 82\u00a0%']],
  ] as const)('say so on %s', (name, numbers) => {
    expect(walked.get(name)).toEqual(expect.arrayContaining([...numbers]))
  })
})
