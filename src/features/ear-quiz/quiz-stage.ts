// The Ear Lab's instruments, loaded once somebody is about to need them: the
// page's first paint carries none of them (ear-lab/merc/QuizStage.tsx says
// why they may only come this way).

import { lazy } from 'solid-js'

export const QuizStage = lazy(async () => {
  const { QuizStage } = await import('@/features/ear-lab/merc/QuizStage')
  return { default: QuizStage }
})
