// ============================================================
// Party Game Packs — shared schema, sanitization & JSON import/export
// ============================================================
//
// Pure TypeScript with zero DOM, SolidJS, or Workers globals so the Admin
// Content Studio (src/features/admin), db-worker, and games-worker share one
// exact contract for versioned Kviz na Eks and Bez Filtera packs.

export const PARTY_GAME_PACKS_SCHEMA_VERSION = 1
export const MAX_PARTY_PACK_SCHEMA_VERSION = 99
export const MAX_PARTY_PACK_ITEMS = 100
export const MAX_PARTY_COLLECTION_ITEMS = 50
/** The games page's second copy of somebody's collections, on their device. */
export const PARTY_COLLECTIONS_DB_NAME = 'mp-games-collections'

export const PARTY_PACK_TEXT_LIMITS = {
  title: 120,
  description: 600,
  slug: 64,
  id: 64,
  quizPrompt: 500,
  quizOption: 300,
  quizAnswerText: 240,
  quizTypedAnswer: 160,
  quizUnit: 48,
  quizHint: 400,
  quizExplanation: 720,
  debateStatement: 450,
  debateStance: 150,
  debateHint: 400,
} as const

export const PUBLIC_GAME_PACKS_PATH = '/api/games/packs'
export const ADMIN_GAME_PACKS_PATH = '/api/admin/game-packs'

export type PartyPackGameId = 'quiz' | 'debate'
export type PartyPackLocale = 'hr' | 'en'
export type PartyPackStatus = 'draft' | 'published' | 'archived'
export type PartyPackQuizKind = 'choice' | 'type' | 'two_lies' | 'estimate'

export interface PartyPackQuizItem {
  id: string
  kind: PartyPackQuizKind
  prompt: string
  options?: string[]
  correctIndex?: number
  answerText?: string
  answer?: number
  unit?: string
  min?: number
  max?: number
  hint: string
  explanation?: string
}

export interface PartyPackDebateItem {
  id: string
  statement: string
  stanceA: string
  stanceB: string
  hintsA?: string[]
  hintsB?: string[]
}

export type PartyPackItem = PartyPackQuizItem | PartyPackDebateItem

export interface PartyGamePack {
  id: string
  slug: string
  gameId: PartyPackGameId
  locale: PartyPackLocale
  title: string
  description: string
  schemaVersion: number
  status: PartyPackStatus
  revision: number
  items: PartyPackItem[]
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  updatedBy: string | null
}

export interface PublicPartyGamePack {
  id: string
  slug: string
  gameId: PartyPackGameId
  locale: PartyPackLocale
  title: string
  description: string
  schemaVersion: number
  revision: number
  items: PartyPackItem[]
  publishedAt: string | null
  updatedAt: string
}

/** Lobby-safe metadata projection (omits items & answers). */
export interface PublicPartyGamePackSummary {
  id: string
  slug: string
  gameId: PartyPackGameId
  locale: PartyPackLocale
  title: string
  description: string
  schemaVersion: number
  revision: number
  itemCount: number
  publishedAt: string | null
  updatedAt: string
}

export interface PublicPartyGamePacksResponse {
  schemaVersion: number
  updatedAt: string | null
  packs: PublicPartyGamePack[]
}

export interface PartyPackWriteInput {
  slug: string
  gameId: PartyPackGameId
  locale: PartyPackLocale
  title: string
  description: string
  schemaVersion: number
  items: PartyPackItem[]
  expectedRevision?: number
}

export interface PartyPackImportDraft {
  gameId: PartyPackGameId
  title: string
  description: string
  locale: PartyPackLocale
  slug: string
  schemaVersion: number
  items: PartyPackItem[]
}

export function isPartyPackGameId(raw: unknown): raw is PartyPackGameId {
  return raw === 'quiz' || raw === 'debate'
}

export function isPartyPackLocale(raw: unknown): raw is PartyPackLocale {
  return raw === 'hr' || raw === 'en'
}

export function isPartyPackStatus(raw: unknown): raw is PartyPackStatus {
  return raw === 'draft' || raw === 'published' || raw === 'archived'
}

function cleanStr(raw: unknown, max: number): string {
  return typeof raw === 'string' ? raw.trim().slice(0, max) : ''
}

