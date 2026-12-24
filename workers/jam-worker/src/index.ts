// ── Jam Signaling Worker ─────────────────────────────────────────────
// WebSocket upgrade router → Durable Object signaling relay.
//
// Endpoints:
//   WS  /api/jam/rooms/new          — Create a new jam room
//   WS  /api/jam/rooms/:id/signal   — Join existing room for signaling
//   POST /api/jam/rooms             — REST: create room (non-WS)
//   GET  /api/jam/rooms/:id         — REST: room info

import { addressKey } from '../../party-worker/src/limits'
import type { Env } from './env'
import { borrowRelay } from './relay-desk'
import { roomHasActivePeers } from './room-activity-core'
import { isJamRoomId, normalizeJamRoomId, withJamConnectionContext, } from './signaling-intent'
import { STUN_ONLY, TURN_TTL_SECONDS } from './turn'

export { JamHostVerifier } from './host-verification'
export { JamRoom } from './jam-room'
export { RelayAccess } from './relay-access'
export { RelayDesk } from './relay-desk'

function isLocalHost(host: string): boolean {
  return (
    host === 'localhost' ||
    host.startsWith('localhost:') ||
    host === '127.0.0.1' ||
    host.startsWith('127.0.0.1:')
  )
}

/**
 * Gate WebSocket upgrades / room creation by Origin without hardcoding any
 * domains. The jam worker's routes are host-pinned (see wrangler.jsonc), and
 * the client always connects same-origin (lib/jam/signaling.ts builds the URL
 * from window.location.host), so a legitimate page is first-party with the
 * worker. We derive "allowed" from the request's own host rather than a magic
 * origin string, which keeps dev and prod correct with zero configuration.
 * Local development (the wrangler-dev host) is permissive, and an optional
 * ALLOWED_ORIGINS env can add extra first-party origins if ever needed.
 */
function isOriginAllowed(request: Request, env: Env): boolean {
  const requestHost = new URL(request.url).host
  // Local dev (wrangler dev behind the Vite proxy) — no cross-site risk.
  if (isLocalHost(requestHost)) return true

  const origin = request.headers.get('Origin')
  if (origin === null) return false
  let originHost: string
  try {
    originHost = new URL(origin).host
  } catch {
    return false
  }
  // First-party: the page must be served from the same host as this worker.
  if (originHost === requestHost) return true

  // Optional explicit extras (comma-separated full origins).
  const extra = env.ALLOWED_ORIGINS
  if (extra === undefined) return false
  return extra.split(',').some((o) => o.trim() === origin)
}

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': '*',
}

function respond(body: object | null, init?: ResponseInit): Response {
  const headers = { ...CORS, ...(init?.headers as Record<string, string>) }
  const status = init?.status ?? 200
  if (body === null) return new Response(null, { ...init, headers, status })
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { 'Content-Type': 'application/json', ...headers },
    status,
  })
}

/**
 * Generate a room id. Cryptographically random (not Math.random) over an
 * unambiguous alphabet — 32^8 ≈ 1.1e12 space, so room ids can't be enumerated.
 */
function newRoomId(): string {
  const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  let id = ''
  for (const b of bytes) id += ALPHABET[b % ALPHABET.length]
  return id
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS })
    }

    // Gate the security-relevant endpoints (WebSocket signaling upgrades and
    // room creation) by Origin. These always carry an Origin header from a
    // browser; the read-only GET room-info path is left ungated because a
    // same-origin GET may legitimately omit Origin.
    const isWsUpgrade = request.headers.get('Upgrade') === 'websocket'
    if (
      (isWsUpgrade || request.method === 'POST') &&
      !isOriginAllowed(request, env)
    ) {
      return respond({ error: 'Origin not allowed' }, { status: 403 })
    }

    // ── WS: Create room ───────────────────────────────────────────
    if (url.pathname === '/api/jam/rooms/new') {
      if (request.headers.get('Upgrade') !== 'websocket') {
        return respond({ error: 'WebSocket upgrade required' }, { status: 426 })
      }
      const roomId = newRoomId()
      const doId = env.JAM_ROOM.idFromName(roomId)
      const stub = env.JAM_ROOM.get(doId)

      return stub.fetch(withJamConnectionContext(request, roomId, 'create'))
    }

    // ── WS: Join room ─────────────────────────────────────────────
    const sigMatch = url.pathname.match(/^\/api\/jam\/rooms\/([^/]+)\/signal$/)
    if (sigMatch) {
      if (request.headers.get('Upgrade') !== 'websocket') {
        return respond({ error: 'WebSocket upgrade required' }, { status: 426 })
      }
      // Folded before anything else looks at it: the id becomes a
      // Durable Object name, so a lowercase code is not a bad code -- it
      // is a DIFFERENT room, and the two devices wait for each other in
      // separate places.
      const roomId = normalizeJamRoomId(sigMatch[1] ?? '')
      if (!isJamRoomId(roomId)) {
        return respond({ error: 'Invalid room id' }, { status: 400 })
      }
      const doId = env.JAM_ROOM.idFromName(roomId)
      const stub = env.JAM_ROOM.get(doId)

      return stub.fetch(withJamConnectionContext(request, roomId, 'join'))
    }

    // ── REST: ICE servers ─────────────────────────────────────────
    // POST on purpose: the Origin gate above covers POST, so first-party-only
    // is already enforced. On top of that, the relay is lent ONLY to a room
    // that actually has a peer in it (the `?room=` id, checked against its
    // Durable Object), and by the desk, which knows how much there is
    // (relay-desk.ts). No/unknown/empty room degrades to STUN rather than
    // erroring, so a direct-only room still works and this endpoint can never
    // stop people jamming.
    if (url.pathname === '/api/jam/ice' && request.method === 'POST') {
      const roomId = normalizeJamRoomId(url.searchParams.get('room') ?? '')
      if (!(await roomHasActivePeers(env, roomId))) {
        return respond({ iceServers: STUN_ONLY, source: 'stun' })
      }
      const home = addressKey(request.headers.get('CF-Connecting-IP'))
      const { success } = await env.JAM_ICE_LIMIT.limit({ key: home })
      const wish = { seconds: TURN_TTL_SECONDS, room: roomId, home }
      const iceServers = success ? await borrowRelay(env, 'jam', wish) : null
      if (iceServers !== null) return respond({ iceServers, source: 'turn' })
      // With the last one the page can tell whoever doesn't get through why.
      const servers = { iceServers: STUN_ONLY, source: 'stun' }
      return respond({ ...servers, isRelayOut: true })
    }

    // ── REST: Create room ─────────────────────────────────────────
    if (url.pathname === '/api/jam/rooms' && request.method === 'POST') {
      const roomId = newRoomId()
      env.JAM_ROOM.idFromName(roomId) // initialize DO
      return respond({ roomId })
    }

    // ── REST: Room info ───────────────────────────────────────────
    const infoMatch = url.pathname.match(/^\/api\/jam\/rooms\/([^/]+)$/)
    if (infoMatch && request.method === 'GET') {
      const roomId = normalizeJamRoomId(infoMatch[1] ?? '')
      if (!isJamRoomId(roomId)) {
        return respond({ error: 'Invalid room id' }, { status: 400 })
      }
      return respond({ roomId, exists: true })
    }

    return respond({ error: 'Not found' }, { status: 404 })
  },
}
