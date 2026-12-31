// ============================================================
// Recent & active rooms — seamless switching across Games and Karaoke Party
// ============================================================
//
// Both workers keep their rooms alive independently for 6 hours. This module
// lets /games show live TV sessions on both cards simultaneously, and lets
// /games/join and /party offer one-tap return to still-open rooms without
// re-scanning QR codes.

import { escapeHtml, formatCode, store } from './dom'
import type { RoomKind } from './room-lookup'
import { createSavedSession } from './tv-saved'

const RECENT_KEY = 'mp-party-recent-rooms'
const MAX_RECENT = 4
const RECENT_TTL_MS = 7 * 60 * 60 * 1000
const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/

export type GamesSubId = 'debate' | 'quiz'

export interface RecentRoomEntry {
  readonly kind: RoomKind
  readonly code: string
  readonly gameId?: GamesSubId
  readonly visitedAt: number
}

export interface LiveRecentRoom {
  readonly kind: RoomKind
  readonly code: string
  readonly url: string
  readonly gameId?: GamesSubId
  readonly playerCount?: number
  readonly queueCount?: number
}

export interface LiveGamesTvRoom {
  readonly code: string
  readonly gameId: GamesSubId
  readonly phase: string
  readonly playerCount: number
}

export interface LivePartyTvRoom {
  readonly code: string
  readonly guestCount?: number
  readonly queueCount?: number
}

export interface LiveTvRooms {
  readonly games: LiveGamesTvRoom | null
  readonly party: LivePartyTvRoom | null
}

function validCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return CODE_RE.test(clean) ? clean : null
}

function parseGameId(raw: unknown): GamesSubId | undefined {
  return raw === 'quiz' ? 'quiz' : raw === 'debate' ? 'debate' : undefined
}

function safeNonNegInt(raw: unknown): number | undefined {
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0
    ? Math.floor(raw)
    : undefined
}

export function readRecentRooms(now = Date.now()): RecentRoomEntry[] {
  const raw = store.get(RECENT_KEY)
  if (raw === null || raw === '') return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const out: RecentRoomEntry[] = []
    for (let i = 0; i < parsed.length; i += 1) {
      const row = parsed[i] as Partial<RecentRoomEntry> | null
      if (row === null || typeof row !== 'object') continue
      const kind =
        row.kind === 'party' ? 'party' : row.kind === 'games' ? 'games' : null
      const code = validCode(row.code)
      const visitedAt =
        typeof row.visitedAt === 'number' && Number.isFinite(row.visitedAt)
          ? row.visitedAt
          : 0
      if (kind === null || code === null || now - visitedAt > RECENT_TTL_MS) {
        continue
      }
      const gameId = kind === 'games' ? parseGameId(row.gameId) : undefined
      out.push({ kind, code, ...(gameId ? { gameId } : {}), visitedAt })
    }
    return out.slice(0, MAX_RECENT)
  } catch {
    return []
  }
}

function writeRecentRooms(entries: readonly RecentRoomEntry[]): void {
  if (entries.length === 0) store.remove(RECENT_KEY)
  else store.set(RECENT_KEY, JSON.stringify(entries.slice(0, MAX_RECENT)))
}

export function rememberRecentRoom(
  entry: { kind: RoomKind; code: string; gameId?: GamesSubId },
  now = Date.now(),
): void {
  const code = validCode(entry.code)
  if (code === null) return
  const existing = readRecentRooms(now).filter(
    (item) => !(item.kind === entry.kind && item.code === code),
  )
  const gameId = entry.kind === 'games' ? entry.gameId : undefined
  const next: RecentRoomEntry = {
    kind: entry.kind,
    code,
    ...(gameId ? { gameId } : {}),
    visitedAt: now,
  }
  writeRecentRooms([next, ...existing])
}

export function forgetRecentRoom(rawCode: string, now = Date.now()): void {
  const code = validCode(rawCode)
  if (code === null) return
  const next = readRecentRooms(now).filter((item) => item.code !== code)
  writeRecentRooms(next)
}

async function fetchJsonRecord(
  url: string,
  fetcher: typeof fetch,
): Promise<{ status: number; body: Record<string, unknown> | null }> {
  try {
    const res = await fetcher(url)
    if (!res.ok) return { status: res.status, body: null }
    const data = (await res.json()) as unknown
    if (data !== null && typeof data === 'object') {
      return { status: res.status, body: data as Record<string, unknown> }
    }
    return { status: res.status, body: null }
  } catch {
    return { status: 0, body: null }
  }
}

async function probeOneRecent(
  entry: RecentRoomEntry,
  fetcher: typeof fetch,
): Promise<{ live: LiveRecentRoom | null; expired: boolean }> {
  const api =
    entry.kind === 'party'
      ? `/api/party/${entry.code}`
      : `/api/games/${entry.code}`
  const { status, body } = await fetchJsonRecord(api, fetcher)
  if (status === 404) return { live: null, expired: true }
  if (body === null || body.code !== entry.code) {
    return { live: null, expired: false }
  }
  if (body.phase === 'ended' || body.status === 'ended') {
    return { live: null, expired: true }
  }
  if (entry.kind === 'games') {
    const gameId = parseGameId(body.gameId) ?? entry.gameId
    return {
      expired: false,
      live: {
        kind: 'games',
        code: entry.code,
        url: `/G/${entry.code}`,
        ...(gameId ? { gameId } : {}),
        playerCount: safeNonNegInt(body.playerCount),
      },
    }
  }
  return {
    expired: false,
    live: {
      kind: 'party',
      code: entry.code,
      url: `/P/${entry.code}`,
      playerCount: safeNonNegInt(body.guestCount),
      queueCount: safeNonNegInt(body.queueCount),
    },
  }
}

