// ============================================================
// Kviz na Eks custom question & custom collection builders
// ============================================================

import { computeEstimateBounds, PARTY_PACK_TEXT_LIMITS, } from '../../../../src/lib/party-game-packs'
import type { GamesLocale } from '../../src/i18n'
import type { GamesErrorCode } from '../../src/protocol'
import type { CustomQuizQuestion, CustomQuizQuestionKind, QuizConfig, QuizQuestion, } from './types'

export const QUIZ_LIMITS = {
  maxCustomQuestions: 50,
  maxCollectionQuestions: 100,
  maxPromptLength: PARTY_PACK_TEXT_LIMITS.quizPrompt,
  maxOptionLength: PARTY_PACK_TEXT_LIMITS.quizOption,
  maxAnswerLength: PARTY_PACK_TEXT_LIMITS.quizAnswerText,
  maxTypedAnswerLength: PARTY_PACK_TEXT_LIMITS.quizTypedAnswer,
  maxUnitLength: PARTY_PACK_TEXT_LIMITS.quizUnit,
  maxHintLength: PARTY_PACK_TEXT_LIMITS.quizHint,
  maxExplanationLength: PARTY_PACK_TEXT_LIMITS.quizExplanation,
} as const

export interface CustomQuizQuestionInput {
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
  index: number,
): CustomQuizQuestion | null {
  const prompt = input.prompt.trim().slice(0, QUIZ_LIMITS.maxPromptLength)
  if (prompt.length < 4) return null
  const hint = (input.hint ?? '').trim().slice(0, QUIZ_LIMITS.maxHintLength)
  const explanation = (input.explanation ?? '')
    .trim()
    .slice(0, QUIZ_LIMITS.maxExplanationLength)
  const id = `cq-${Date.now().toString(36)}-${index + 1}`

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

export function addCustomQuizQuestion(
  config: QuizConfig,
  input: CustomQuizQuestionInput,
): QuizCustomOutcome {
  if (config.customQuestions.length >= QUIZ_LIMITS.maxCustomQuestions) {
    return fail('invalid_action')
  }
  if (input.prompt.trim().length < 6) return fail('bad_message')
  const built = buildCustomQuizItem(input, config.customQuestions.length)
  if (built === null) return fail('bad_message')
  config.customQuestions = [...config.customQuestions, built]
  return OK
}

export function loadCustomQuizCollection(
  config: QuizConfig,
  title: string,
  questions: readonly CustomQuizQuestionInput[],
  customOnly: boolean,
  locale: GamesLocale = 'hr',
  officialPack?: { id: string; slug: string },
): QuizCustomOutcome {
  const cleaned: CustomQuizQuestion[] = []
  for (
    let i = 0;
    i < questions.length && cleaned.length < QUIZ_LIMITS.maxCollectionQuestions;
    i += 1
  ) {
    const q = questions[i]
    if (q === undefined) continue
    const built = buildCustomQuizItem(q, cleaned.length)
    if (built !== null) cleaned.push(built)
  }
  if (cleaned.length === 0) return fail('bad_message')
  config.customQuestions = cleaned
  config.customOnly = customOnly
  const fallbackTitle = locale === 'en' ? 'Custom quiz' : 'Vlastiti kviz'
  config.collectionTitle =
    title.trim().slice(0, PARTY_PACK_TEXT_LIMITS.title) || fallbackTitle
  config.officialPackId = officialPack?.id
  config.officialPackSlug = officialPack?.slug
  if (customOnly) {
    config.questionCount = clamp(
      cleaned.length,
      1,
      QUIZ_LIMITS.maxCollectionQuestions,
    )
  }
  return OK
}

export function clearCustomQuizCollection(
  config: QuizConfig,
): QuizCustomOutcome {
  config.customQuestions = []
  config.customOnly = false
  config.collectionTitle = ''
  config.officialPackId = undefined
  config.officialPackSlug = undefined
  if (config.questionCount < 5 || config.questionCount > 25) {
    config.questionCount = 10
  }
  return OK
}

export function removeCustomQuizQuestion(
  config: QuizConfig,
  questionId: string,
): QuizCustomOutcome {
  config.customQuestions = config.customQuestions.filter(
    (q) => q.id !== questionId,
  )
  if (config.customQuestions.length === 0) {
    config.customOnly = false
    config.collectionTitle = ''
    config.officialPackId = undefined
    config.officialPackSlug = undefined
    if (config.questionCount < 5 || config.questionCount > 25) {
      config.questionCount = 10
    }
  }
  return OK
}
