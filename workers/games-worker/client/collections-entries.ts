// ============================================================
// Collection entries — a finished question, or text still being typed
// ============================================================
//
// Everything typed is kept, so an entry can hold text that is no question yet.
// In the stored row that is `{ id, draft }`, or a finished question with a
// `draft` beside it while somebody changes it. Every other reader runs the pack
// sanitizer, which drops the first and overlooks the second: nothing half typed
// reaches a room, a pack or an exported file.

import { computeEstimateBounds, PARTY_PACK_TEXT_LIMITS, } from '../../../src/lib/party-game-packs'
import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion, CustomQuizQuestionKind, } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { CollectionItem } from '../src/collections-codec'
import { sanitizeCollectionItems } from '../src/collections-codec'
import type { GamesLocale } from '../src/i18n'
import { isRecord } from './collections-values'

export const TEXT_FIELDS = [
  'prompt',
  'opt0',
  'opt1',
  'opt2',
  'opt3',
  'answer',
  'estAns',
  'estUnit',
  'estMin',
  'estMax',
  'hint',
  'expl',
  'statement',
  'stanceA',
  'stanceB',
  'hintsA',
  'hintsB',
] as const

export type TextField = (typeof TEXT_FIELDS)[number]
export type TypedText = { [field in TextField]?: string }

const OPTION_FIELDS = ['opt0', 'opt1', 'opt2', 'opt3'] as const
/** Longer than any field takes, so only a broken row is ever cut. */
export const MAX_FIELD_CHARS = 2_000
export const MAX_DEBATE_HINTS = 3

/** What stands in the form, letter for letter. */
export interface Typed {
  kind: CustomQuizQuestionKind
  correct: number
  text: TypedText
}

/** How often each page that was ever open changed this. */
export interface Edits {
  [page: string]: number
}

export interface Entry {
  id: string
  /** The finished question. While a change to it isn't finished, the version before that change. */
  done: CollectionItem | null
  /** What the form holds, as long as `done` doesn't say the same. */
  typed: Typed | null
  edits: Edits
  /** The entry this is the other version of: both were changed at the same time. */
  twin?: string
}

export type TypedProblem =
  | 'prompt'
  | 'answer'
  | 'number'
  | 'range'
  | 'options'
  | 'statements'
  | 'correct'
  | 'statement'
  | 'hints'

export type Finished =
  | { ok: true; item: CollectionItem }
  | { ok: false; problem: TypedProblem; input: TextField }

export function isQuizKind(raw: unknown): raw is CustomQuizQuestionKind {
  return (
    raw === 'choice' ||
    raw === 'type' ||
    raw === 'two_lies' ||
    raw === 'estimate'
  )
}

/** Half an emoji and control characters don't come back as they were sent. */
export function cleanText(raw: string, max: number): string {
  // eslint-disable-next-line no-control-regex
  const control = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g
  return raw
    .slice(0, max)
    .replace(/[\ud800-\udbff][\udc00-\udfff]|[\ud800-\udfff]/g, (found) =>
      found.length === 2 ? found : '',
    )
    .replace(control, '')
}

/** As it is stored: no empty fields, nothing longer than a field can be. */
export function cleanTyped(typed: Typed): Typed {
  const text: TypedText = {}
  for (const field of TEXT_FIELDS) {
    const value = cleanText(typed.text[field] ?? '', MAX_FIELD_CHARS)
    if (value !== '') text[field] = value
  }
  return { kind: typed.kind, correct: typed.correct, text }
}

function textOf(typed: Typed, field: TextField, max: number): string {
  return cleanText((typed.text[field] ?? '').trim(), max).trim()
}

