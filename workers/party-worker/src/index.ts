// ============================================================
// Party worker — routes for the karaoke party
// ============================================================
//
// Serves the TV page (/tv), the phone page (/P/<code>, and /H/<code>/<token>
// for the TV's host code) and the party API (/api/party). Everything else it
// has is under /party/, so it can share an address with the app. Start it with
// `pnpm dev:party` and open http://<this PC's LAN address>:8791/tv on the TV.

import type { PartyThemeId } from '../../party-shared/src/themes'
import { DEFAULT_PARTY_THEME, isPartyThemeId, } from '../../party-shared/src/themes'
import type { PartyEnv } from './env'
import { addressKey } from './limits'
import { PartyRoom } from './party-room'

export { PartyRoom }

// The Jam room-id alphabet (workers/jam-worker/src/index.ts): no 0/O/1/I,
// so a code read off a TV across the room survives being typed.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 8
const TOKEN_LENGTH = 20
const PARTY_PATH = /^\/api\/party\/([A-Za-z0-9-]{8,12})(\/ws)?$/

function randomCode(length: number): string {
  const bytes = new Uint8Array(length)
  // eslint-disable-next-line no-restricted-globals -- the Workers runtime's Web Crypto global
  crypto.getRandomValues(bytes)
  let out = ''
  // 256 is a multiple of 32, so the modulo has no bias.
  for (const byte of bytes) out += CODE_ALPHABET[byte % CODE_ALPHABET.length]
  return out
}

function normalizeCode(raw: string): string | null {
  const code = raw.toUpperCase().replace(/-/g, '')
  if (code.length !== CODE_LENGTH) return null
  for (const ch of code) if (!CODE_ALPHABET.includes(ch)) return null
  return code
}

/**
 * Jam's origin rule: a browser call must come from this worker's own
 * origin. A missing Origin passes for party creation only, which is
 * harmless and which some TV browsers may send without the header.
 */
function originMismatch(request: Request): boolean {
  const origin = request.headers.get('Origin')
  if (origin === null) return false
  try {
    return new URL(origin).host !== new URL(request.url).host
  } catch {
    return true
  }
}

/**
 * The phone app's origin, where this site lets the app in (`APP_ORIGINS`), or
 * null. The app's page is on the phone itself, so its origin is never ours. It
 * joins a party by its code, past `originMismatch`. It can't start one: a TV
 * does that, so `createPartyRoom` asks that rule alone.
 */
function appOrigin(request: Request, env: PartyEnv): string | null {
  const origin = request.headers.get('Origin')
  return origin !== null && env.APP_ORIGINS.includes(origin) ? origin : null
}

/** An answer the app may read, where the app asked. */
function readableBy(app: string | null, response: Response): Response {
  if (app === null) return response
  const readable = new Response(response.body, response)
  readable.headers.set('Access-Control-Allow-Origin', app)
  readable.headers.append('Vary', 'Origin')
  return readable
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

async function overLimit(request: Request, limit: RateLimit): Promise<boolean> {
  const key = addressKey(request.headers.get('CF-Connecting-IP'))
  return !(await limit.limit({ key })).success
}

/** A TV asks for a new party: a fresh code and the two tokens. */
async function createPartyRoom(
  request: Request,
  env: PartyEnv,
): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method' }, 405)
  if (originMismatch(request)) return json({ error: 'origin' }, 403)
  if (await overLimit(request, env.PARTY_CREATE_LIMIT)) {
    return json({ error: 'rate_limited' }, 429)
  }
  let theme: PartyThemeId = DEFAULT_PARTY_THEME
  try {
    const parsed = (await request.json()) as { theme?: unknown }
    if (isPartyThemeId(parsed?.theme)) theme = parsed.theme
  } catch {
    // Empty or non-JSON body defaults to Obsidian.
  }
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const code = randomCode(CODE_LENGTH)
    const hostToken = randomCode(TOKEN_LENGTH)
    const tvToken = randomCode(TOKEN_LENGTH)
    const room = env.PARTY_ROOM.get(env.PARTY_ROOM.idFromName(code))
    const created = await room.fetch('https://party/create', {
      method: 'POST',
      body: JSON.stringify({ code, hostToken, tvToken, theme }),
    })
    if (created.status === 201) return json({ code, hostToken, tvToken }, 201)
  }
  return json({ error: 'busy' }, 503)
}

/** A party's socket or its public summary, from its own room. */
async function toPartyRoom(
  request: Request,
  env: PartyEnv,
  rawCode: string,
  rest: string | undefined,
): Promise<Response> {
  const app = appOrigin(request, env)
  const code = normalizeCode(rawCode)
  if (code === null) return readableBy(app, json({ error: 'no_party' }, 404))
  // Browsers always send Origin on a WebSocket upgrade.
  if (
    rest === '/ws' &&
    app === null &&
    (request.headers.get('Origin') === null || originMismatch(request))
  ) {
    return new Response('Origin not allowed', { status: 403 })
  }
  if (await overLimit(request, env.PARTY_JOIN_LIMIT)) {
    return readableBy(app, json({ error: 'rate_limited' }, 429))
  }
  const room = env.PARTY_ROOM.get(env.PARTY_ROOM.idFromName(code))
  if (rest === '/ws') {
    return room.fetch(new Request('https://party/ws', request))
  }
  return readableBy(app, await room.fetch('https://party/info'))
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url)
    const path = url.pathname
    if (path === '/api/party') return createPartyRoom(request, env)
    const page = (at: string): Promise<Response> =>
      env.ASSETS.fetch(new Request(new URL(at, url), request))
    const match = PARTY_PATH.exec(path)
    if (match !== null)
      return toPartyRoom(request, env, match[1] ?? '', match[2])
    if (path === '/tv') return page('/party/tv')
    // One phone page; it reads the code (and a host token) from its path. On
    // an address of the party's own, / asks for the code.
    if (path === '/' || path.startsWith('/P/') || path.startsWith('/H/'))
      return page('/party/')
    // The page that tries out a TV: a tool, not for guests.
    if (
      path.startsWith('/party/check') &&
      url.searchParams.get('debug') !== '1'
    ) {
      return new Response('Not found', { status: 404 })
    }
    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<PartyEnv>
