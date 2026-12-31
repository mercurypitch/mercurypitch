// ============================================================
// Kviz na Eks question pool — built-in topics, official packs and own questions
// ============================================================
//
// Turns the lobby selection into the questions a session may draw. The phone
// picker and the TV lobby count with the same functions, so the number the host
// reads is the number in play.

import type { GamesLocale } from '../../src/i18n'
import type { ContentSelection } from '../content-sources'
import { builtInTopicsOn, customTopicId, customTopicName, isPackTopic, itemsInPlay, mergeSources, normTextKey, officialTopicId, } from '../content-sources'
import { quizDeckForPack } from './content-packs'
import { customToQuestion } from './quiz-custom'
import { isQuizPresetId } from './topics'
import type { QuizConfig, QuizPresetId, QuizQuestion, QuizTag } from './types'
import { hasQuizVoice } from './voice-demo'

type BuiltInSelection = Pick<
  ContentSelection,
  'customOnly' | 'selectedTopicIds'
> & { preset: QuizPresetId }

/** Quiz content of one session, kept on the server. */
export interface LiveQuizContent {
  liveQuestions?: readonly QuizQuestion[]
  liveTopicNames?: Record<string, string>
}

export function resolvePresetForPack(
  patchPreset: unknown,
  currentPreset: unknown,
  contentPack: GamesLocale,
): QuizPresetId {
  const raw: QuizPresetId = isQuizPresetId(patchPreset)
    ? patchPreset
    : isQuizPresetId(currentPreset)
      ? currentPreset
      : 'all'
  const hrOnly = raw === 'croatia' || raw === 'voice_demo'
  return contentPack === 'en' && hrOnly ? 'all' : raw
}

function hasAnyTag(q: QuizQuestion, wanted: readonly QuizTag[]): boolean {
  const tags = q.tags ?? []
  return wanted.some((tag) => tags.indexOf(tag) !== -1)
}

function matchesPreset(q: QuizQuestion, preset: QuizPresetId): boolean {
  switch (preset) {
    case 'all':
      return true
    case 'party_fun':
      return (
        q.kind === 'estimate' ||
        q.kind === 'two_lies' ||
        hasAnyTag(q, ['party', 'spicy', 'guinness'])
      )
    case 'croatia':
      return hasAnyTag(q, ['croatia'])
    case 'hard':
      return hasAnyTag(q, ['hard'])
    case 'world_history':
      return hasAnyTag(q, ['world', 'history', 'guinness'])
    case 'estimates':
      return q.kind === 'estimate'
    case 'voice_demo':
      return hasQuizVoice(q.id)
  }
}

/** How many built-in questions each topic has under a question filter. */
export function builtInTopicCounts(
  preset: QuizPresetId,
  contentPack: GamesLocale,
): Record<string, number> {
  const active = resolvePresetForPack(preset, 'all', contentPack)
  const counts: Record<string, number> = {}
  for (const q of quizDeckForPack(contentPack).questions) {
    if (matchesPreset(q, active)) {
      counts[q.topicId] = (counts[q.topicId] ?? 0) + 1
    }
  }
  return counts
}

/** Built-in questions in play for the selected topics and question filter. */
export function builtInQuestions(
  selection: BuiltInSelection,
  contentPack: GamesLocale,
): readonly QuizQuestion[] {
  if (!builtInTopicsOn(selection)) return []
  const { questions } = quizDeckForPack(contentPack)
  const topics = new Set(selection.selectedTopicIds)
  const inTopics =
    topics.size === 0 ? questions : questions.filter((q) => topics.has(q.topicId))
  const preset = resolvePresetForPack(selection.preset, 'all', contentPack)
  const filtered = inTopics.filter((q) => matchesPreset(q, preset))
  return filtered.length > 0 ? filtered : inTopics
}

function ownQuestions(config: QuizConfig, locale: GamesLocale): QuizQuestion[] {
  return itemsInPlay(config.customQuestions, config).map((item) => ({
    ...customToQuestion(item, locale),
    topicId: customTopicId(item.collectionId),
  }))
}

function correctAnswerOf(q: QuizQuestion): string {
  if (q.kind === 'type') return q.displayAnswer
  if (q.kind === 'estimate') return `${q.answer} ${q.unit}`
  if (q.kind === 'image') return q.options[q.correctIndex]?.label ?? ''
  return q.options[q.correctIndex] ?? ''
}

/**
 * Two packs may bring the same question with other wrong answers. The right
 * answer has to match too, because "Two lies and a truth" prompts repeat.
 */
function questionKey(q: QuizQuestion): string {
  return `${normTextKey(q.prompt)}|${normTextKey(correctAnswerOf(q))}`
}

/** Every question a session may draw; without `live` the official packs are left out. */
export function buildQuestionPool(
  config: QuizConfig,
  contentPack: GamesLocale = 'hr',
  locale: GamesLocale = 'hr',
  live: LiveQuizContent = {},
): QuizQuestion[] {
  const loadedTopicId = officialTopicId(config.officialPackSlug ?? '')
  const official = (live.liveQuestions ?? []).filter(
    (q) => q.topicId !== loadedTopicId,
  )
  return mergeSources(
    [...ownQuestions(config, locale), ...official],
    builtInQuestions(config, contentPack),
    questionKey,
  )
}

/** Name of a question's pack, collection or topic for the TV header. */
export function quizTopicName(
  topicId: string,
  config: QuizConfig,
  live: LiveQuizContent,
  contentPack: GamesLocale = 'hr',
  locale: GamesLocale = 'hr',
): string {
  const en = locale === 'en'
  const official = live.liveTopicNames?.[topicId]
  if (official !== undefined) return official
  if (isPackTopic(topicId)) {
    return customTopicName(
      topicId,
      config,
      en ? 'Host question' : 'Pitanje domaćina',
    )
  }
  return (
    quizDeckForPack(contentPack).topics.find((t) => t.id === topicId)?.name ??
    (en ? 'Quiz mix' : 'Kviz miks')
  )
}