/** "1.234,5", "12,5" and "12.5" as a person means them, NaN for anything else. */
export function readNumber(raw: string): number {
  let text = raw.replace(/[\s\u00a0\u202f]/g, '')
  const comma = text.lastIndexOf(',')
  const dot = text.lastIndexOf('.')
  const drop = (sign: string): string => text.split(sign).join('')
  if (comma !== -1 && dot !== -1) {
    text = drop(comma > dot ? '.' : ',')
  } else if (comma !== -1 && text.indexOf(',') !== comma) {
    text = drop(',')
  } else if (dot !== -1 && text.indexOf('.') !== dot) {
    text = drop('.')
  }
  text = text.replace(',', '.')
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN
}

function finishEstimate(
  typed: Typed,
  base: Omit<CustomQuizQuestion, 'kind'>,
): Finished {
  const answer = readNumber(typed.text.estAns ?? '')
  if (!Number.isFinite(answer)) {
    return { ok: false, problem: 'number', input: 'estAns' }
  }
  const bound = (field: 'estMin' | 'estMax'): number | undefined => {
    const raw = typed.text[field] ?? ''
    return raw.trim() === '' ? undefined : readNumber(raw)
  }
  const low = bound('estMin')
  const high = bound('estMax')
  if (low !== undefined && !(low <= answer)) {
    return { ok: false, problem: 'range', input: 'estMin' }
  }
  if (high !== undefined && !(high >= answer && high > (low ?? -Infinity))) {
    return { ok: false, problem: 'range', input: 'estMax' }
  }
  const { min, max } = computeEstimateBounds(answer, low, high)
  const unit = textOf(typed, 'estUnit', PARTY_PACK_TEXT_LIMITS.quizUnit)
  return {
    ok: true,
    item: { ...base, kind: 'estimate', answer, unit, min, max },
  }
}

function finishOptions(
  typed: Typed,
  kind: 'choice' | 'two_lies',
  base: Omit<CustomQuizQuestion, 'kind'>,
): Finished {
  const fields = kind === 'two_lies' ? OPTION_FIELDS.slice(0, 3) : OPTION_FIELDS
  const need = kind === 'two_lies' ? 3 : 2
  const options: string[] = []
  let correctIndex = -1
  let firstEmpty: TextField | null = null
  for (let i = 0; i < fields.length; i += 1) {
    const field = fields[i] ?? 'opt0'
    const value = textOf(typed, field, PARTY_PACK_TEXT_LIMITS.quizOption)
    if (value === '') {
      firstEmpty = firstEmpty ?? field
      continue
    }
    if (i === typed.correct) correctIndex = options.length
    options.push(value)
  }
  if (options.length < need) {
    return {
      ok: false,
      problem: kind === 'two_lies' ? 'statements' : 'options',
      input: firstEmpty ?? 'opt0',
    }
  }
  if (correctIndex === -1) {
    return {
      ok: false,
      problem: 'correct',
      input: OPTION_FIELDS[typed.correct] ?? 'opt0',
    }
  }
  return { ok: true, item: { ...base, kind, options, correctIndex } }
}

function finishQuiz(id: string, typed: Typed): Finished {
  const prompt = textOf(typed, 'prompt', PARTY_PACK_TEXT_LIMITS.quizPrompt)
  if (prompt.length < 4) {
    return { ok: false, problem: 'prompt', input: 'prompt' }
  }
  const base = {
    id,
    prompt,
    hint: textOf(typed, 'hint', PARTY_PACK_TEXT_LIMITS.quizHint),
    explanation: textOf(typed, 'expl', PARTY_PACK_TEXT_LIMITS.quizExplanation),
  }
  if (typed.kind === 'estimate') return finishEstimate(typed, base)
  if (typed.kind !== 'type') return finishOptions(typed, typed.kind, base)
  const answerText = textOf(
    typed,
    'answer',
    PARTY_PACK_TEXT_LIMITS.quizAnswerText,
  )
  return answerText === ''
    ? { ok: false, problem: 'answer', input: 'answer' }
    : { ok: true, item: { ...base, kind: 'type', answerText } }
}