/** Verifies saved recent rooms against live workers and prunes ended ones. */
export async function probeLiveRecentRooms(
  fetcher: typeof fetch = fetch,
  now = Date.now(),
): Promise<LiveRecentRoom[]> {
  const saved = readRecentRooms(now)
  if (saved.length === 0) return []
  const results = await Promise.all(
    saved.map((entry) => probeOneRecent(entry, fetcher)),
  )
  const live: LiveRecentRoom[] = []
  const expiredKeys = new Set<string>()
  for (let i = 0; i < saved.length; i += 1) {
    const res = results[i]
    const entry = saved[i]
    if (res === undefined || entry === undefined) continue
    if (res.expired) {
      expiredKeys.add(`${entry.kind}:${entry.code}`)
      continue
    }
    if (res.live !== null) live.push(res.live)
  }
  if (expiredKeys.size > 0) {
    // Re-read current storage before pruning so rooms added in another tab survive.
    const latest = readRecentRooms(now).filter(
      (item) => !expiredKeys.has(`${item.kind}:${item.code}`),
    )
    writeRecentRooms(latest)
  }
  return live
}

/** Probes both saved TV sessions (Games and Karaoke Party) in parallel. */
export async function probeSavedTvRooms(
  fetcher: typeof fetch = fetch,
): Promise<LiveTvRooms> {
  const gamesSaved = createSavedSession('mp-games-tv').read()
  const partySaved = createSavedSession('mp-party-tv').read()
  const gamesCode = gamesSaved !== null ? validCode(gamesSaved.code) : null
  const partyCode = partySaved !== null ? validCode(partySaved.code) : null

  const gamesTask =
    gamesCode === null
      ? Promise.resolve(null)
      : fetchJsonRecord(`/api/games/${gamesCode}`, fetcher).then(
          ({ body }): LiveGamesTvRoom | null => {
            if (
              body === null ||
              body.code !== gamesCode ||
              body.phase === 'ended'
            ) {
              return null
            }
            const gameId = parseGameId(body.gameId)
            if (gameId === undefined) return null
            return {
              code: gamesCode,
              gameId,
              phase: typeof body.phase === 'string' ? body.phase : 'lobby',
              playerCount: safeNonNegInt(body.playerCount) ?? 0,
            }
          },
        )

  const partyTask =
    partyCode === null
      ? Promise.resolve(null)
      : fetchJsonRecord(`/api/party/${partyCode}`, fetcher).then(
          ({ body }): LivePartyTvRoom | null => {
            if (
              body === null ||
              body.code !== partyCode ||
              body.status === 'ended'
            ) {
              return null
            }
            return {
              code: partyCode,
              guestCount: safeNonNegInt(body.guestCount),
              queueCount: safeNonNegInt(body.queueCount),
            }
          },
        )

  const [games, party] = await Promise.all([gamesTask, partyTask])
  return { games, party }
}

function recentRoomTitle(room: LiveRecentRoom, locale: 'hr' | 'en'): string {
  if (room.kind === 'party') return 'Karaoke Party'
  if (room.gameId === 'quiz') {
    return locale === 'en' ? 'Party Pub Quiz' : 'Kviz na Eks'
  }
  if (room.gameId === 'debate') {
    return locale === 'en' ? 'No Filter Debate' : 'Bez Filtera'
  }
  return locale === 'en' ? 'Party Games' : 'Party Igre'
}

function pluralHr(n: number, one: string, few: string, many: string): string {
  if (n % 10 === 1 && n % 100 !== 11) return `${n} ${one}`
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) {
    return `${n} ${few}`
  }
  return `${n} ${many}`
}

export function formatPlayersCount(n: number, locale: 'hr' | 'en'): string {
  if (locale === 'en') return n === 1 ? '1 player' : `${n} players`
  return pluralHr(n, 'igrač', 'igrača', 'igrača')
}

export function formatSongsCount(n: number, locale: 'hr' | 'en'): string {
  if (locale === 'en') return n === 1 ? '1 song' : `${n} songs`
  return pluralHr(n, 'pjesma', 'pjesme', 'pjesama')
}

function recentRoomMeta(room: LiveRecentRoom, locale: 'hr' | 'en'): string {
  const parts = [formatCode(room.code)]
  if (room.kind === 'party') {
    if (room.queueCount !== undefined && room.queueCount > 0) {
      parts.push(formatSongsCount(room.queueCount, locale))
    } else if (room.playerCount !== undefined && room.playerCount > 0) {
      parts.push(formatPlayersCount(room.playerCount, locale))
    }
  } else if (room.playerCount !== undefined && room.playerCount > 0) {
    parts.push(formatPlayersCount(room.playerCount, locale))
  }
  return parts.join(' · ')
}

/** Shared HTML builder for live active rooms on /games/join and /party/. */
export function renderRecentRoomsHtml(
  rooms: readonly LiveRecentRoom[],
  locale: 'hr' | 'en',
): string {
  if (rooms.length === 0) return ''
  const heading = locale === 'en' ? 'Active rooms' : 'Aktivne sobe'
  const rows = rooms
    .map(
      (room) => `
      <a class="recent-room-link" href="${escapeHtml(room.url)}">
        <span class="recent-room-main">
          <span class="recent-room-title">${escapeHtml(recentRoomTitle(room, locale))}</span>
          <span class="recent-room-meta">${escapeHtml(recentRoomMeta(room, locale))}</span>
        </span>
        <svg class="recent-room-arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </a>`,
    )
    .join('')
  return `<div class="recent-rooms-head">${escapeHtml(heading)}</div><div class="recent-rooms-list">${rows}</div>`
}
