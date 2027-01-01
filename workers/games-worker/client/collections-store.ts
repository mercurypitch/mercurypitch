// ============================================================
// Collections store — somebody's collections, for pages that only read them
// ============================================================
//
// The lobby lists the host's collections from the account, or those on this
// phone. Writing them is the business of /games/collections alone
// (collections-vault.ts and collections-sync.ts).

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { store } from '../../party-shared/client/dom'
import type { PlayableGameId } from '../games/registry'
import type { CollectionItem } from '../src/collections-codec'
import { sanitizeCollectionItems } from '../src/collections-codec'
import type { GamesLocale } from '../src/i18n'
import { isGamesLocale } from '../src/i18n'
import { COLLECTIONS, defaultTitle, OLD_DRAFTS, THIS_DEVICE, } from './collections-shelf'
import { isRecord } from './collections-values'
import { readGamesRuntime } from './games-runtime'

const SIGN_IN_KEY = 'mp:authToken'

export interface PartyCollection {
  id: string
  gameId: PlayableGameId
  title: string
  description: string
  locale: GamesLocale
  items: CollectionItem[]
  updatedAt: string
  source: 'account' | 'local'
}

export interface AccountIdentity {
  signedIn: boolean
  name: string | null
  token: string
}

const signedOut: AccountIdentity = { signedIn: false, name: null, token: '' }

export function loginReturnUrl(returnPath: string): string {
  return `/#/login?return=${encodeURIComponent(returnPath)}`
}

interface Me {
  user?: { email?: unknown; authProvider?: unknown }
  profile?: { displayName?: unknown } | null
}

/** Who the account says this is, or null without an answer. */
async function fetchMe(token: string): Promise<Me | null> {
  try {
    const res = await fetch(`${readGamesRuntime().api}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return res.ok ? ((await res.json()) as Me) : null
  } catch {
    return null
  }
}

function nameOf({ user, profile }: Me): string | null {
  for (const raw of [profile?.displayName, user?.email]) {
    if (typeof raw === 'string' && raw.trim() !== '') return raw.trim()
  }
  return null
}

export async function fetchAccountName(token: string): Promise<string | null> {
  const me = await fetchMe(token)
  return me === null ? null : nameOf(me)
}

export async function fetchAccountIdentity(): Promise<AccountIdentity> {
  const token = (store.get(SIGN_IN_KEY) ?? '').trim()
  if (readGamesRuntime().api === '' || token === '') return signedOut
  const me = await fetchMe(token)
  if (me === null || me.user?.authProvider === 'anonymous') return signedOut
  return { signedIn: true, name: nameOf(me) ?? 'MercuryPitch', token }
}

function normalizeRow(
  raw: unknown,
  source: 'account' | 'local',
): PartyCollection | null {
  if (!isRecord(raw)) return null
  const { id, gameId, title, description, updatedAt } = raw
  if (gameId !== 'quiz' && gameId !== 'debate') return null
  if (typeof id !== 'string' || id.trim() === '') return null
  const locale: GamesLocale = isGamesLocale(raw.locale) ? raw.locale : 'hr'
  const text = (value: unknown, max: number): string =>
    typeof value === 'string' ? value.trim().slice(0, max) : ''
  const name = text(title, PARTY_PACK_TEXT_LIMITS.title)
  return {
    id: id.trim(),
    gameId,
    title: name === '' ? defaultTitle(gameId, locale) : name,
    description: text(description, PARTY_PACK_TEXT_LIMITS.description),
    locale,
    items: sanitizeCollectionItems(gameId, raw.items),
    updatedAt:
      typeof updatedAt === 'string' ? updatedAt : new Date().toISOString(),
    source,
  }
}

function normalizeRows(
  rows: readonly unknown[],
  source: 'account' | 'local',
): PartyCollection[] {
  return rows
    .map((row) => normalizeRow(row, source))
    .filter((col): col is PartyCollection => col !== null)
    .sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1))
}

function parse(text: string | null): unknown {
  try {
    return JSON.parse(text ?? 'null') as unknown
  } catch {
    return null
  }
}

/** What somebody wrote on this phone without signing in. */
function readLocalCollections(): PartyCollection[] {
  const old = parse(store.get(OLD_DRAFTS))
  const rows: unknown[] = Array.isArray(old) ? old.slice() : []
  for (const key of store.keys()) {
    if (key.indexOf(`${COLLECTIONS}${THIS_DEVICE}:`) !== 0) continue
    const kept = parse(store.get(key))
    if (!isRecord(kept) || kept.gone === true || !isRecord(kept.row)) continue
    const at = typeof kept.touched === 'number' ? kept.touched : 0
    const updatedAt = new Date(at).toISOString()
    rows.push({ ...kept.row, id: kept.id, updatedAt })
  }
  return normalizeRows(rows, 'local')
}

export async function listPartyCollections(
  account: AccountIdentity,
): Promise<{ collections: PartyCollection[]; error: string | null }> {
  const { api } = readGamesRuntime()
  const here = (error: string | null) => ({
    collections: readLocalCollections(),
    error,
  })
  if (!account.signedIn || api === '' || account.token === '') return here(null)
  try {
    const res = await fetch(`${api}/api/partyCollections`, {
      headers: { Authorization: `Bearer ${account.token}` },
    })
    if (!res.ok) return here(`HTTP ${res.status}`)
    const rows = (await res.json()) as unknown
    const list = Array.isArray(rows) ? (rows as unknown[]) : []
    return { collections: normalizeRows(list, 'account'), error: null }
  } catch {
    return here('network')
  }
}
