// ============================================================
// Room freshness upkeep — older rooms, language switch, reset, lobby count
// ============================================================

import type { OwnedItem } from '../games/content-sources'
import { customTopicId } from '../games/content-sources'
import { builtInPrompts } from '../games/debate/prompt-pool'
import type { RoomFreshness } from '../games/freshness'
import { emptyFreshness } from '../games/freshness'
import { officialTopicOf } from '../games/item-id'
import { builtInQuestions } from '../games/quiz/question-pool'
import type { GameRoomState } from './room-core'

/** A room as an older version may have stored it, without a history. */
export type StoredRoom = Omit<GameRoomState, keyof RoomFreshness> &
  Partial<RoomFreshness>

/** Gives a room without a history the one of its open game. */
export function reviveRoom(stored: StoredRoom): GameRoomState {
  const { quiz, debate } = stored
  const topicId = quiz?.round?.topicId
  return {
    ...emptyFreshness(),
    seenQuizQuestionIds: [...(quiz?.usedQuestionIds ?? [])],
    recentQuizTopicIds: topicId === undefined ? [] : [topicId],
    seenDebatePromptIds: [...(debate?.usedPromptIds ?? [])],
    seenDebateTwistIds: [...(debate?.usedTwistIds ?? [])],
    seenDebateWordIndices: [...(debate?.usedWordIndices ?? [])],
    ...stored,
  }
}

/** Drops what only means something in the previous content language. */
export function forgetContentLanguage(state: GameRoomState): void {
  state.seenDebateWordIndices = []
}

/** A new group is at the TV: nothing counts as played any more. */
export function forgetHistory(state: GameRoomState): void {
  Object.assign(state, emptyFreshness())
  for (const player of state.players) {
    player.lastPersonaId = null
    player.previousPersonaId = null
  }
}

const EVERY_TOPIC = { customOnly: false, selectedTopicIds: [] }

function countSeen(
  seenIds: readonly string[],
  builtIn: readonly { id: string; topicId: string }[],
  own: readonly OwnedItem[],
): Record<string, number> {
  const seen = new Set(seenIds)
  const sources = [
    ...builtIn.filter((item) => seen.has(item.id)).map((item) => item.topicId),
    ...own
      .filter((item) => seen.has(item.id))
      .map((item) => customTopicId(item.collectionId)),
    ...seenIds.flatMap((id) => officialTopicOf(id) ?? []),
  ]
  const counts: Record<string, number> = {}
  for (const id of sources) counts[id] = (counts[id] ?? 0) + 1
  return counts
}

/**
 * How much of each source this room has played in its current game. The host's
 * phone knows the published packs and what is ticked, so it does the sum.
 */
export function seenBySource(state: GameRoomState): Record<string, number> {
  const { contentPack, debateConfig, quizConfig } = state
  if (state.gameId === 'quiz') {
    const { preset, customQuestions } = quizConfig
    const deck = builtInQuestions({ ...EVERY_TOPIC, preset }, contentPack)
    return countSeen(state.seenQuizQuestionIds, deck, customQuestions)
  }
  const deck = builtInPrompts(EVERY_TOPIC, contentPack)
  return countSeen(state.seenDebatePromptIds, deck, debateConfig.customPrompts)
}
