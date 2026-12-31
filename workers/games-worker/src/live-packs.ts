// ============================================================
// Live versioned DB pack fetcher for games-worker
// ============================================================
//
// Pulls published Party Games packs from db-worker (GET /api/games/packs)
// filtered to PARTY_GAME_PACKS_SCHEMA_VERSION so newly published packs become
// live without redeploying games-worker. Uses an isolate-level 60s cache with
// ETag revalidation and fails open to cached/empty packs if the API is offline.

import type { PartyPackDebateItem, PartyPackGameId, PartyPackLocale, PartyPackQuizItem, PublicPartyGamePack, PublicPartyGamePackSummary, } from '../../../src/lib/party-game-packs'
import { isPartyPackGameId, isPartyPackLocale, MAX_PARTY_PACK_ITEMS, PARTY_GAME_PACKS_SCHEMA_VERSION, PUBLIC_GAME_PACKS_PATH, sanitizePartyPackItems, } from '../../../src/lib/party-game-packs'
import type { DebatePrompt } from '../games/debate/types'
import { customToQuestion } from '../games/quiz/quiz-custom'
import type { CustomQuizQuestion, QuizQuestion } from '../games/quiz/types'
import type { GamesLocale } from './i18n'

const CACHE_TTL_MS = 60_000
const FAILURE_CACHE_TTL_MS = 15_000
const FORCE_REFRESH_MIN_AGE_MS = 10_000
const FETCH_TIMEOUT_MS = 3_000
export const MAX_LIVE_SESSION_ITEMS = 120

interface CacheEntry {
  packs: PublicPartyGamePack[]
  etag: string | null
  fetchedAt: number
  expiresAt: number
  ok: boolean
}

export interface LivePacksFetchResult {
  readonly ok: boolean
  readonly packs: PublicPartyGamePack[]
}

// Cache only resolved data — never share an in-flight Promise across requests
// in a Cloudflare Workers isolate, because cancelling the originating request
// aborts its I/O and would hang any other request awaiting that promise.
const cacheByApi = new Map<string, CacheEntry>()

/** Clears the isolate cache (intended for tests). */
export function resetLivePacksCache(): void {
  cacheByApi.clear()
}

function normalizeApiBase(apiBase: string): string {
  let out = apiBase.trim()
  while (out.endsWith('/')) out = out.slice(0, -1)
  return out
}

function parseOneRemotePack(entry: unknown): PublicPartyGamePack | null {
  if (entry === null || typeof entry !== 'object') return null
  const p = entry as Record<string, unknown>
  if (
    typeof p.id !== 'string' ||
    typeof p.slug !== 'string' ||
    typeof p.title !== 'string'
  ) {
    return null
  }
  if (!isPartyPackGameId(p.gameId) || !isPartyPackLocale(p.locale)) return null
  const schemaVersion =
    typeof p.schemaVersion === 'number' && Number.isInteger(p.schemaVersion)
      ? p.schemaVersion
      : 1
  if (schemaVersion > PARTY_GAME_PACKS_SCHEMA_VERSION) return null
  const items = sanitizePartyPackItems(p.gameId, p.items, MAX_PARTY_PACK_ITEMS)
  if (items.length === 0) return null
  return {
    id: p.id,
    slug: p.slug,
    gameId: p.gameId,
    locale: p.locale,
    title: p.title,
    description: typeof p.description === 'string' ? p.description : '',
    schemaVersion,
    revision:
      typeof p.revision === 'number' && Number.isInteger(p.revision)
        ? p.revision
        : 1,
    items,
    publishedAt: typeof p.publishedAt === 'string' ? p.publishedAt : null,
    updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : '',
  }
}

function parseRemotePacks(raw: unknown): PublicPartyGamePack[] | null {
  if (raw === null || typeof raw !== 'object') return null
  const body = raw as { packs?: unknown }
  if (!Array.isArray(body.packs)) return null
  const out: PublicPartyGamePack[] = []
  for (const entry of body.packs) {
    const pack = parseOneRemotePack(entry)
    if (pack !== null) out.push(pack)
  }
  return out
}

