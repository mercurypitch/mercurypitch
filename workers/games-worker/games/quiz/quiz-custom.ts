// ============================================================
// Kviz na Eks custom question & custom collection builders
// ============================================================

import { computeEstimateBounds, PARTY_PACK_TEXT_LIMITS, } from '../../../../src/lib/party-game-packs'
import type { GamesLocale } from '../../src/i18n'
import type { GamesErrorCode } from '../../src/protocol'
import { dropAllCollections, dropCollection, endCustomOnlyWithoutItems, isCollectionId, OWN_ITEMS_ID, putCollection, removeOwnItem, switchOn, } from '../content-sources'
import { officialItemId, ownItemId } from '../item-id'
import type { CustomQuizQuestion, CustomQuizQuestionKind, QuizConfig, QuizQuestion, } from './types'
import { DEFAULT_QUIZ_CONFIG } from './types'

export const QUIZ_LIMITS = {
  maxCustomQuestions: 50,
  maxCollectionQuestions: 100,
  maxQuestionCount: 100,
  maxPromptLength: PARTY_PACK_TEXT_LIMITS.quizPrompt,
  maxOptionLength: PARTY_PACK_TEXT_LIMITS.quizOption,
  maxAnswerLength: PARTY_PACK_TEXT_LIMITS.quizAnswerText,
  maxTypedAnswerLength: PARTY_PACK_TEXT_LIMITS.quizTypedAnswer,
  maxUnitLength: PARTY_PACK_TEXT_LIMITS.quizUnit,
  maxHintLength: PARTY_PACK_TEXT_LIMITS.quizHint,
  maxExplanationLength: PARTY_PACK_TEXT_LIMITS.quizExplanation,
} as const

export interface CustomQuizQuestionInput {
  /** Id inside its published pack; only read together with that pack. */
  id?: string
  kind: CustomQuizQuestionKind
  prompt: string
  options?: readonly string[]
  correctIndex?: number
  answerText?: string
  answer?: number
  unit?: string
  min?: number
  max?: number
  hint?: string
  explanation?: string
}

export type QuizCustomOutcome =
  | { ok: true; nextAlarmAt: number | null }
  | { ok: false; error: GamesErrorCode }

const OK: QuizCustomOutcome = { ok: true, nextAlarmAt: null }
const fail = (error: GamesErrorCode): QuizCustomOutcome => ({
  ok: false,
  error,
})

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)))
}

function estimateBounds(
  answer: number,
  rawMin: number | undefined,
  rawMax: number | undefined,
): { min: number; max: number } {
  return computeEstimateBounds(answer, rawMin, rawMax)
}

function customTypeToQuestion(
  custom: CustomQuizQuestion,
  hint1: string,
  explanation: string,
  en: boolean,
): QuizQuestion {
  const raw = (custom.answerText ?? '').trim()
  const accepted = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '')
  const displayAnswer = accepted[0] ?? raw
  const firstChar = displayAnswer.charAt(0).toUpperCase()
  const hint2 = en
    ? `Starts with "${firstChar}".`
    : `Počinje na slovo "${firstChar}".`
  return {
    id: custom.id,
    topicId: 'custom',
    kind: 'type',
    prompt: custom.prompt,
    accepted: accepted.length > 0 ? accepted : [displayAnswer],
    displayAnswer,
    hints: [hint1, hint2],
    explanation,
  }
}

function customEstimateToQuestion(
  custom: CustomQuizQuestion,
  hint1: string,
  explanation: string,
  en: boolean,
): QuizQuestion {
  const answer =
    typeof custom.answer === 'number' && Number.isFinite(custom.answer)
      ? custom.answer
      : 0
  const { min, max } = estimateBounds(answer, custom.min, custom.max)
  const hint2 = en
    ? `Somewhere between ${min} and ${max}.`
    : `Negdje između ${min} i ${max}.`
  return {
    id: custom.id,
    topicId: 'custom',
    kind: 'estimate',
    prompt: custom.prompt,
    answer,
    unit: (custom.unit ?? '').trim(),
    min,
    max,
    hints: [hint1, hint2],
    explanation,
  }
}

