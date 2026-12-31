// ============================================================
// Party Game Packs routes — versioned admin CMS + public live pack feed
// ============================================================
//
// Backed by party_game_packs (0077_party_game_packs.sql). Shared types and
// sanitization live in src/lib/party-game-packs.ts.
//
//   GET    /api/games/packs                    Public. Published packs with
//                                              schema_version <= ?schemaVersion
//                                              (optional ?gameId, ?locale).
//                                              Cached 60s + strong ETag / 304.
//   GET    /api/admin/game-packs               Admin. All packs (draft + live).
//   POST   /api/admin/game-packs               Admin. Create a draft pack.
//   PUT    /api/admin/game-packs/:id           Admin. Update pack & bump revision.
//   POST   /api/admin/game-packs/:id/publish   Admin. Move pack to published.
//   POST   /api/admin/game-packs/:id/unpublish Admin. Move pack back to draft.
//   DELETE /api/admin/game-packs/:id           Admin. Permanently delete pack.

import type { PartyGamePack, PartyPackGameId, PartyPackItem, PartyPackLocale, PartyPackStatus, PublicPartyGamePack, PublicPartyGamePacksResponse, } from '../../../src/lib/party-game-packs'
import { ADMIN_GAME_PACKS_PATH, isPartyPackGameId, isPartyPackLocale, isPartyPackStatus, MAX_PARTY_PACK_ITEMS, parsePartyPackWrite, parseSchemaVersionParam, PUBLIC_GAME_PACKS_PATH, sanitizePartyPackItems, } from '../../../src/lib/party-game-packs'
import type { AdminResolution } from './access'
import type { Env } from './auth'

type Respond = (body: object | null, init?: ResponseInit) => Response

export interface PartyGamePacksContext {
  respond: Respond
  admin: () => Promise<AdminResolution>
}

const ADMIN_ITEM_PREFIX = `${ADMIN_GAME_PACKS_PATH}/`
const PUBLIC_CACHE = 'public, max-age=60, stale-while-revalidate=300'
const NO_STORE = { 'Cache-Control': 'private, no-store' }
const MAX_PACK_BODY_BYTES = 256 * 1024

const COLUMNS =
  'id, slug, game_id, locale, title, description, schema_version, status, revision, items_json, published_at, created_at, updated_at, updated_by'

interface PackDbRow {
  id: string
  slug: string
  game_id: string
  locale: string
  title: string
  description: string
  schema_version: number
  status: string
  revision: number
  items_json: string
  published_at: string | null
  created_at: string
  updated_at: string
  updated_by: string | null
}

/** True for every path this module handles; index.ts dispatches on it. */
export function isPartyGamePacksPath(pathname: string): boolean {
  return (
    pathname === PUBLIC_GAME_PACKS_PATH ||
    pathname === ADMIN_GAME_PACKS_PATH ||
    pathname.startsWith(ADMIN_ITEM_PREFIX)
  )
}

function methodNotAllowed(respond: Respond, allow: string): Response {
  return respond(
    { error: 'Method not allowed' },
    { status: 405, headers: { Allow: allow } },
  )
}

function forbidden(respond: Respond): Response {
  return respond(
    { error: 'Admin key required' },
    { status: 403, headers: NO_STORE },
  )
}

function badRequest(respond: Respond, error: string): Response {
  return respond({ error }, { status: 400, headers: NO_STORE })
}

function notFound(respond: Respond): Response {
  return respond(
    { error: 'Game pack not found' },
    { status: 404, headers: NO_STORE },
  )
}

function revisionConflict(respond: Respond): Response {
  return respond(
    {
      error:
        'This pack was updated elsewhere (revision mismatch). Refresh packs before saving.',
    },
    { status: 409, headers: NO_STORE },
  )
}

