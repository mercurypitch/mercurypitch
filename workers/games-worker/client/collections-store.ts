// ============================================================
// Custom Collections store — account-synced D1 CRUD + JSON import/export
// ============================================================
//
// Reads the same-origin MercuryPitch auth token (`mp:authToken`), verifies a
// real account via `${api}/api/auth/me` (rejecting anonymous identities), and
// syncs private collections with `${api}/api/partyCollections`. Falls back to
// localStorage drafts when offline or on home LAN (`api === ''`).

import { PARTY_PACK_TEXT_LIMITS } from '../../../src/lib/party-game-packs'
import { store } from '../../party-shared/client/dom'
import type { PlayableGameId } from '../games/registry'
import type { CollectionItem } from '../src/collections-codec'
import { parseCollectionImport, sanitizeCollectionItems, serializeCollectionExport, } from '../src/collections-codec'
import type { GamesLocale } from '../src/i18n'
import { isGamesLocale } from '../src/i18n'
import { readGamesRuntime } from './games-runtime'

const SIGN_IN_KEY = 'mp:authToken'
const LOCAL_KEY = 'mp-games-local-collections'

export type { CollectionItem }
export {
  parseCollectionImport,
  sanitizeCollectionItems,
  serializeCollectionExport,
}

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

function readAuthToken(): string {
  return (store.get(SIGN_IN_KEY) ?? '').trim()
}

export function loginReturnUrl(returnPath: string): string {
  return `/#/login?return=${encodeURIComponent(returnPath)}`
}

