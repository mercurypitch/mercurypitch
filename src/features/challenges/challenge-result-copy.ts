// ============================================================
// The result's words, per tier — pure, for every surface that shows one
// ============================================================
//
// The app's result card and the native Legend room say the same thing about
// the same take, in the words of challenge-result.messages.ts. Kept out of
// ChallengeResultCard.tsx so the room can read it without the card, its
// portal and its stores.

import { CHALLENGE_RESULT } from './challenge-result.messages'
import type { ChallengeResult } from './challenge-result-store'

/** Headline + line per tier, pure for tests. */
export function challengeResultCopy(result: ChallengeResult): {
  headline: string
  line: string
} {
  const { tier, score, title, targetScore: target } = result
  return {
    headline: CHALLENGE_RESULT.headline(tier),
    line: CHALLENGE_RESULT.line(tier, { score, title, target }),
  }
}