export function customToQuestion(
  custom: CustomQuizQuestion,
  locale: GamesLocale = 'hr',
): QuizQuestion {
  const en = locale === 'en'
  const defaultHint = en
    ? 'No extra hint was added for this question.'
    : 'Domaćin nije dodao dodatni hint za ovo pitanje.'
  const hint1 = custom.hint.trim() !== '' ? custom.hint.trim() : defaultHint
  const explanation = (custom.explanation ?? '').trim()

  if (custom.kind === 'type') {
    return customTypeToQuestion(custom, hint1, explanation, en)
  }
  if (custom.kind === 'estimate') {
    return customEstimateToQuestion(custom, hint1, explanation, en)
  }
  const options = custom.options ?? ['A', 'B', 'C', 'D']
  const correctIndex = clamp(custom.correctIndex ?? 0, 0, options.length - 1)
  const hint2 = en
    ? 'Think twice — the host loves a curveball.'
    : 'Dobro razmisli, domaćin voli zamke.'
  return {
    id: custom.id,
    topicId: 'custom',
    kind: custom.kind === 'two_lies' ? 'two_lies' : 'choice',
    prompt: custom.prompt,
    options,
    correctIndex,
    hints: [hint1, hint2],
    explanation,
  }
}

function buildEstimateCustomItem(
  id: string,
  prompt: string,
  hint: string,
  explanation: string,
  input: CustomQuizQuestionInput,
): CustomQuizQuestion | null {
  if (typeof input.answer !== 'number' || !Number.isFinite(input.answer)) {
    return null
  }
  const { min, max } = estimateBounds(input.answer, input.min, input.max)
  return {
    id,
    kind: 'estimate',
    prompt,
    answer: input.answer,
    unit: (input.unit ?? '').trim().slice(0, QUIZ_LIMITS.maxUnitLength),
    min,
    max,
    hint,
    explanation,
  }
}

function buildChoiceCustomItem(
  id: string,
  prompt: string,
  hint: string,
  explanation: string,
  input: CustomQuizQuestionInput,
): CustomQuizQuestion | null {
  const kind = input.kind === 'two_lies' ? 'two_lies' : 'choice'
  const cap = kind === 'two_lies' ? 3 : 4
  const cleanOptions = (input.options ?? [])
    .map((o) => o.trim().slice(0, QUIZ_LIMITS.maxOptionLength))
    .filter((o) => o.length > 0)
    .slice(0, cap)
  if (cleanOptions.length < 2) return null
  const rawIdx =
    typeof input.correctIndex === 'number' &&
    Number.isFinite(input.correctIndex)
      ? input.correctIndex
      : 0
  return {
    id,
    kind,
    prompt,
    options: cleanOptions,
    correctIndex: clamp(rawIdx, 0, cleanOptions.length - 1),
    hint,
    explanation,
  }
}

function buildCustomQuizItem(
  input: CustomQuizQuestionInput,
  others: readonly CustomQuizQuestion[],
  packSlug?: string,
): CustomQuizQuestion | null {
  const prompt = input.prompt.trim().slice(0, QUIZ_LIMITS.maxPromptLength)
  if (prompt.length < 4) return null
  const hint = (input.hint ?? '').trim().slice(0, QUIZ_LIMITS.maxHintLength)
  const explanation = (input.explanation ?? '')
    .trim()
    .slice(0, QUIZ_LIMITS.maxExplanationLength)
  const id =
    packSlug !== undefined && input.id !== undefined
      ? officialItemId(packSlug, input.id)
      : ownItemId('cq', [prompt, ...(input.options ?? [])], others)

  if (input.kind === 'type') {
    const answerText = (input.answerText ?? '')
      .trim()
      .slice(0, QUIZ_LIMITS.maxAnswerLength)
    return answerText.length < 1
      ? null
      : { id, kind: 'type', prompt, answerText, hint, explanation }
  }
  if (input.kind === 'estimate') {
    return buildEstimateCustomItem(id, prompt, hint, explanation, input)
  }
  return buildChoiceCustomItem(id, prompt, hint, explanation, input)
}

