// ============================================================
// Balanced shuffled draw shared by Quiz and Debate — packs and topics take turns
// ============================================================
//
// Every topic, official pack and loaded collection is one bucket. A draw never
// repeats the last bucket while another one is open, prefers the bucket that has
// given the least, and picks a random item inside it. Packs and built-in topics
// also take turns as two sides: each pack is one lane, and the built-in topics
// get as many lanes as there are packs. Without that, 11 topics would leave a
// single pack one question in twelve.

import { isPackTopic } from './content-sources'

export interface BalancedDrawState {
  /** Items given by each bucket since the pool was last refilled. */
  drawnByTopic?: Record<string, number>
  /** Bucket of the latest draw. */
  lastTopicId?: string
  /** Share of a turn the packs have saved up; a full 1 buys the next draw. */
  packCredit?: number
}

const FIRST_TURN_CREDIT = 0.5
const FULL_TURN = 1 - 1e-9

export function pickRandom<T>(items: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * items.length)
  return items[Math.min(items.length - 1, Math.max(0, index))] as T
}

export function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)))
    const tmp = copy[i] as T
    copy[i] = copy[j] as T
    copy[j] = tmp
  }
  return copy
}

/** Narrows the buckets to the side (packs or built-in topics) whose turn it is. */
function pickSide(
  open: readonly string[],
  fresh: readonly string[],
  state: BalancedDrawState,
): readonly string[] {
  const packs = open.filter(isPackTopic).length
  const topics = open.length - packs
  if (packs === 0 || topics === 0) return fresh
  const credit =
    (state.packCredit ?? FIRST_TURN_CREDIT) +
    packs / (packs + Math.min(packs, topics))
  const wantsPack = credit >= FULL_TURN
  const wanted = fresh.filter((id) => isPackTopic(id) === wantsPack)
  const takesPack = wanted.length > 0 ? wantsPack : !wantsPack
  state.packCredit = takesPack ? credit - 1 : credit
  return wanted.length > 0 ? wanted : fresh
}

function pickBucket(
  open: readonly string[],
  state: BalancedDrawState,
  rng: () => number,
): string {
  const other = open.filter((id) => id !== state.lastTopicId)
  const side = pickSide(open, other.length > 0 ? other : open, state)
  const drawn = state.drawnByTopic ?? {}
  const least = side.reduce(
    (min, id) => Math.min(min, drawn[id] ?? 0),
    Number.POSITIVE_INFINITY,
  )
  return pickRandom(
    side.filter((id) => (drawn[id] ?? 0) === least),
    rng,
  )
}

/** Counts a draw, also for items picked without {@link drawBalanced}. */
export function recordDraw(state: BalancedDrawState, topicId: string): void {
  const drawn = state.drawnByTopic ?? {}
  drawn[topicId] = (drawn[topicId] ?? 0) + 1
  state.drawnByTopic = drawn
  state.lastTopicId = topicId
}

/** Draws one item from the unused ones, or null when none are left. */
export function drawBalanced<T>(
  unused: readonly T[],
  topicOf: (item: T) => string,
  state: BalancedDrawState,
  rng: () => number,
): T | null {
  if (unused.length === 0) return null
  const open = [...new Set(unused.map(topicOf))]
  const topicId = pickBucket(open, state, rng)
  recordDraw(state, topicId)
  return pickRandom(
    unused.filter((item) => topicOf(item) === topicId),
    rng,
  )
}
