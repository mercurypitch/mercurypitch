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
import { shuffled } from '../games/balanced-draw'
import type { ContentSelection } from '../games/content-sources'
import { officialPackIdsInPlay, officialTopicId, usesOfficialPacks, } from '../games/content-sources'
import type { DebatePoolEntry } from '../games/debate/prompt-pool'
import { hintsOrDefault } from '../games/debate/prompt-pool'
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
const lastRefreshAttemptByApi = new Map<string, number>()

/** Clears the isolate cache (intended for tests). */
export function resetLivePacksCache(): void {
  cacheByApi.clear()
  lastRefreshAttemptByApi.clear()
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
  // Re-read cache after async wait so an older timeout never blanks a newer success.
  const latest = cacheByApi.get(base)
  if (latest !== undefined && latest.ok && latest.fetchedAt >= nowMs) {
    return { ok: true, packs: latest.packs }
  }
  const source = latest ?? prev
  const fallback = source?.packs ?? []
  cacheByApi.set(base, {
    packs: fallback,
    etag: source?.etag ?? null,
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
      const latest = cacheByApi.get(base)
      if (
        latest !== undefined &&
        latest.ok &&
        latest.fetchedAt > prev.fetchedAt
      ) {
        return { ok: true, packs: latest.packs }
      }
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
    const latest = cacheByApi.get(base)
    if (latest !== undefined && latest.ok && latest.fetchedAt > nowMs) {
      return { ok: true, packs: latest.packs }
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
  if (options.forceRefresh === true) {
    const lastAttempt = lastRefreshAttemptByApi.get(base)
    if (
      lastAttempt !== undefined &&
      nowMs - lastAttempt < FORCE_REFRESH_MIN_AGE_MS
    ) {
      return cached !== undefined
        ? { ok: cached.ok, packs: cached.packs }
        : { ok: false, packs: [] }
    }
    lastRefreshAttemptByApi.set(base, nowMs)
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

/** Which packs feed a session, and the shuffle that decides what fits the cap. */
export interface LivePoolOptions {
  /** Packs the host selected; null or missing takes every pack in the language. */
  packIds?: readonly string[] | null
  /** Shuffles each pack before sampling; without it items keep their order. */
  rng?: () => number
}

/** Samples items round-robin across packs so later packs are never shut out by the session cap. */
function samplePackItems<T>(
  packs: readonly PublicPartyGamePack[],
  options: LivePoolOptions,
  build: (pack: PublicPartyGamePack, raw: unknown) => { id: string; item: T },
): T[] {
  const { packIds = null, rng } = options
  const queues = packs
    .filter((pack) => packIds === null || packIds.indexOf(pack.id) !== -1)
    .map((pack) => ({
      pack,
      items:
        rng === undefined
          ? [...pack.items]
          : shuffled<unknown>(pack.items, rng),
    }))
  const out: T[] = []
  const seen = new Set<string>()
  const longest = queues.reduce((max, q) => Math.max(max, q.items.length), 0)
  for (let idx = 0; idx < longest; idx += 1) {
    for (const { pack, items } of queues) {
      if (out.length >= MAX_LIVE_SESSION_ITEMS) return out
      if (idx >= items.length) continue
      const built = build(pack, items[idx])
      if (seen.has(built.id)) continue
      seen.add(built.id)
      out.push(built.item)
    }
  }
  return out
}

export function livePacksToQuizPool(
  packs: readonly PublicPartyGamePack[],
  contentPack: GamesLocale,
  locale: GamesLocale,
  options: LivePoolOptions = {},
): { questions: QuizQuestion[]; topicNames: Record<string, string> } {
  const matching = filterLivePacks(packs, {
    gameId: 'quiz',
    locale: contentPack,
  })
  const topicNames: Record<string, string> = {}
  const questions = samplePackItems(matching, options, (pack, raw) => {
    const topicId = officialTopicId(pack.slug)
    topicNames[topicId] = pack.title
    const q = customToQuestion(raw as CustomQuizQuestion, locale)
    const id = `${topicId}:${q.id}`
    return { id, item: { ...q, id, topicId } }
  })
  return { questions, topicNames }
}

export function livePacksToDebatePool(
  packs: readonly PublicPartyGamePack[],
  contentPack: GamesLocale,
  locale: GamesLocale,
  options: LivePoolOptions = {},
): DebatePoolEntry[] {
  const matching = filterLivePacks(packs, {
    gameId: 'debate',
    locale: contentPack,
  })
  return samplePackItems(matching, options, (pack, raw) => {
    const topicId = officialTopicId(pack.slug)
    const item = raw as PartyPackDebateItem
    const id = `${topicId}:${item.id}`
    return {
      id,
      item: {
        prompt: {
          id,
          topicId,
          statement: item.statement,
          stanceA: item.stanceA,
          stanceB: item.stanceB,
          hintsA: hintsOrDefault(item.hintsA, 'hintsA', locale),
          hintsB: hintsOrDefault(item.hintsB, 'hintsB', locale),
        },
        topicName: pack.title,
      },
    }
  })
}

interface RoomSelection {
  gameId: PartyPackGameId
  quizConfig: ContentSelection
  debateConfig: ContentSelection
}

function selectionOf(room: RoomSelection): ContentSelection {
  return room.gameId === 'quiz' ? room.quizConfig : room.debateConfig
}

/** Official packs the room's current game plays, or null for all of them. */
export function roomOfficialPackIds(
  room: RoomSelection,
): readonly string[] | null {
  return officialPackIdsInPlay(selectionOf(room))
}

export function roomNeedsLivePacks(room: RoomSelection): boolean {
  return usesOfficialPacks(selectionOf(room))
}
