// ============================================================
// Pure Custom Collections codec — sanitization & JSON import/export
// ============================================================

import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion, CustomQuizQuestionKind, } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from './i18n'
import { isGamesLocale } from './i18n'

const MAX_ITEMS = 50

export type CollectionItem = CustomQuizQuestion | CustomDebatePrompt

export interface PartyCollectionDraft {
  gameId: PlayableGameId
  title: string
  description: string
  locale: GamesLocale
  items: CollectionItem[]
}

function cleanStr(raw: unknown, max: number): string {
  return typeof raw === 'string' ? raw.trim().slice(0, max) : ''
}

function sanitizeEstimateQuizItem(
  r: Record<string, unknown>,
  base: { id: string; prompt: string; hint: string; explanation: string },
): CustomQuizQuestion | null {
  const answer =
    typeof r.answer === 'number' && Number.isFinite(r.answer) ? r.answer : NaN
  if (!Number.isFinite(answer)) return null
  const min =
    typeof r.min === 'number' && Number.isFinite(r.min)
      ? r.min
      : Math.floor(answer * 0.25)
  const max =
    typeof r.max === 'number' && Number.isFinite(r.max) && r.max > min
      ? r.max
      : Math.ceil(Math.max(answer * 2, min + 10))
  return {
    ...base,
    kind: 'estimate',
    answer,
    unit: cleanStr(r.unit, 24),
    min,
    max,
  }
}

function sanitizeChoiceQuizItem(
  r: Record<string, unknown>,
  kind: 'choice' | 'two_lies',
  base: { id: string; prompt: string; hint: string; explanation: string },
): CustomQuizQuestion | null {
  const need = kind === 'two_lies' ? 3 : 4
  const opts = Array.isArray(r.options)
    ? r.options
        .map((o) => cleanStr(o, 120))
        .filter((o) => o !== '')
        .slice(0, need)
    : []
  if (opts.length < 2) return null
  const rawCi =
    typeof r.correctIndex === 'number' && Number.isFinite(r.correctIndex)
      ? Math.round(r.correctIndex)
      : 0
  const correctIndex = Math.max(0, Math.min(opts.length - 1, rawCi))
  return { ...base, kind, options: opts, correctIndex }
}

function sanitizeQuizItem(
  raw: unknown,
  fallbackId: string,
): CustomQuizQuestion | null {
  if (raw === null || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const prompt = cleanStr(r.prompt, 200)
  if (prompt.length < 4) return null
  const kindRaw = r.kind
  const kind: CustomQuizQuestionKind =
    kindRaw === 'type' || kindRaw === 'two_lies' || kindRaw === 'estimate'
      ? kindRaw
      : 'choice'
  const base = {
    id: cleanStr(r.id, 64) || fallbackId,
    prompt,
    hint: cleanStr(r.hint, 140),
    explanation: cleanStr(r.explanation, 240),
  }
  if (kind === 'type') {
    const answerText = cleanStr(r.answerText, 80)
    return answerText === '' ? null : { ...base, kind, answerText }
  }
  if (kind === 'estimate') return sanitizeEstimateQuizItem(r, base)
  return sanitizeChoiceQuizItem(r, kind, base)
}

function sanitizeDebateItem(
  raw: unknown,
  fallbackId: string,
): CustomDebatePrompt | null {
  if (raw === null || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const statement =
    typeof r.statement === 'string' ? r.statement.trim().slice(0, 180) : ''
  if (statement.length < 6) return null
  const id =
    typeof r.id === 'string' && r.id.trim() !== ''
      ? r.id.trim().slice(0, 64)
      : fallbackId
  const stanceA =
    typeof r.stanceA === 'string' && r.stanceA.trim() !== ''
      ? r.stanceA.trim().slice(0, 60)
      : 'FOR'
  const stanceB =
    typeof r.stanceB === 'string' && r.stanceB.trim() !== ''
      ? r.stanceB.trim().slice(0, 60)
      : 'AGAINST'
  const cleanHints = (val: unknown): string[] | undefined =>
    Array.isArray(val)
      ? val
          .map((h) => (typeof h === 'string' ? h.trim().slice(0, 140) : ''))
          .filter((h) => h !== '')
          .slice(0, 3)
      : undefined
  const hintsA = cleanHints(r.hintsA)
  const hintsB = cleanHints(r.hintsB)
  return {
    id,
    statement,
    stanceA,
    stanceB,
    ...(hintsA && hintsA.length > 0 ? { hintsA } : {}),
    ...(hintsB && hintsB.length > 0 ? { hintsB } : {}),
  }
}

export function sanitizeCollectionItems(
  gameId: PlayableGameId,
  rawItems: unknown,
): CollectionItem[] {
  if (!Array.isArray(rawItems)) return []
  const out: CollectionItem[] = []
  for (let i = 0; i < rawItems.length && out.length < MAX_ITEMS; i += 1) {
    const id = `${gameId}-${i + 1}-${Date.now().toString(36)}`
    const item =
      gameId === 'quiz'
        ? sanitizeQuizItem(rawItems[i], id)
        : sanitizeDebateItem(rawItems[i], id)
    if (item !== null) out.push(item)
  }
  return out
}

export function serializeCollectionExport(col: PartyCollectionDraft): string {
  return JSON.stringify(
    {
      format: 'mercurypitch-party-collection-v1',
      gameId: col.gameId,
      title: col.title,
      description: col.description,
      locale: col.locale,
      items: col.items,
    },
    null,
    2,
  )
}

export function parseCollectionImport(
  rawJson: string,
): { ok: true; draft: PartyCollectionDraft } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>
    if (parsed === null || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON object' }
    }
    const gameId: PlayableGameId | null =
      parsed.gameId === 'quiz'
        ? 'quiz'
        : parsed.gameId === 'debate'
          ? 'debate'
          : null
    if (gameId === null) {
      return { ok: false, error: 'Missing gameId ("quiz" or "debate")' }
    }
    const title =
      typeof parsed.title === 'string' && parsed.title.trim() !== ''
        ? parsed.title.trim().slice(0, 80)
        : gameId === 'quiz'
          ? 'Imported Quiz'
          : 'Imported Debate'
    const description =
      typeof parsed.description === 'string'
        ? parsed.description.trim().slice(0, 240)
        : ''
    const locale: GamesLocale = isGamesLocale(parsed.locale)
      ? parsed.locale
      : 'hr'
    const items = sanitizeCollectionItems(gameId, parsed.items)
    if (items.length === 0) {
      return { ok: false, error: 'No valid entries found in items array' }
    }
    return {
      ok: true,
      draft: { gameId, title, description, locale, items },
    }
  } catch {
    return { ok: false, error: 'Could not parse JSON' }
  }
}