export async function fetchAccountIdentity(): Promise<AccountIdentity> {
  const { api } = readGamesRuntime()
  const token = readAuthToken()
  if (api === '' || token === '') {
    return { signedIn: false, name: null, token: '' }
  }
  try {
    const res = await fetch(`${api}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return { signedIn: false, name: null, token: '' }
    const data = (await res.json()) as {
      user?: { email?: unknown; authProvider?: unknown }
      profile?: { displayName?: unknown } | null
    }
    if (data.user?.authProvider === 'anonymous') {
      return { signedIn: false, name: null, token: '' }
    }
    const display =
      typeof data.profile?.displayName === 'string'
        ? data.profile.displayName.trim()
        : ''
    const email =
      typeof data.user?.email === 'string' ? data.user.email.trim() : ''
    return {
      signedIn: true,
      name: display !== '' ? display : email !== '' ? email : 'MercuryPitch',
      token,
    }
  } catch {
    return { signedIn: false, name: null, token: '' }
  }
}

function normalizeRow(
  raw: Record<string, unknown>,
  source: 'account' | 'local',
): PartyCollection | null {
  const id = typeof raw.id === 'string' ? raw.id.trim() : ''
  const gameId =
    raw.gameId === 'debate' ? 'debate' : raw.gameId === 'quiz' ? 'quiz' : null
  const title =
    typeof raw.title === 'string'
      ? raw.title.trim().slice(0, PARTY_PACK_TEXT_LIMITS.title)
      : ''
  if (id === '' || gameId === null || title === '') return null
  const description =
    typeof raw.description === 'string'
      ? raw.description.trim().slice(0, PARTY_PACK_TEXT_LIMITS.description)
      : ''
  const locale: GamesLocale = isGamesLocale(raw.locale) ? raw.locale : 'hr'
  const items = sanitizeCollectionItems(gameId, raw.items)
  const updatedAt =
    typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString()
  return { id, gameId, title, description, locale, items, updatedAt, source }
}

export function readLocalCollections(): PartyCollection[] {
  const raw = store.get(LOCAL_KEY)
  if (raw === null || raw === '') return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const list: PartyCollection[] = []
    for (const row of parsed) {
      if (row !== null && typeof row === 'object') {
        const col = normalizeRow(row as Record<string, unknown>, 'local')
        if (col !== null) list.push(col)
      }
    }
    return list
  } catch {
    return []
  }
}

export function writeLocalCollections(
  list: readonly PartyCollection[],
): boolean {
  return store.set(
    LOCAL_KEY,
    JSON.stringify(
      list.map((c) => ({
        id: c.id,
        gameId: c.gameId,
        title: c.title,
        description: c.description,
        locale: c.locale,
        items: c.items,
        updatedAt: c.updatedAt,
      })),
    ),
  )
}

export function createLocalCollectionId(): string {
  return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

/** Synchronous localStorage save (safe for pagehide / visibilitychange on iOS Safari). */
export function saveLocalCollectionSync(
  col: Omit<PartyCollection, 'id' | 'updatedAt' | 'source'> & {
    id?: string
    source?: 'account' | 'local'
  },
  fallbackTitle?: string,
): { ok: true; collection: PartyCollection } | { ok: false; error: string } {
  const cleanItems = sanitizeCollectionItems(col.gameId, col.items)
  const title = (col.title.trim() || fallbackTitle?.trim() || '').slice(
    0,
    PARTY_PACK_TEXT_LIMITS.title,
  )
  if (title === '') return { ok: false, error: 'Title is required' }
  const existing = readLocalCollections()
  const id =
    col.id !== undefined && col.id !== '' ? col.id : createLocalCollectionId()
  const saved: PartyCollection = {
    id,
    gameId: col.gameId,
    title,
    description: col.description
      .trim()
      .slice(0, PARTY_PACK_TEXT_LIMITS.description),
    locale: col.locale,
    items: cleanItems,
    updatedAt: new Date().toISOString(),
    source: 'local',
  }
  const idx = existing.findIndex((c) => c.id === id)
  if (idx === -1) existing.unshift(saved)
  else existing[idx] = saved
  if (!writeLocalCollections(existing)) {
    return {
      ok: false,
      error:
        'Browser storage is full or blocked. Export JSON to keep your work.',
    }
  }
  return { ok: true, collection: saved }
}

export async function listPartyCollections(
  account: AccountIdentity,
): Promise<{ collections: PartyCollection[]; error: string | null }> {
  const { api } = readGamesRuntime()
  if (!account.signedIn || api === '' || account.token === '') {
    return { collections: readLocalCollections(), error: null }
  }
  try {
    const res = await fetch(`${api}/api/partyCollections`, {
      headers: { Authorization: `Bearer ${account.token}` },
    })
    if (!res.ok) {
      return {
        collections: readLocalCollections(),
        error: `HTTP ${res.status}`,
      }
    }
    const rows = (await res.json()) as unknown
    const list: PartyCollection[] = []
    if (Array.isArray(rows)) {
      for (const row of rows) {
        if (row !== null && typeof row === 'object') {
          const col = normalizeRow(row as Record<string, unknown>, 'account')
          if (col !== null) list.push(col)
        }
      }
    }
    list.sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1))
    return { collections: list, error: null }
  } catch {
    return { collections: readLocalCollections(), error: 'network' }
  }
}

export async function savePartyCollection(
  account: AccountIdentity,
  col: Omit<PartyCollection, 'id' | 'updatedAt' | 'source'> & {
    id?: string
    source?: 'account' | 'local'
  },
): Promise<
  { ok: true; collection: PartyCollection } | { ok: false; error: string }
> {
  const { api } = readGamesRuntime()
  const cleanItems = sanitizeCollectionItems(col.gameId, col.items)
  const payload = {
    gameId: col.gameId,
    title: col.title.trim().slice(0, PARTY_PACK_TEXT_LIMITS.title),
    description: col.description
      .trim()
      .slice(0, PARTY_PACK_TEXT_LIMITS.description),
    locale: col.locale,
    items: cleanItems,
  }
  if (payload.title === '') return { ok: false, error: 'Title is required' }

  if (!account.signedIn || api === '' || account.token === '') {
    return saveLocalCollectionSync(col)
  }

  try {
    const isUpdate =
      col.id !== undefined && col.id !== '' && col.source === 'account'
    const url = isUpdate
      ? `${api}/api/partyCollections/${encodeURIComponent(col.id as string)}`
      : `${api}/api/partyCollections`
    const res = await fetch(url, {
      method: isUpdate ? 'PATCH' : 'POST',
      headers: {
        Authorization: `Bearer ${account.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: string }
      return { ok: false, error: errBody.error ?? `HTTP ${res.status}` }
    }
    const row = (await res.json()) as Record<string, unknown>
    const normalized = normalizeRow(row, 'account')
    if (normalized === null) return { ok: false, error: 'Invalid server row' }
    return { ok: true, collection: normalized }
  } catch {
    return { ok: false, error: 'Network error' }
  }
}

export async function deletePartyCollection(
  account: AccountIdentity,
  col: Pick<PartyCollection, 'id' | 'source'>,
): Promise<boolean> {
  const { api } = readGamesRuntime()
  if (col.source === 'local' || !account.signedIn || api === '') {
    const next = readLocalCollections().filter((c) => c.id !== col.id)
    return writeLocalCollections(next)
  }
  try {
    const res = await fetch(
      `${api}/api/partyCollections/${encodeURIComponent(col.id)}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${account.token}` },
      },
    )
    return res.ok
  } catch {
    return false
  }
}