function recordFailure(
  base: string,
  prev: CacheEntry | undefined,
  nowMs: number,
  reason: string,
): LivePacksFetchResult {
  console.warn(`[games-worker] live-packs upstream failed (${reason})`)
  const fallback = prev?.packs ?? []
  cacheByApi.set(base, {
    packs: fallback,
    etag: prev?.etag ?? null,
    fetchedAt: nowMs,
    expiresAt: nowMs + FAILURE_CACHE_TTL_MS,
    ok: false,
  })
  return { ok: false, packs: fallback }
}

async function fetchFromDbWorker(
  base: string,
  prev: CacheEntry | undefined,
  fetcher: typeof fetch,
  nowMs: number,
): Promise<LivePacksFetchResult> {
  const url = `${base}${PUBLIC_GAME_PACKS_PATH}?schemaVersion=${PARTY_GAME_PACKS_SCHEMA_VERSION}`
  const headers: Record<string, string> = {}
  if (prev?.etag) headers['If-None-Match'] = prev.etag

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const res = await fetcher(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
    })
    if (res.status === 304 && prev !== undefined) {
      cacheByApi.set(base, {
        ...prev,
        fetchedAt: nowMs,
        expiresAt: nowMs + CACHE_TTL_MS,
        ok: true,
      })
      return { ok: true, packs: prev.packs }
    }
    if (!res.ok) return recordFailure(base, prev, nowMs, `HTTP ${res.status}`)
    const parsed = parseRemotePacks(await res.json())
    if (parsed === null) {
      return recordFailure(base, prev, nowMs, 'invalid payload')
    }
    cacheByApi.set(base, {
      packs: parsed,
      etag: res.headers.get('ETag'),
      fetchedAt: nowMs,
      expiresAt: nowMs + CACHE_TTL_MS,
      ok: true,
    })
    return { ok: true, packs: parsed }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return recordFailure(base, prev, nowMs, msg)
  } finally {
    clearTimeout(timer)
  }
}

/** Fetches live published packs compatible with this worker's schema version, with status. */
export async function fetchLiveGamePacksResult(
  apiBase: string,
  options: {
    forceRefresh?: boolean
    fetcher?: typeof fetch
    nowMs?: number
  } = {},
): Promise<LivePacksFetchResult> {
  const base = normalizeApiBase(apiBase)
  if (base === '') return { ok: true, packs: [] }
  const nowMs = options.nowMs ?? Date.now()
  const cached = cacheByApi.get(base)
  if (cached !== undefined) {
    const withinNormalTtl = !options.forceRefresh && nowMs < cached.expiresAt
    const withinRefreshCooldown =
      options.forceRefresh === true &&
      nowMs - cached.fetchedAt < FORCE_REFRESH_MIN_AGE_MS
    if (withinNormalTtl || withinRefreshCooldown) {
      return { ok: cached.ok, packs: cached.packs }
    }
  }
  const fetcher = options.fetcher ?? fetch
  return fetchFromDbWorker(base, cached, fetcher, nowMs)
}

/** Fetches live published packs compatible with this worker's schema version. */
export async function fetchLiveGamePacks(
  apiBase: string,
  options: {
    forceRefresh?: boolean
    fetcher?: typeof fetch
    nowMs?: number
  } = {},
): Promise<PublicPartyGamePack[]> {
  return (await fetchLiveGamePacksResult(apiBase, options)).packs
}

/** Projects full packs down to lobby-safe metadata (no items or answers). */
export function summarizeLivePacks(
  packs: readonly PublicPartyGamePack[],
): PublicPartyGamePackSummary[] {
  return packs.map((p) => ({
    id: p.id,
    slug: p.slug,
    gameId: p.gameId,
    locale: p.locale,
    title: p.title,
    description: p.description,
    schemaVersion: p.schemaVersion,
    revision: p.revision,
    itemCount: p.items.length,
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt,
  }))
}

export function filterLivePacks(
  packs: readonly PublicPartyGamePack[],
  filter: { gameId?: PartyPackGameId; locale?: PartyPackLocale },
): PublicPartyGamePack[] {
  return packs.filter(
    (p) =>
      (filter.gameId === undefined || p.gameId === filter.gameId) &&
      (filter.locale === undefined || p.locale === filter.locale),
  )
}

