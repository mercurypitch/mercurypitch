// ============================================================
// The result's words, per tier
// ============================================================
//
// One line each for a run that beat the Founder, a run that met the
// target and a run that fell short, with the take's own numbers in it.

import { describe, expect, it } from 'vitest'
import { challengeResultCopy } from './challenge-result-copy'
import type { ChallengeResult } from './challenge-result-store'

function result(tier: ChallengeResult['tier'], score: number): ChallengeResult {
  return {
    challengeId: 'legend-week-12',
    title: 'The Show Must Go On',
    score,
    targetScore: 70,
    tier,
    badgeGranted: false,
  }
}

describe('challengeResultCopy', () => {
  it('says the Founder has someone to chase when the Founder is beaten', () => {
    expect(challengeResultCopy(result('beat-founder', 96))).toEqual({
      headline: 'You beat the Founder',
      line: '96% on "The Show Must Go On". Now the Founder has someone to chase.',
    })
  })

  it('names the target a completed run cleared', () => {
    expect(challengeResultCopy(result('completed', 82))).toEqual({
      headline: 'Legend complete',
      line: '82% on "The Show Must Go On" (target was 70%). That run is on the board.',
    })
  })

  it('names what the Legend asks for when the run falls short', () => {
    expect(challengeResultCopy(result('attempted', 55))).toEqual({
      headline: 'Not this time',
      line: 'You reached 55%. The Legend asks for 70%. Every run trains the climb.',
    })
  })
})
