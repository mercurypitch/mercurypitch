// ============================================================
// Where a run slipped: this run's misses as counts, never rates.
//
// The Ear Report ranks a lifetime of confusions by rate
// (lib/ear/confusion-report.ts). A plate has one run, a dozen
// answers at most, and a rate over two attempts would claim more
// than it knows; so it says what happened and how often: "Fa heard
// as Sol, twice". The native room's rated plate reads it, and a slip
// between two of the drill's items offers practice on just those two
// (pair-practice.ts), so each keeps the ids behind its words.
//
// A slip is one thing taken for another. A sung answer in which the
// microphone heard no note is a miss, and its round says so; it is no
// slip, or the plate would tell a singer that they heard "Do Re Mi" as
// "nothing the mic could hear".
// ============================================================

import { NOTHING_HEARD } from '@/lib/ear/phrase'

export interface Slip {
  expected: string
  answered: string
  count: number
  /** The ids behind the words, for a practice on the two. */
  expectedId: string
  answeredId: string
}

/** The outcomes a run keeps: what was asked, what was answered. */
interface Answered {
  correct: boolean
  expected: string
  answered: string | null
}

/** Most frequent first, then in the order they first happened; at most
 *  `limit`. `nameOf` turns an id into the words the plate prints. */
export function runSlips(
  outcomes: readonly Answered[],
  nameOf: (id: string) => string,
  limit = 3,
): Slip[] {
  const order: string[] = []
  const counts = new Map<string, Slip>()
  for (const outcome of outcomes) {
    if (outcome.correct || outcome.answered === null) continue
    if (outcome.answered === outcome.expected) continue
    if (outcome.answered === NOTHING_HEARD) continue
    const key = `${outcome.expected}>${outcome.answered}`
    const found = counts.get(key)
    if (found) {
      found.count += 1
      continue
    }
    order.push(key)
    counts.set(key, {
      expected: nameOf(outcome.expected),
      answered: nameOf(outcome.answered),
      count: 1,
      expectedId: outcome.expected,
      answeredId: outcome.answered,
    })
  }
  return order
    .map((key, index) => ({ slip: counts.get(key) as Slip, index }))
    .sort((a, b) => b.slip.count - a.slip.count || a.index - b.index)
    .slice(0, limit)
    .map(({ slip }) => slip)
}

/** An identification run's outcomes, as the plate's slips. */
export function slipsOf(
  outcomes: ReadonlyArray<{
    expectedId: string
    answeredId: string
    correct: boolean
  }>,
  nameOf: (id: string) => string,
): Slip[] {
  return runSlips(
    outcomes.map((outcome) => ({
      correct: outcome.correct,
      expected: outcome.expectedId,
      answered: outcome.answeredId,
    })),
    nameOf,
  )
}