function hintLines(raw: string | undefined): string[] {
  return (raw ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
}

function finishDebate(id: string, locale: GamesLocale, typed: Typed): Finished {
  const limits = PARTY_PACK_TEXT_LIMITS
  const statement = textOf(typed, 'statement', limits.debateStatement)
  if (statement.length < 6) {
    return { ok: false, problem: 'statement', input: 'statement' }
  }
  const hints: { hintsA?: string[]; hintsB?: string[] } = {}
  for (const field of ['hintsA', 'hintsB'] as const) {
    const lines = hintLines(typed.text[field])
    if (
      lines.length > MAX_DEBATE_HINTS ||
      lines.some((line) => line.length > limits.debateHint)
    ) {
      return { ok: false, problem: 'hints', input: field }
    }
    if (lines.length > 0) hints[field] = lines
  }
  const [pro, contra] = locale === 'en' ? ['FOR', 'AGAINST'] : ['ZA', 'PROTIV']
  return {
    ok: true,
    item: {
      id,
      statement,
      stanceA: textOf(typed, 'stanceA', limits.debateStance) || (pro ?? ''),
      stanceB: textOf(typed, 'stanceB', limits.debateStance) || (contra ?? ''),
      ...hints,
    },
  }
}

/** The question in the form, or the first field that still misses something. */
export function finishTyped(
  gameId: PlayableGameId,
  locale: GamesLocale,
  id: string,
  typed: Typed,
): Finished {
  return gameId === 'debate'
    ? finishDebate(id, locale, typed)
    : finishQuiz(id, typed)
}

/** What the form shows for a finished question. */
export function typedFrom(item: CollectionItem): Typed {
  const text: TypedText = {}
  const put = (field: TextField, value: string | number | undefined): void => {
    if (value !== undefined && value !== '') text[field] = String(value)
  }
  if ('statement' in item) {
    const debate: CustomDebatePrompt = item
    put('statement', debate.statement)
    put('stanceA', debate.stanceA)
    put('stanceB', debate.stanceB)
    put('hintsA', (debate.hintsA ?? []).join('\n'))
    put('hintsB', (debate.hintsB ?? []).join('\n'))
    return { kind: 'choice', correct: 0, text }
  }
  put('prompt', item.prompt)
  const options = item.options ?? []
  for (let i = 0; i < OPTION_FIELDS.length; i += 1) {
    put(OPTION_FIELDS[i] ?? 'opt0', options[i])
  }
  put('answer', item.answerText)
  put('estAns', item.answer)
  put('estUnit', item.unit)
  put('estMin', item.min)
  put('estMax', item.max)
  put('hint', item.hint)
  put('expl', item.explanation)
  return { kind: item.kind, correct: item.correctIndex ?? 0, text }
}

/** What the form shows for an entry. */
export function shownTyped({ done, typed }: Entry): Typed {
  if (typed !== null) return typed
  return done === null
    ? { kind: 'choice', correct: 0, text: {} }
    : typedFrom(done)
}

export function isBlank(typed: Typed): boolean {
  return TEXT_FIELDS.every((field) => (typed.text[field] ?? '').trim() === '')
}

export function sameTyped(a: Typed, b: Typed): boolean {
  return (
    a.kind === b.kind &&
    a.correct === b.correct &&
    TEXT_FIELDS.every(
      (field) => (a.text[field] ?? '') === (b.text[field] ?? ''),
    )
  )
}

/**
 * The entry with the question its text makes, and the text as it was typed. It
 * is the same one when it has that already, and null while the text makes none.
 */
export function withQuestion(
  gameId: PlayableGameId,
  locale: GamesLocale,
  entry: Entry,
): Entry | null {
  const { id, done, typed } = entry
  if (typed === null) return entry
  const made = finishTyped(gameId, locale, id, typed)
  if (!made.ok) return null
  const isThere =
    done !== null && sameTyped(typedFrom(made.item), typedFrom(done))
  return isThere ? entry : { ...entry, done: made.item }
}

/** The entry once the form moves on: a question, the text as it is, or nothing. */
export function settleEntry(
  gameId: PlayableGameId,
  locale: GamesLocale,
  entry: Entry,
): Entry | null {
  if (entry.typed === null) return entry.done === null ? null : entry
  const made = finishTyped(gameId, locale, entry.id, entry.typed)
  if (made.ok) return { ...entry, done: made.item, typed: null }
  if (entry.done === null && isBlank(entry.typed)) return null
  return entry
}

// ── The entry in the stored row ──────────────────────────────

/** An entry as the row carries it, without who changed it. */
export function entryToItem(entry: Entry): Record<string, unknown> {
  const { done, typed, twin } = entry
  const item: Record<string, unknown> =
    done === null ? { id: entry.id } : { ...done, id: entry.id }
  if (typed !== null && (done === null || !sameTyped(typedFrom(done), typed))) {
    item.draft = {
      kind: typed.kind,
      correct: typed.correct,
      text: { ...typed.text },
    }
  }
  if (twin !== undefined) item.twin = twin
  return item
}

function readText(raw: unknown): TypedText {
  const text: TypedText = {}
  if (!isRecord(raw)) return text
  for (const field of TEXT_FIELDS) {
    const value = raw[field]
    if (typeof value === 'string') text[field] = value
  }
  return text
}

function readCorrect(raw: unknown): number {
  return typeof raw === 'number' && [0, 1, 2, 3].indexOf(raw) !== -1 ? raw : 0
}

function readDraft(raw: unknown): Typed | null {
  if (!isRecord(raw)) return null
  return cleanTyped({
    kind: isQuizKind(raw.kind) ? raw.kind : 'choice',
    correct: readCorrect(raw.correct),
    text: readText(raw.text),
  })
}

/** The text of a question the sanitizer refuses, so that nobody loses it. */
function rescueText(raw: Record<string, unknown>): Typed | null {
  const options: unknown[] = Array.isArray(raw.options) ? raw.options : []
  const lines = (value: unknown): string =>
    Array.isArray(value)
      ? value.filter((v) => typeof v === 'string').join('\n')
      : ''
  const number = (value: unknown): string =>
    typeof value === 'number' ? String(value) : ''
  return readDraft({
    kind: raw.kind,
    correct: raw.correctIndex,
    text: {
      prompt: raw.prompt,
      opt0: options[0],
      opt1: options[1],
      opt2: options[2],
      opt3: options[3],
      answer: raw.answerText,
      estAns: number(raw.answer),
      estUnit: raw.unit,
      estMin: number(raw.min),
      estMax: number(raw.max),
      hint: raw.hint,
      expl: raw.explanation,
      statement: raw.statement,
      stanceA: raw.stanceA,
      stanceB: raw.stanceB,
      hintsA: lines(raw.hintsA),
      hintsB: lines(raw.hintsB),
    },
  })
}

/**
 * An id out of a row or a file. It becomes a key of plain objects, so the names
 * that every object has anyway get a letter more.
 */
export function readId(raw: unknown): string {
  const id = typeof raw === 'string' ? raw.trim() : ''
  const short = id.slice(0, PARTY_PACK_TEXT_LIMITS.id)
  return short in {} ? `${short}-1` : short
}

/** An entry out of a stored row, or null when there is nothing in it. */
export function itemToEntry(
  gameId: PlayableGameId,
  raw: unknown,
  fallbackId: string,
): Entry | null {
  if (!isRecord(raw)) return null
  const id = readId(raw.id) || fallbackId
  // Twice, because cutting a text that is too long can leave a space at its end.
  const once = sanitizeCollectionItems(gameId, [{ ...raw, id }])
  const done = sanitizeCollectionItems(gameId, once)[0] ?? null
  const typed = readDraft(raw.draft) ?? (done === null ? rescueText(raw) : null)
  if (done === null && (typed === null || isBlank(typed))) return null
  const entry: Entry = { id, done, typed, edits: {} }
  const twin = readId(raw.twin)
  if (twin !== '') entry.twin = twin
  return entry
}