function isRecord(raw: unknown): raw is Record<string, unknown> {
  return typeof raw === 'object' && raw !== null && !Array.isArray(raw)
}

/** Converts any title or slug input into a URL-safe lowercase slug. */
export function normalizePackSlug(raw: unknown, fallback = 'pack'): string {
  const source = typeof raw === 'string' && raw.trim() !== '' ? raw : fallback
  const ascii = source
    .toLowerCase()
    .replace(/č|ć/g, 'c')
    .replace(/đ/g, 'd')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  const cleaned = ascii
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, PARTY_PACK_TEXT_LIMITS.slug)
    .replace(/-+$/g, '')
  return cleaned !== '' ? cleaned : 'pack'
}

export function parseSchemaVersionParam(
  raw: string | null,
  fallback = PARTY_GAME_PACKS_SCHEMA_VERSION,
): number | null {
  if (raw === null || raw.trim() === '') return fallback
  if (!/^\d+$/.test(raw.trim())) return null
  const num = Number(raw.trim())
  if (
    !Number.isInteger(num) ||
    num < 1 ||
    num > MAX_PARTY_PACK_SCHEMA_VERSION
  ) {
    return null
  }
  return num
}

/** Computes safe slider bounds that always include `answer` (works for negative, 0, and positive). */
export function computeEstimateBounds(
  answer: number,
  rawMin?: number,
  rawMax?: number,
): { min: number; max: number } {
  const span = Math.max(Math.abs(answer) * 0.75, 10)
  const autoMin =
    answer > 0 ? Math.floor(answer * 0.25) : Math.floor(answer - span)
  const autoMax =
    answer > 0
      ? Math.ceil(Math.max(answer * 2, answer + 10))
      : Math.ceil(answer + span)
  let min =
    typeof rawMin === 'number' && Number.isFinite(rawMin) ? rawMin : autoMin
  let max =
    typeof rawMax === 'number' && Number.isFinite(rawMax) ? rawMax : autoMax
  if (min > answer) min = Math.floor(Math.min(answer, autoMin))
  if (max < answer) max = Math.ceil(Math.max(answer, autoMax))
  if (max <= min) max = Math.ceil(min + Math.max(span, 10))
  return { min, max }
}

function sanitizeEstimateQuizItem(
  r: Record<string, unknown>,
  base: { id: string; prompt: string; hint: string; explanation: string },
): PartyPackQuizItem | null {
  const answer =
    typeof r.answer === 'number' && Number.isFinite(r.answer) ? r.answer : NaN
  if (!Number.isFinite(answer)) return null
  const { min, max } = computeEstimateBounds(
    answer,
    typeof r.min === 'number' ? r.min : undefined,
    typeof r.max === 'number' ? r.max : undefined,
  )
  return {
    ...base,
    kind: 'estimate',
    answer,
    unit: cleanStr(r.unit, PARTY_PACK_TEXT_LIMITS.quizUnit),
    min,
    max,
  }
}

function sanitizeChoiceQuizItem(
  r: Record<string, unknown>,
  kind: 'choice' | 'two_lies',
  base: { id: string; prompt: string; hint: string; explanation: string },
): PartyPackQuizItem | null {
  const need = kind === 'two_lies' ? 3 : 4
  const minOpts = kind === 'two_lies' ? 3 : 2
  if (!Array.isArray(r.options)) return null
  const rawCi =
    typeof r.correctIndex === 'number' && Number.isInteger(r.correctIndex)
      ? r.correctIndex
      : -1
  if (rawCi < 0 || rawCi >= r.options.length) return null
  const opts: string[] = []
  let mappedCorrect = -1
  for (let i = 0; i < r.options.length && opts.length < need; i += 1) {
    const val = cleanStr(r.options[i], PARTY_PACK_TEXT_LIMITS.quizOption)
    if (val === '') continue
    if (i === rawCi) mappedCorrect = opts.length
    opts.push(val)
  }
  if (opts.length < minOpts || mappedCorrect === -1) return null
  return { ...base, kind, options: opts, correctIndex: mappedCorrect }
}