async function readOptionalExpectedRevision(
  request: Request,
  respond: Respond,
): Promise<{ revision: number | undefined } | { error: Response }> {
  let raw: string
  try {
    raw = await request.text()
  } catch {
    return { error: badRequest(respond, 'Invalid JSON body') }
  }
  if (raw.trim() === '') return { revision: undefined }
  let parsed: unknown
  try {
    parsed = JSON.parse(raw) as unknown
  } catch {
    return { error: badRequest(respond, 'Invalid JSON body') }
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { error: badRequest(respond, 'Body must be a JSON object') }
  }
  const rev = (parsed as { expectedRevision?: unknown }).expectedRevision
  if (rev === undefined) return { revision: undefined }
  if (typeof rev !== 'number' || !Number.isInteger(rev) || rev < 1) {
    return {
      error: badRequest(respond, 'expectedRevision must be a positive integer'),
    }
  }
  return { revision: rev }
}

function parseStoredItems(
  gameId: PartyPackGameId,
  rawJson: string,
): PartyPackItem[] {
  try {
    return sanitizePartyPackItems(
      gameId,
      JSON.parse(rawJson),
      MAX_PARTY_PACK_ITEMS,
    )
  } catch {
    return []
  }
}

function toAdminPack(row: PackDbRow): PartyGamePack {
  const gameId: PartyPackGameId = isPartyPackGameId(row.game_id)
    ? row.game_id
    : 'quiz'
  const locale: PartyPackLocale = isPartyPackLocale(row.locale)
    ? row.locale
    : 'hr'
  const status: PartyPackStatus = isPartyPackStatus(row.status)
    ? row.status
    : 'draft'
  return {
    id: row.id,
    slug: row.slug,
    gameId,
    locale,
    title: row.title,
    description: row.description,
    schemaVersion: row.schema_version,
    status,
    revision: row.revision,
    items: parseStoredItems(gameId, row.items_json),
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  }
}

function toPublicPack(row: PackDbRow): PublicPartyGamePack {
  const full = toAdminPack(row)
  return {
    id: full.id,
    slug: full.slug,
    gameId: full.gameId,
    locale: full.locale,
    title: full.title,
    description: full.description,
    schemaVersion: full.schemaVersion,
    revision: full.revision,
    items: full.items,
    publishedAt: full.publishedAt,
    updatedAt: full.updatedAt,
  }
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text),
  )
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function etagMatches(header: string | null, etag: string): boolean {
  if (header === null) return false
  return header.split(',').some((candidate) => {
    const tag = candidate.trim()
    return tag === '*' || tag === etag || tag === `W/${etag}`
  })
}

async function readJsonBody(
  request: Request,
  respond: Respond,
): Promise<{ value: unknown } | { error: Response }> {
  const declared = Number(request.headers.get('Content-Length') ?? '0')
  if (declared > MAX_PACK_BODY_BYTES) {
    return {
      error: respond(
        { error: 'Payload too large' },
        { status: 413, headers: NO_STORE },
      ),
    }
  }
  let raw: string
  try {
    raw = await request.text()
  } catch {
    return { error: badRequest(respond, 'Invalid JSON body') }
  }
  if (raw.length > MAX_PACK_BODY_BYTES) {
    return {
      error: respond(
        { error: 'Payload too large' },
        { status: 413, headers: NO_STORE },
      ),
    }
  }
  try {
    return { value: JSON.parse(raw) as unknown }
  } catch {
    return { error: badRequest(respond, 'Invalid JSON body') }
  }
}

function decodeId(segment: string): string | null {
  let decoded: string
  try {
    decoded = decodeURIComponent(segment).trim()
  } catch {
    return null
  }
  if (decoded === '' || decoded.length > 80 || decoded.includes('/')) {
    return null
  }
  return decoded
}

function isUniqueConstraintError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err)
  return /UNIQUE constraint failed/i.test(msg)
}

function latestTimestamp(rows: readonly PublicPartyGamePack[]): string | null {
  let best: string | null = null
  for (const row of rows) {
    if (best === null || row.updatedAt > best) best = row.updatedAt
  }
  return best
}