function buildCustomQuizItems(
  questions: readonly CustomQuizQuestionInput[],
  packSlug?: string,
): CustomQuizQuestion[] {
  const built: CustomQuizQuestion[] = []
  for (const input of questions) {
    if (built.length >= QUIZ_LIMITS.maxCollectionQuestions) break
    const item = buildCustomQuizItem(input, built, packSlug)
    if (item !== null) built.push(item)
  }
  return built
}

function cleanTitle(title: string, locale: GamesLocale): string {
  const fallback = locale === 'en' ? 'Custom quiz' : 'Vlastiti kviz'
  return title.trim().slice(0, PARTY_PACK_TEXT_LIMITS.title) || fallback
}

export function addCustomQuizQuestion(
  config: QuizConfig,
  input: CustomQuizQuestionInput,
): QuizCustomOutcome {
  const typed = config.customQuestions.filter(
    (q) => q.collectionId === undefined,
  )
  if (typed.length >= QUIZ_LIMITS.maxCustomQuestions) {
    return fail('content_full')
  }
  if (input.prompt.trim().length < 6) return fail('bad_message')
  const built = buildCustomQuizItem(input, config.customQuestions)
  if (built === null) return fail('bad_message')
  config.customQuestions = [...config.customQuestions, built]
  switchOn(config, OWN_ITEMS_ID)
  return OK
}

/** Adds a collection to the room, or updates the copy that is already there. */
export function putCustomQuizCollection(
  config: QuizConfig,
  collection: { id: string; title: string },
  questions: readonly CustomQuizQuestionInput[],
  locale: GamesLocale = 'hr',
): QuizCustomOutcome {
  if (!isCollectionId(collection.id)) return fail('bad_message')
  const built = buildCustomQuizItems(questions)
  if (built.length === 0) return fail('bad_message')
  const items = putCollection(
    config,
    config.customQuestions,
    { id: collection.id, title: cleanTitle(collection.title, locale) },
    built,
  )
  if (items === null) return fail('content_full')
  config.customQuestions = items
  return OK
}

/** Unloads one collection; the rest of the selection stays as it is. */
export function dropCustomQuizCollection(
  config: QuizConfig,
  collectionId: string,
): QuizCustomOutcome {
  config.customQuestions = dropCollection(
    config,
    config.customQuestions,
    collectionId,
  )
  endOwnQuestionsOnly(config)
  return OK
}

/** Replaces all own questions with one pack, the way older phone pages load it. */
export function loadCustomQuizCollection(
  config: QuizConfig,
  title: string,
  questions: readonly CustomQuizQuestionInput[],
  customOnly: boolean,
  locale: GamesLocale = 'hr',
  officialPack?: { id: string; slug: string },
): QuizCustomOutcome {
  const built = buildCustomQuizItems(questions, officialPack?.slug)
  if (built.length === 0) return fail('bad_message')
  dropAllCollections(config)
  config.customQuestions = built
  config.customOnly = customOnly
  config.selectedOfficialPackIds = null
  config.collectionTitle = cleanTitle(title, locale)
  config.officialPackId = officialPack?.id
  config.officialPackSlug = officialPack?.slug
  if (customOnly) config.questionCount = built.length
  return OK
}

function endOwnQuestionsOnly(config: QuizConfig): void {
  const ended = endCustomOnlyWithoutItems(config, config.customQuestions)
  if (ended && (config.questionCount < 5 || config.questionCount > 25)) {
    config.questionCount = DEFAULT_QUIZ_CONFIG.questionCount
  }
}

export function clearCustomQuizCollection(
  config: QuizConfig,
): QuizCustomOutcome {
  config.customQuestions = []
  dropAllCollections(config)
  endOwnQuestionsOnly(config)
  return OK
}

export function removeCustomQuizQuestion(
  config: QuizConfig,
  questionId: string,
): QuizCustomOutcome {
  config.customQuestions = removeOwnItem(
    config,
    config.customQuestions,
    questionId,
  )
  endOwnQuestionsOnly(config)
  return OK
}