export function sanitizePartyQuizItem(
  raw: unknown,
  fallbackId: string,
): PartyPackQuizItem | null {
  if (!isRecord(raw)) return null
  const prompt = cleanStr(raw.prompt, PARTY_PACK_TEXT_LIMITS.quizPrompt)
  if (prompt.length < 4) return null
  const kindRaw = raw.kind
  const kind: PartyPackQuizKind =
    kindRaw === 'type' || kindRaw === 'two_lies' || kindRaw === 'estimate'
      ? kindRaw
      : 'choice'
  const base = {
    id: cleanStr(raw.id, PARTY_PACK_TEXT_LIMITS.id) || fallbackId,
    prompt,
    hint: cleanStr(raw.hint, PARTY_PACK_TEXT_LIMITS.quizHint),
    explanation: cleanStr(
      raw.explanation,
      PARTY_PACK_TEXT_LIMITS.quizExplanation,
    ),
  }
  if (kind === 'type') {
    const answerText = cleanStr(
      raw.answerText,
      PARTY_PACK_TEXT_LIMITS.quizAnswerText,
    )
    return answerText === '' ? null : { ...base, kind, answerText }
  }
  if (kind === 'estimate') return sanitizeEstimateQuizItem(raw, base)
  return sanitizeChoiceQuizItem(raw, kind, base)
}

function cleanDebateHints(val: unknown): string[] | undefined {
  if (!Array.isArray(val)) return undefined
  const out = val
    .map((h) => cleanStr(h, PARTY_PACK_TEXT_LIMITS.debateHint))
    .filter((h) => h !== '')
    .slice(0, 3)
  return out.length > 0 ? out : undefined
}

export function sanitizePartyDebateItem(
  raw: unknown,
  fallbackId: string,
): PartyPackDebateItem | null {
  if (!isRecord(raw)) return null
  const statement = cleanStr(
    raw.statement,
    PARTY_PACK_TEXT_LIMITS.debateStatement,
  )
  if (statement.length < 6) return null
  const id = cleanStr(raw.id, PARTY_PACK_TEXT_LIMITS.id) || fallbackId
  const stanceA =
    cleanStr(raw.stanceA, PARTY_PACK_TEXT_LIMITS.debateStance) || 'FOR'
  const stanceB =
    cleanStr(raw.stanceB, PARTY_PACK_TEXT_LIMITS.debateStance) || 'AGAINST'
  const hintsA = cleanDebateHints(raw.hintsA)
  const hintsB = cleanDebateHints(raw.hintsB)
  return {
    id,
    statement,
    stanceA,
    stanceB,
    ...(hintsA ? { hintsA } : {}),
    ...(hintsB ? { hintsB } : {}),
  }
}

export function sanitizePartyPackItems(
  gameId: PartyPackGameId,
  rawItems: unknown,
  maxItems = MAX_PARTY_PACK_ITEMS,
): PartyPackItem[] {
  if (!Array.isArray(rawItems)) return []
  const cap = Math.max(1, Math.min(MAX_PARTY_PACK_ITEMS, Math.round(maxItems)))
  const out: PartyPackItem[] = []
  const seen = new Set<string>()
  for (let i = 0; i < rawItems.length && out.length < cap; i += 1) {
    const fallbackId = `${gameId}-${i + 1}`
    const item =
      gameId === 'quiz'
        ? sanitizePartyQuizItem(rawItems[i], fallbackId)
        : sanitizePartyDebateItem(rawItems[i], fallbackId)
    if (item === null) continue
    let uniqueId = item.id
    let suffix = 2
    while (seen.has(uniqueId)) {
      uniqueId = `${item.id}-${suffix}`
      suffix += 1
    }
    seen.add(uniqueId)
    out.push({ ...item, id: uniqueId })
  }
  return out
}

function parseWriteSchemaVersion(raw: unknown): number | null {
  if (raw === undefined) return PARTY_GAME_PACKS_SCHEMA_VERSION
  if (
    typeof raw !== 'number' ||
    !Number.isInteger(raw) ||
    raw < 1 ||
    raw > PARTY_GAME_PACKS_SCHEMA_VERSION
  ) {
    return null
  }
  return raw
}

function parseExpectedRevision(raw: unknown): number | undefined | null {
  if (raw === undefined) return undefined
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 1) return null
  return raw
}