// ── Public feed: GET /api/games/packs ────────────────────────────────

async function getPublicPacks(
  request: Request,
  env: Env,
  url: URL,
  respond: Respond,
): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return methodNotAllowed(respond, 'GET, HEAD')
  }
  const schemaVersion = parseSchemaVersionParam(
    url.searchParams.get('schemaVersion'),
  )
  if (schemaVersion === null) {
    return badRequest(respond, 'schemaVersion must be an integer from 1 to 99')
  }
  const gameParam = url.searchParams.get('gameId')
  if (gameParam !== null && gameParam !== '' && !isPartyPackGameId(gameParam)) {
    return badRequest(respond, 'gameId must be "quiz" or "debate"')
  }
  const localeParam = url.searchParams.get('locale')
  if (
    localeParam !== null &&
    localeParam !== '' &&
    !isPartyPackLocale(localeParam)
  ) {
    return badRequest(respond, 'locale must be "hr" or "en"')
  }

  const clauses = ["status = 'published'", 'schema_version <= ?']
  const binds: (string | number)[] = [schemaVersion]
  if (gameParam !== null && gameParam !== '') {
    clauses.push('game_id = ?')
    binds.push(gameParam)
  }
  if (localeParam !== null && localeParam !== '') {
    clauses.push('locale = ?')
    binds.push(localeParam)
  }

  const { results } = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM party_game_packs
      WHERE ${clauses.join(' AND ')}
      ORDER BY updated_at DESC, slug ASC`,
  )
    .bind(...binds)
    .all<PackDbRow>()

  const packs = results.map(toPublicPack)
  const payload: PublicPartyGamePacksResponse = {
    schemaVersion,
    updatedAt: latestTimestamp(packs),
    packs,
  }
  const etag = `"${await sha256Hex(JSON.stringify(payload))}"`
  const headers = { 'Cache-Control': PUBLIC_CACHE, ETag: etag }
  if (etagMatches(request.headers.get('If-None-Match'), etag)) {
    return respond(null, { status: 304, headers })
  }
  if (request.method === 'HEAD') {
    return respond(null, {
      headers: { ...headers, 'Content-Type': 'application/json' },
    })
  }
  return respond(payload, { headers })
}

// ── Admin list & create: /api/admin/game-packs ───────────────────────

async function listAdminPacks(env: Env, respond: Respond): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM party_game_packs ORDER BY updated_at DESC, slug ASC`,
  ).all<PackDbRow>()
  return respond({ packs: results.map(toAdminPack) }, { headers: NO_STORE })
}

