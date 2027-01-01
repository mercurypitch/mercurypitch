// ============================================================
// Room freshness — what one TV room has already played, across its games
// ============================================================
//
// The lists live on the room: they outlast a game, the lobby and a switch to
// the other game, and disappear when the room ends. They run oldest first. A
// draw never clears them. Once a whole selection was played, its own oldest
// items come back and every other pack keeps its past.

/** Entries per list. A question or prompt takes two: its id and its words. */
export const SEEN_LIMIT = 1000
export const RECENT_TOPICS_LIMIT = 3
export const RECENT_PAIRS_LIMIT = 30

/** Part of a played-out pool that a draw picks from, oldest first. */
const RECYCLE_SHARE = 0.35
const RECYCLE_MIN = 3
/** What was on screen in the last two rounds does not come straight back. */
const JUST_PLAYED = 2

/** A repeat run through one pool, after everything in it was played. */
export interface PoolPass {
  /** Fingerprint of the pool: another selection starts a pass of its own. */
  pool: string
  /** Items still to come before the pool starts over again. */
  left: number
}

export interface RoomFreshness {
  seenQuizQuestionIds: string[]
  seenDebatePromptIds: string[]
  seenDebateTwistIds: string[]
  /** Positions in the word list of the room's content language. */
  seenDebateWordIndices: number[]
  recentQuizTopicIds: string[]
  /** Debaters who faced each other, as sorted `a|b` guest ids. */
  recentDebatePairKeys: string[]
  quizPass: PoolPass | null
  debatePass: PoolPass | null
}

export function emptyFreshness(): RoomFreshness {
  return {
    seenQuizQuestionIds: [],
    seenDebatePromptIds: [],
    seenDebateTwistIds: [],
    seenDebateWordIndices: [],
    recentQuizTopicIds: [],
    recentDebatePairKeys: [],
    quizPass: null,
    debatePass: null,
  }
}

/** Short stable hash (FNV-1a) for ids and pool keys, not for secrets. */
export function fingerprint(text: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

/**
 * History entry for what an item says. Several packs, or a pack and the built-in
 * deck, can hold the same question under ids of their own: whichever copy was
 * played, the others are played too.
 */
export function wordsMark(words: string): string {
  return `words:${fingerprint(words)}`
}

/** `wordsMark` for a deck's items, worked out once for each: every draw asks for
 * the marks of its whole pool. */
export function marksOf<T extends object>(
  wordsOf: (item: T) => string,
): (item: T) => string {
  const known = new WeakMap<T, string>()
  return (item) => {
    const mark = known.get(item) ?? wordsMark(wordsOf(item))
    known.set(item, mark)
    return mark
  }
}

/** Moves `id` to the newest end of a list and drops the oldest above `limit`. */
export function remember<Id>(list: Id[], id: Id, limit = SEEN_LIMIT): void {
  forget(list, id)
  list.push(id)
  if (list.length > limit) list.splice(0, list.length - limit)
}

function forget<Id>(list: Id[], id: Id): void {
  const at = list.indexOf(id)
  if (at !== -1) list.splice(at, 1)
}

export interface FreshMemory<Id> {
  /** Room history, oldest first. */
  seen: Id[]
  /** Played to the end in the current game. */
  played: Id[]
  pass?: PoolPass | null
}

export interface FreshDraw<T> {
  item: T
  /** Pass to keep for the next draw; null while unseen items are left. */
  pass: PoolPass | null
  /** True for the one draw that starts the pool over. */
  hasWrapped: boolean
}

/** Repeat candidates, best first: due in this pass, not yet played tonight. */
function recycledItems<T>(
  oldestFirst: readonly T[],
  left: number,
  isPlayed: (item: T) => boolean,
  isAllowed: (item: T) => boolean,
): T[] {
  const total = oldestFirst.length
  const resting = Math.min(JUST_PLAYED, total - 1)
  const due = oldestFirst.slice(0, Math.min(left, total - resting))
  const tiers = [
    due.filter((item) => !isPlayed(item)),
    oldestFirst.filter((item) => !isPlayed(item)),
    due,
    oldestFirst,
  ].map((tier) => tier.filter(isAllowed))
  const size = Math.max(RECYCLE_MIN, Math.ceil(total * RECYCLE_SHARE))
  return (tiers.find((tier) => tier.length > 0) ?? []).slice(0, size)
}

/**
 * Draws one item and remembers it: something this room has not seen while there
 * is any, otherwise one of the items it saw longest ago. `choose` picks among
 * the candidates and hears when the pool starts over. A skipped item counts as
 * seen and is never the answer to its own skip. Returns null when the pool has
 * nothing else to offer. `markOf` also finds an item that was played as another
 * source's copy.
 */
export function drawFresh<T, Id extends string | number>(
  pool: readonly T[],
  idOf: (item: T) => Id,
  memory: FreshMemory<Id>,
  choose: (candidates: readonly T[], hasWrapped: boolean) => T | null,
  skippedId?: Id,
  markOf: (item: T) => Id = idOf,
): FreshDraw<T> | null {
  const seenAt = new Map(memory.seen.map((id, at) => [id, at]))
  const lastSeen = (item: T): number =>
    Math.max(seenAt.get(idOf(item)) ?? -1, seenAt.get(markOf(item)) ?? -1)
  const played = new Set(memory.played)
  const isPlayed = (item: T): boolean => played.has(idOf(item))
  const isAllowed = (item: T): boolean => idOf(item) !== skippedId
  const draw = (candidates: readonly T[], hasWrapped: boolean): T | null => {
    const item = candidates.length > 0 ? choose(candidates, hasWrapped) : null
    if (item === null) return null
    if (skippedId !== undefined) {
      const skipped = pool.find((other) => idOf(other) === skippedId)
      if (skipped !== undefined) remember(memory.seen, markOf(skipped))
      remember(memory.seen, skippedId)
      forget(memory.played, skippedId)
    }
    remember(memory.seen, markOf(item))
    remember(memory.seen, idOf(item))
    remember(memory.played, idOf(item))
    return item
  }

  const unseen = pool.filter(
    (item) => isAllowed(item) && !isPlayed(item) && lastSeen(item) === -1,
  )
  if (unseen.length > 0) {
    const item = draw(unseen, false)
    return item === null ? null : { item, pass: null, hasWrapped: false }
  }

  const key = fingerprint(pool.map(markOf).sort().join('|'))
  const current = memory.pass ?? null
  const hasWrapped =
    current === null || current.pool !== key || current.left <= 0
  const left = hasWrapped ? pool.length : current.left
  const oldestFirst = [...pool].sort((a, b) => lastSeen(a) - lastSeen(b))
  const item = draw(
    recycledItems(oldestFirst, left, isPlayed, isAllowed),
    hasWrapped,
  )
  if (item === null) return null
  const isDue = oldestFirst.indexOf(item) < left
  return {
    item,
    pass: { pool: key, left: isDue ? left - 1 : left },
    hasWrapped,
  }
}
