// ============================================================
// The Ear Quiz's doors into the app: the Ear Lab, and a drill a round
// ============================================================
//
// Hairline and the Grid ask the quiz's own question with no end to it, and
// Span grows the tune. The addresses are the app's exercise slugs
// (features/exercises/slug-map.ts), written out here because that map brings
// the exercises' own modules with it; slug-map.test.ts holds the two
// together.

import type { RoundId } from '@/lib/ear/quiz-rounds'

export const EAR_LAB = '/ear-lab'

export const DRILL_ADDRESS: Readonly<Record<RoundId, string>> = {
  tones: '/exercises/which-tone-is-higher',
  clicks: '/exercises/which-click-is-off',
  tune: '/exercises/tap-the-tune-back',
}
