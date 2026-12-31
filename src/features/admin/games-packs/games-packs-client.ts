// ============================================================
// Party Game Packs Admin API client — Content Studio transport
// ============================================================

import { fetchWithDeadline } from '@/db/api-fetch'
import { adminApiUrl, adminAuthHeaders, adminFetchInit } from '@/lib/admin-api'
import { API_BASE_URL } from '@/lib/defaults'
import type { PartyGamePack, PartyPackWriteInput } from '@/lib/party-game-packs'
import { ADMIN_GAME_PACKS_PATH } from '@/lib/party-game-packs'
import type { AdminEnvironment } from '../admin-environment'
import { adminEnvironment } from '../admin-environment'

export type Fetcher = (input: string, init?: RequestInit) => Promise<Response>

export type GamePacksApiError =
  | { readonly kind: 'forbidden'; readonly message: string }
  | {
      readonly kind: 'refused'
      readonly status: number
      readonly message: string
    }
  | { readonly kind: 'unreadable'; readonly message: string }
  | { readonly kind: 'offline'; readonly message: string }

export type GamePacksApiResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: GamePacksApiError }

const fetchNow: Fetcher = (input, init) =>
  fetchWithDeadline(input, init, { userAction: true })

export function gamePacksEnvironment(): AdminEnvironment {
  const base = API_BASE_URL ?? ''
  return adminEnvironment(base === '' ? window.location.origin : base)
}

const OFFLINE: GamePacksApiError = {
  kind: 'offline',
  message: 'The content API could not be reached.',
}

const UNREADABLE: GamePacksApiError = {
  kind: 'unreadable',
  message: 'The API returned an unexpected payload.',
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown
  } catch {
    return undefined
  }
}

async function refusalOf(response: Response): Promise<GamePacksApiError> {
  const body = await readJson(response)
  const msg =
    isRecord(body) && typeof body.error === 'string' ? body.error : null
  if (response.status === 403) {
    return { kind: 'forbidden', message: msg ?? 'Admin key required' }
  }
  return {
    kind: 'refused',
    status: response.status,
    message: msg ?? `The API answered ${response.status}.`,
  }
}

function readPack(raw: unknown): PartyGamePack | null {
  if (!isRecord(raw)) return null
  if (
    typeof raw.id !== 'string' ||
    typeof raw.slug !== 'string' ||
    (raw.gameId !== 'quiz' && raw.gameId !== 'debate') ||
    (raw.locale !== 'hr' && raw.locale !== 'en') ||
    typeof raw.title !== 'string' ||
    typeof raw.schemaVersion !== 'number' ||
    (raw.status !== 'draft' &&
      raw.status !== 'published' &&
      raw.status !== 'archived') ||
    typeof raw.revision !== 'number' ||
    !Array.isArray(raw.items)
  ) {
    return null
  }
  return {
    id: raw.id,
    slug: raw.slug,
    gameId: raw.gameId,
    locale: raw.locale,
    title: raw.title,
    description: typeof raw.description === 'string' ? raw.description : '',
    schemaVersion: raw.schemaVersion,
    status: raw.status,
    revision: raw.revision,
    items: raw.items,
    publishedAt: typeof raw.publishedAt === 'string' ? raw.publishedAt : null,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
    updatedBy: typeof raw.updatedBy === 'string' ? raw.updatedBy : null,
  }
}

/** One signed-in call to an admin route. The section's Usage view asks through it
 * too (games-usage/games-usage-client.ts). */
export async function callAdmin<T>(
  adminKey: string,
  path: string,
  init: RequestInit,
  read: (body: unknown) => T | null,
  fetcher: Fetcher = fetchNow,
): Promise<GamePacksApiResult<T>> {
  let response: Response
  try {
    response = await fetcher(
      adminApiUrl(path, adminKey),
      adminFetchInit(adminKey, init),
    )
  } catch {
    return { ok: false, error: OFFLINE }
  }
  if (!response.ok) return { ok: false, error: await refusalOf(response) }
  const parsed = read(await readJson(response))
  return parsed === null
    ? { ok: false, error: UNREADABLE }
    : { ok: true, value: parsed }
}

export function fetchAdminGamePacks(
  adminKey: string,
  fetcher: Fetcher = fetchNow,
): Promise<GamePacksApiResult<PartyGamePack[]>> {
  return callAdmin(
    adminKey,
    ADMIN_GAME_PACKS_PATH,
    { headers: adminAuthHeaders(adminKey), cache: 'no-store' },
    (body) => {
      if (!isRecord(body) || !Array.isArray(body.packs)) return null
      const packs = body.packs.map(readPack)
      return packs.every((p): p is PartyGamePack => p !== null) ? packs : null
    },
    fetcher,
  )
}

export function createAdminGamePack(
  adminKey: string,
  input: PartyPackWriteInput,
  fetcher: Fetcher = fetchNow,
): Promise<GamePacksApiResult<PartyGamePack>> {
  return callAdmin(
    adminKey,
    ADMIN_GAME_PACKS_PATH,
    {
      method: 'POST',
      headers: adminAuthHeaders(adminKey, {
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify(input),
    },
    (body) => (isRecord(body) ? readPack(body.pack) : null),
    fetcher,
  )
}

export function updateAdminGamePack(
  adminKey: string,
  id: string,
  input: PartyPackWriteInput,
  fetcher: Fetcher = fetchNow,
): Promise<GamePacksApiResult<PartyGamePack>> {
  return callAdmin(
    adminKey,
    `${ADMIN_GAME_PACKS_PATH}/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: adminAuthHeaders(adminKey, {
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify(input),
    },
    (body) => (isRecord(body) ? readPack(body.pack) : null),
    fetcher,
  )
}

export function publishAdminGamePack(
  adminKey: string,
  id: string,
  publish: boolean,
  expectedRevision?: number,
  fetcher: Fetcher = fetchNow,
): Promise<GamePacksApiResult<PartyGamePack>> {
  const action = publish ? 'publish' : 'unpublish'
  const init: RequestInit =
    expectedRevision !== undefined
      ? {
          method: 'POST',
          headers: adminAuthHeaders(adminKey, {
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ expectedRevision }),
        }
      : {
          method: 'POST',
          headers: adminAuthHeaders(adminKey),
        }
  return callAdmin(
    adminKey,
    `${ADMIN_GAME_PACKS_PATH}/${encodeURIComponent(id)}/${action}`,
    init,
    (body) => (isRecord(body) ? readPack(body.pack) : null),
    fetcher,
  )
}

export function deleteAdminGamePack(
  adminKey: string,
  id: string,
  fetcher: Fetcher = fetchNow,
): Promise<GamePacksApiResult<{ deleted: true; id: string }>> {
  return callAdmin(
    adminKey,
    `${ADMIN_GAME_PACKS_PATH}/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: adminAuthHeaders(adminKey),
    },
    (body) =>
      isRecord(body) && body.deleted === true && typeof body.id === 'string'
        ? { deleted: true, id: body.id }
        : null,
    fetcher,
  )
}
