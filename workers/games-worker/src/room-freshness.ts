// ============================================================
// Room freshness upkeep — older rooms, language switch, reset, lobby count
// ============================================================

import { customTopicId } from '../games/content-sources'
import { builtInPrompts, statementKey } from '../games/debate/prompt-pool'
import type { RoomFreshness } from '../games/freshness'
import { emptyFreshness, wordsMark } from '../games/freshness'
import { officialTopicOf } from '../games/item-id'
import { builtInQuestions, questionKey } from '../games/quiz/question-pool'
import { customToQuestion } from '../games/quiz/quiz-custom'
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

interface CountedItem {
  id: string
  /** Topic or collection it counts for. */
  source: string
  words: string
}

function countSeen(
  seenIds: readonly string[],
  items: readonly CountedItem[],
): Record<string, number> {
  const seen = new Set(seenIds)
  const sources = [
    ...items
      .filter(({ id, words }) => seen.has(id) || seen.has(wordsMark(words)))
      .map((item) => item.source),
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
  const { contentPack, debateConfig, locale, quizConfig } = state
  if (state.gameId === 'quiz') {
    const { preset, customQuestions } = quizConfig
    const deck = builtInQuestions({ ...EVERY_TOPIC, preset }, contentPack)
    return countSeen(state.seenQuizQuestionIds, [
      ...deck.map((q) => ({
        id: q.id,
        source: q.topicId,
        words: questionKey(q),
      })),
      ...customQuestions.map((own) => ({
        id: own.id,
        source: customTopicId(own.collectionId),
        words: questionKey(customToQuestion(own, locale)),
      })),
    ])
  }
  return countSeen(state.seenDebatePromptIds, [
    ...builtInPrompts(EVERY_TOPIC, contentPack).map((prompt) => ({
      id: prompt.id,
      source: prompt.topicId,
      words: statementKey(prompt.statement),
    })),
    ...debateConfig.customPrompts.map((own) => ({
      id: own.id,
      source: customTopicId(own.collectionId),
      words: statementKey(own.statement),
    })),
  ])
}