async function createAdminPack(
  request: Request,
  env: Env,
  respond: Respond,
  actor: string | null,
): Promise<Response> {
  const body = await readJsonBody(request, respond)
  if ('error' in body) return body.error
  const parsed = parsePartyPackWrite(body.value)
  if (!parsed.ok) return badRequest(respond, parsed.error)

  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const v = parsed.value
  try {
    await env.DB.prepare(
      `INSERT INTO party_game_packs
         (id, slug, game_id, locale, title, description, schema_version, status, revision, items_json, published_at, created_at, updated_at, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', 1, ?, NULL, ?, ?, ?)`,
    )
      .bind(
        id,
        v.slug,
        v.gameId,
        v.locale,
        v.title,
        v.description,
        v.schemaVersion,
        JSON.stringify(v.items),
        now,
        now,
        actor,
      )
      .run()
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return respond(
        { error: `A pack with slug "${v.slug}" already exists` },
        { status: 409, headers: NO_STORE },
      )
    }
    throw err
  }
  const row = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM party_game_packs WHERE id = ?`,
  )
    .bind(id)
    .first<PackDbRow>()
  if (row === null) return notFound(respond)
  return respond({ pack: toAdminPack(row) }, { status: 201, headers: NO_STORE })
}

// ── Admin item routes: /api/admin/game-packs/:id[/publish|/unpublish] ─

async function updateAdminPack(
  id: string,
  request: Request,
  env: Env,
  respond: Respond,
  actor: string | null,
): Promise<Response> {
  const existing = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM party_game_packs WHERE id = ?`,
  )
    .bind(id)
    .first<PackDbRow>()
  if (existing === null) return notFound(respond)

  const body = await readJsonBody(request, respond)
  if ('error' in body) return body.error
  const parsed = parsePartyPackWrite(body.value)
  if (!parsed.ok) return badRequest(respond, parsed.error)

  const v = parsed.value
  if (existing.status === 'published' && v.items.length === 0) {
    return badRequest(
      respond,
      'A published pack must contain at least one valid entry. Move it to draft first to clear entries.',
    )
  }

  const now = new Date().toISOString()
  let changes = 0
  try {
    const sql =
      v.expectedRevision !== undefined
        ? `UPDATE party_game_packs
              SET slug = ?, game_id = ?, locale = ?, title = ?, description = ?,
                  schema_version = ?, revision = revision + 1, items_json = ?,
                  updated_at = ?, updated_by = ?
            WHERE id = ? AND revision = ?`
        : `UPDATE party_game_packs
              SET slug = ?, game_id = ?, locale = ?, title = ?, description = ?,
                  schema_version = ?, revision = revision + 1, items_json = ?,
                  updated_at = ?, updated_by = ?
            WHERE id = ?`
    const binds: (string | number | null)[] = [
      v.slug,
      v.gameId,
      v.locale,
      v.title,
      v.description,
      v.schemaVersion,
      JSON.stringify(v.items),
      now,
      actor,
      id,
      ...(v.expectedRevision !== undefined ? [v.expectedRevision] : []),
    ]
    const res = await env.DB.prepare(sql)
      .bind(...binds)
      .run()
    changes = res.meta.changes ?? 0
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return respond(
        { error: `A pack with slug "${v.slug}" already exists` },
        { status: 409, headers: NO_STORE },
      )
    }
    throw err
  }

  if (changes === 0 && v.expectedRevision !== undefined) {
    const check = await env.DB.prepare(
      `SELECT id FROM party_game_packs WHERE id = ?`,
    )
      .bind(id)
      .first<{ id: string }>()
    return check === null ? notFound(respond) : revisionConflict(respond)
  }

  const updated = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM party_game_packs WHERE id = ?`,
  )
    .bind(id)
    .first<PackDbRow>()
  if (updated === null) return notFound(respond)
  return respond({ pack: toAdminPack(updated) }, { headers: NO_STORE })
}

async function setPackPublishStatus(
  id: string,
  publish: boolean,
  request: Request,
  env: Env,
  respond: Respond,
  actor: string | null,
): Promise<Response> {
  const revCheck = await readOptionalExpectedRevision(request, respond)
  if ('error' in revCheck) return revCheck.error
  const expectedRevision = revCheck.revision

  const existing = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM party_game_packs WHERE id = ?`,
  )
    .bind(id)
    .first<PackDbRow>()
  if (existing === null) return notFound(respond)

  if (
    expectedRevision !== undefined &&
    existing.revision !== expectedRevision
  ) {
    return revisionConflict(respond)
  }

  const current = toAdminPack(existing)
  if (publish && current.items.length === 0) {
    return badRequest(
      respond,
      'Add at least one valid entry before publishing this pack.',
    )
  }
  const now = new Date().toISOString()
  const whereClause =
    expectedRevision !== undefined
      ? 'WHERE id = ? AND revision = ?'
      : 'WHERE id = ?'
  const whereBinds =
    expectedRevision !== undefined ? [id, expectedRevision] : [id]
  const res = publish
    ? await env.DB.prepare(
        `UPDATE party_game_packs
            SET status = 'published', revision = revision + 1,
                published_at = ?, updated_at = ?, updated_by = ?
          ${whereClause}`,
      )
        .bind(now, now, actor, ...whereBinds)
        .run()
    : await env.DB.prepare(
        `UPDATE party_game_packs
            SET status = 'draft', revision = revision + 1,
                updated_at = ?, updated_by = ?
          ${whereClause}`,
      )
        .bind(now, actor, ...whereBinds)
        .run()
  if ((res.meta.changes ?? 0) === 0 && expectedRevision !== undefined) {
    const check = await env.DB.prepare(
      `SELECT id FROM party_game_packs WHERE id = ?`,
    )
      .bind(id)
      .first<{ id: string }>()
    return check === null ? notFound(respond) : revisionConflict(respond)
  }
  const updated = await env.DB.prepare(
    `SELECT ${COLUMNS} FROM party_game_packs WHERE id = ?`,
  )
    .bind(id)
    .first<PackDbRow>()
  if (updated === null) return notFound(respond)
  return respond({ pack: toAdminPack(updated) }, { headers: NO_STORE })
}

