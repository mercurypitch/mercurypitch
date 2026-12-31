// ============================================================
// Balanced shuffled draw shared by Quiz and Debate — packs and topics take turns
// ============================================================
//
// Every topic, official pack and loaded collection is one bucket. A draw never
// repeats the last bucket while another one is open, prefers the bucket that has
// given the least, and picks a random item inside it. When packs and built-in
// topics are both on, the game runs in rounds: every pack gets one turn, the
// topics together get as many turns as there are packs, and the order inside a
// round is random after a pack has opened the game. Without rounds, 11 topics
// would leave a single pack one question in twelve.
//
// The state starts empty with every game. A caller that knows what earlier games
// in the room drew passes those buckets on, so a new game opens with others.

import { isPackTopic } from './content-sources'

export interface BalancedDrawState {
  /** Items given by each bucket since the pool was last refilled. */
  drawnByTopic?: Record<string, number>
  /** Bucket of the latest draw. */
  lastTopicId?: string
  /** Turns the packs still have in this round. */
  packTurns?: number
  /** Turns the built-in topics still have in this round. */
  topicTurns?: number
}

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
  rng: () => number,
): readonly string[] {
  const packs = open.filter(isPackTopic).length
  const topics = open.length - packs
  if (packs === 0 || topics === 0) return fresh
  const lanes = Math.min(packs, topics)
  const isOpening = state.packTurns === undefined
  let packTurns = Math.min(state.packTurns ?? 0, packs)
  let topicTurns = Math.min(state.topicTurns ?? 0, lanes)
  if (packTurns + topicTurns === 0) {
    packTurns = packs
    topicTurns = lanes
  }
  const wantsPack = isOpening || rng() * (packTurns + topicTurns) < packTurns
  const wanted = fresh.filter((id) => isPackTopic(id) === wantsPack)
  const takesPack = wanted.length > 0 ? wantsPack : !wantsPack
  state.packTurns = Math.max(0, packTurns - (takesPack ? 1 : 0))
  state.topicTurns = Math.max(0, topicTurns - (takesPack ? 0 : 1))
  return wanted.length > 0 ? wanted : fresh
}

/** Leaves out the latest buckets, but never more than half of what is on offer. */
function withoutRecent(
  ids: readonly string[],
  recentTopicIds: readonly string[],
): readonly string[] {
  const recent = recentTopicIds.filter((id) => ids.indexOf(id) !== -1)
  const resting = Math.min(recent.length, Math.floor(ids.length / 2))
  const latest = recent.slice(recent.length - resting)
  return ids.filter((id) => latest.indexOf(id) === -1)
}

function pickBucket(
  open: readonly string[],
  state: BalancedDrawState,
  rng: () => number,
  recentTopicIds: readonly string[],
): string {
  const lastTopicId =
    state.lastTopicId ?? recentTopicIds[recentTopicIds.length - 1]
  const other = open.filter((id) => id !== lastTopicId)
  const side = pickSide(open, other.length > 0 ? other : open, state, rng)
  const drawn = state.drawnByTopic ?? {}
  const least = side.reduce(
    (min, id) => Math.min(min, drawn[id] ?? 0),
    Number.POSITIVE_INFINITY,
  )
  const inTurn = side.filter((id) => (drawn[id] ?? 0) === least)
  return pickRandom(
    least === 0 ? withoutRecent(inTurn, recentTopicIds) : inTurn,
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

/**
 * Draws one item from the unused ones, or null when none are left. Buckets this
 * game has not opened yet wait if they are in `recentTopicIds`, newest last.
 */
export function drawBalanced<T>(
  unused: readonly T[],
  topicOf: (item: T) => string,
  state: BalancedDrawState,
  rng: () => number,
  recentTopicIds: readonly string[] = [],
): T | null {
  if (unused.length === 0) return null
  const open = [...new Set(unused.map(topicOf))]
  const topicId = pickBucket(open, state, rng, recentTopicIds)
  recordDraw(state, topicId)
  return pickRandom(
    unused.filter((item) => topicOf(item) === topicId),
    rng,
  )
}