export function livePacksToQuizPool(
  packs: readonly PublicPartyGamePack[],
  contentPack: GamesLocale,
  locale: GamesLocale,
): { questions: QuizQuestion[]; topicNames: Record<string, string> } {
  const matching = filterLivePacks(packs, {
    gameId: 'quiz',
    locale: contentPack,
  })
  const questions: QuizQuestion[] = []
  const topicNames: Record<string, string> = {}
  const seen = new Set<string>()
  for (const pack of matching) {
    if (questions.length >= MAX_LIVE_SESSION_ITEMS) break
    const topicId = `live:${pack.slug}`
    topicNames[topicId] = pack.title
    for (const raw of pack.items) {
      if (questions.length >= MAX_LIVE_SESSION_ITEMS) break
      const qItem = raw as PartyPackQuizItem
      const q = customToQuestion(qItem as CustomQuizQuestion, locale)
      const uniqueId = `live:${pack.slug}:${q.id}`
      if (seen.has(uniqueId)) continue
      seen.add(uniqueId)
      questions.push({ ...q, id: uniqueId, topicId })
    }
  }
  return { questions, topicNames }
}

function defaultDebateHintsFor(locale: GamesLocale): {
  hintsA: string[]
  hintsB: string[]
} {
  if (locale === 'en') {
    return {
      hintsA: [
        'Attack the topic from your persona angle and commit all the way.',
        'Drop a totally made-up personal anecdote with a straight face.',
      ],
      hintsB: [
        'Flip your opponent’s strongest point into a joke in your opening line.',
        'Ask the crowd one rhetorical question everyone has to nod along to.',
      ],
    }
  }
  return {
    hintsA: [
      'Napadni temu iz kuta svoje persone i pretjeraj do kraja.',
      'Ubaci osobnu "istinitu" anegdotu koja zvuči potpuno uvjerljivo.',
    ],
    hintsB: [
      'Okreni protivnikov najjači argument na sprdnju u prvoj rečenici.',
      'Pitaj publiku jedno retoričko pitanje na koje svi moraju kimnuti.',
    ],
  }
}

export function livePacksToDebatePool(
  packs: readonly PublicPartyGamePack[],
  contentPack: GamesLocale,
  locale: GamesLocale,
): { prompt: DebatePrompt; topicName: string }[] {
  const matching = filterLivePacks(packs, {
    gameId: 'debate',
    locale: contentPack,
  })
  const defaults = defaultDebateHintsFor(locale)
  const out: { prompt: DebatePrompt; topicName: string }[] = []
  const seen = new Set<string>()
  for (const pack of matching) {
    if (out.length >= MAX_LIVE_SESSION_ITEMS) break
    const topicId = `live:${pack.slug}`
    for (const raw of pack.items) {
      if (out.length >= MAX_LIVE_SESSION_ITEMS) break
      const item = raw as PartyPackDebateItem
      const uniqueId = `live:${pack.slug}:${item.id}`
      if (seen.has(uniqueId)) continue
      seen.add(uniqueId)
      const hintsA =
        item.hintsA && item.hintsA.length > 0 ? item.hintsA : defaults.hintsA
      const hintsB =
        item.hintsB && item.hintsB.length > 0 ? item.hintsB : defaults.hintsB
      out.push({
        prompt: {
          id: uniqueId,
          topicId,
          statement: item.statement,
          stanceA: item.stanceA,
          stanceB: item.stanceB,
          hintsA,
          hintsB,
        },
        topicName: pack.title,
      })
    }
  }
  return out
}

export function roomNeedsLivePacks(room: {
  gameId: PartyPackGameId
  quizConfig: {
    customOnly?: boolean
    preset: string
    selectedTopicIds: readonly string[]
  }
  debateConfig: { customOnly?: boolean; selectedTopicIds: readonly string[] }
}): boolean {
  if (room.gameId === 'quiz') {
    return (
      room.quizConfig.customOnly !== true &&
      room.quizConfig.preset === 'all' &&
      room.quizConfig.selectedTopicIds.length === 0
    )
  }
  return (
    room.debateConfig.customOnly !== true &&
    room.debateConfig.selectedTopicIds.length === 0
  )
}