export function parsePartyPackWrite(
  raw: unknown,
): { ok: true; value: PartyPackWriteInput } | { ok: false; error: string } {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Body must be a JSON object' }
  }
  if (!isPartyPackGameId(raw.gameId)) {
    return { ok: false, error: 'gameId must be "quiz" or "debate"' }
  }
  const locale: PartyPackLocale =
    raw.locale === undefined
      ? 'hr'
      : isPartyPackLocale(raw.locale)
        ? raw.locale
        : (null as unknown as PartyPackLocale)
  if (locale === null) {
    return { ok: false, error: 'locale must be "hr" or "en"' }
  }
  const title = cleanStr(raw.title, PARTY_PACK_TEXT_LIMITS.title)
  if (title.length < 2) {
    return { ok: false, error: 'title must be at least 2 characters' }
  }
  const description = cleanStr(
    raw.description,
    PARTY_PACK_TEXT_LIMITS.description,
  )
  const schemaVersion = parseWriteSchemaVersion(raw.schemaVersion)
  if (schemaVersion === null) {
    return {
      ok: false,
      error: `schemaVersion must be an integer between 1 and ${PARTY_GAME_PACKS_SCHEMA_VERSION}`,
    }
  }
  const expectedRevision = parseExpectedRevision(raw.expectedRevision)
  if (expectedRevision === null) {
    return { ok: false, error: 'expectedRevision must be a positive integer' }
  }
  if (raw.items !== undefined && !Array.isArray(raw.items)) {
    return { ok: false, error: 'items must be an array' }
  }
  const items = sanitizePartyPackItems(
    raw.gameId,
    raw.items ?? [],
    MAX_PARTY_PACK_ITEMS,
  )
  const slug = normalizePackSlug(raw.slug, title)
  return {
    ok: true,
    value: {
      slug,
      gameId: raw.gameId,
      locale,
      title,
      description,
      schemaVersion,
      items,
      ...(expectedRevision !== undefined ? { expectedRevision } : {}),
    },
  }
}

export function serializePartyPackExport(pack: {
  gameId: PartyPackGameId
  title: string
  description: string
  locale: PartyPackLocale
  slug?: string
  schemaVersion?: number
  items: readonly PartyPackItem[]
}): string {
  return JSON.stringify(
    {
      format: 'mercurypitch-party-collection-v1',
      gameId: pack.gameId,
      slug: pack.slug ?? normalizePackSlug(pack.title),
      schemaVersion: pack.schemaVersion ?? PARTY_GAME_PACKS_SCHEMA_VERSION,
      title: pack.title,
      description: pack.description,
      locale: pack.locale,
      items: pack.items,
    },
    null,
    2,
  )
}

export function parsePartyPackImportJson(
  rawJson: string,
  maxItems = MAX_PARTY_PACK_ITEMS,
): { ok: true; draft: PartyPackImportDraft } | { ok: false; error: string } {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch {
    return { ok: false, error: 'Could not parse JSON' }
  }
  if (!isRecord(parsed)) {
    return { ok: false, error: 'Invalid JSON object' }
  }
  if (!isPartyPackGameId(parsed.gameId)) {
    return { ok: false, error: 'Missing gameId ("quiz" or "debate")' }
  }
  const title =
    cleanStr(parsed.title, PARTY_PACK_TEXT_LIMITS.title) ||
    (parsed.gameId === 'quiz' ? 'Imported Quiz Pack' : 'Imported Debate Pack')
  const description = cleanStr(
    parsed.description,
    PARTY_PACK_TEXT_LIMITS.description,
  )
  const locale: PartyPackLocale = isPartyPackLocale(parsed.locale)
    ? parsed.locale
    : 'hr'
  const slug = normalizePackSlug(parsed.slug, title)
  const schemaVersion =
    parseWriteSchemaVersion(parsed.schemaVersion) ??
    PARTY_GAME_PACKS_SCHEMA_VERSION
  const items = sanitizePartyPackItems(parsed.gameId, parsed.items, maxItems)
  if (items.length === 0) {
    return { ok: false, error: 'No valid entries found in items array' }
  }
  return {
    ok: true,
    draft: {
      gameId: parsed.gameId,
      title,
      description,
      locale,
      slug,
      schemaVersion,
      items,
    },
  }
}