async function deleteAdminPack(
  id: string,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const res = await env.DB.prepare(`DELETE FROM party_game_packs WHERE id = ?`)
    .bind(id)
    .run()
  if ((res.meta.changes ?? 0) === 0) return notFound(respond)
  return respond({ deleted: true, id }, { headers: NO_STORE })
}

async function handleAdminCollectionRoute(
  request: Request,
  env: Env,
  context: PartyGamePacksContext,
): Promise<Response> {
  const { respond } = context
  if (request.method !== 'GET' && request.method !== 'POST') {
    return methodNotAllowed(respond, 'GET, POST')
  }
  const admin = await context.admin()
  if (!admin.authorized) return forbidden(respond)
  if (request.method === 'GET') return listAdminPacks(env, respond)
  return createAdminPack(
    request,
    env,
    respond,
    admin.accessIdentity?.subject ?? null,
  )
}

async function handleAdminItemRoute(
  rest: string,
  request: Request,
  env: Env,
  context: PartyGamePacksContext,
): Promise<Response> {
  const { respond } = context
  const parts = rest.split('/')
  if (parts.length > 2) {
    return respond({ error: 'Not found' }, { status: 404, headers: NO_STORE })
  }
  const id = decodeId(parts[0] ?? '')
  if (id === null) return badRequest(respond, 'Invalid pack id')
  const action = parts[1]

  if (action === 'publish' || action === 'unpublish') {
    if (request.method !== 'POST') return methodNotAllowed(respond, 'POST')
    const admin = await context.admin()
    if (!admin.authorized) return forbidden(respond)
    return setPackPublishStatus(
      id,
      action === 'publish',
      request,
      env,
      respond,
      admin.accessIdentity?.subject ?? null,
    )
  }
  if (action !== undefined) {
    return respond({ error: 'Not found' }, { status: 404, headers: NO_STORE })
  }
  if (request.method !== 'PUT' && request.method !== 'DELETE') {
    return methodNotAllowed(respond, 'PUT, DELETE')
  }
  const admin = await context.admin()
  if (!admin.authorized) return forbidden(respond)
  if (request.method === 'DELETE') return deleteAdminPack(id, env, respond)
  return updateAdminPack(
    id,
    request,
    env,
    respond,
    admin.accessIdentity?.subject ?? null,
  )
}

export async function handlePartyGamePacksRequest(
  request: Request,
  env: Env,
  url: URL,
  context: PartyGamePacksContext,
): Promise<Response> {
  if (url.pathname === PUBLIC_GAME_PACKS_PATH) {
    return getPublicPacks(request, env, url, context.respond)
  }
  if (url.pathname === ADMIN_GAME_PACKS_PATH) {
    return handleAdminCollectionRoute(request, env, context)
  }
  const rest = url.pathname.slice(ADMIN_ITEM_PREFIX.length)
  return handleAdminItemRoute(rest, request, env, context)
}
