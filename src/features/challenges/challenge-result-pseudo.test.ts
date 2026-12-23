// ============================================================
// A Legend's result in the pseudo-language: what is left in English
// ============================================================
//
// The headline and the line of each way a take can have gone are each one
// message (challenge-result.messages.ts), so nothing of them is left outside
// its brackets. The Legend's title stays as it was given, inside the line.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { challengeResultCopy } from './challenge-result-copy'
import type { ChallengeResult } from './challenge-result-store'

const TIERS: ChallengeResult['tier'][] = [
  'beat-founder',
  'completed',
  'attempted',
]

const words = (tier: ChallengeResult['tier']) =>
  challengeResultCopy({
    challengeId: 'legend-1',
    title: 'Vincero',
    score: 74,
    targetScore: 70,
    tier,
    badgeGranted: false,
  })

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  setAppLocale('en')
})

describe('the result’s words in the pseudo-language', () => {
  it.each(TIERS)(
    'says a take that went "%s" whole through the layer',
    (tier) => {
      const { headline, line } = words(tier)

      // One bracket round the whole of each, the score inside the line's,
      // before the line's own sign.
      expect(headline).toMatch(/^⟦[^⟦⟧]+⟧$/u)
      expect(line).toMatch(/^⟦[^⟦⟧]*74٪[^⟦⟧]*⟧$/u)
    },
  )
})
