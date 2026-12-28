// ============================================================
// Games worker — routes for /games hub, TV stage, QR phone join, and room API
// ============================================================
//
// Serves the Game Selector (/games), TV stage (/games/tv), phone controller
// (/games/join, /G/<code>, /GH/<code>/<token>), and /api/games*. Start locally
// on your home LAN with `pnpm dev:games` and open http://<LAN-IP>:8792/games.

import { addressKey } from '../../party-shared/src/limits'
import { CODE_LENGTH, normalizeCode, originMismatch, randomCode, TOKEN_LENGTH, } from '../../party-shared/src/room-codes'
import { DEFAULT_PARTY_THEME, isPartyThemeId, type PartyThemeId, } from '../../party-shared/src/themes'
import type { PlayableGameId } from '../games/registry'
import type { GamesEnv } from './env'
import { GameRoom } from './game-room'
import { isPlayableGame } from './room-core'

export { GameRoom }

const ROOM_PATH = /^\/api\/games\/([A-Za-z0-9-]{8,12})(\/ws)?$/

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

async function createRoom(request: Request, env: GamesEnv): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method' }, 405)
  if (originMismatch(request)) return json({ error: 'origin' }, 403)
  if (await overLimit(request, env.GAMES_CREATE_LIMIT)) {
    return json({ error: 'rate_limited' }, 429)
  }
  let gameId: PlayableGameId = 'debate'
  let theme: PartyThemeId = DEFAULT_PARTY_THEME
  try {
    const parsed = (await request.json()) as {
      gameId?: unknown
      theme?: unknown
    }
    if (isPlayableGame(parsed?.gameId)) gameId = parsed.gameId
    if (isPartyThemeId(parsed?.theme)) theme = parsed.theme
  } catch {
    // Empty body defaults to debate + obsidian.
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const code = randomCode(CODE_LENGTH)
    const hostToken = randomCode(TOKEN_LENGTH)
    const tvToken = randomCode(TOKEN_LENGTH)
    const room = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(code))
    const created = await room.fetch('https://games/create', {
      method: 'POST',
      body: JSON.stringify({ code, hostToken, tvToken, gameId, theme }),
    })
    if (created.status === 201) {
      return json({ code, hostToken, tvToken, gameId }, 201)
    }
  }
  return json({ error: 'busy' }, 503)
}

async function toRoom(
  request: Request,
  env: GamesEnv,
  rawCode: string,
  rest: string | undefined,
): Promise<Response> {
  const code = normalizeCode(rawCode)
  if (code === null) return json({ error: 'no_room' }, 404)
  if (
    rest === '/ws' &&
    (request.headers.get('Origin') === null || originMismatch(request))
  ) {
    return new Response('Origin not allowed', { status: 403 })
  }
  if (await overLimit(request, env.GAMES_JOIN_LIMIT)) {
    return json({ error: 'rate_limited' }, 429)
  }
  const room = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(code))
  if (rest === '/ws') {
    return room.fetch(new Request('https://games/ws', request))
  }
  return room.fetch('https://games/info')
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url)
    const path = url.pathname
    if (path === '/api/games') return createRoom(request, env)
    const match = ROOM_PATH.exec(path)
    if (match !== null) return toRoom(request, env, match[1] ?? '', match[2])

    const page = (at: string): Promise<Response> =>
      env.ASSETS.fetch(new Request(new URL(at, url), request))

    if (path === '/' || path === '/games' || path === '/games/') {
      return page('/games/')
    }
    if (path === '/games/tv') return page('/games/tv')
    if (
      path === '/games/join' ||
      path.startsWith('/G/') ||
      path.startsWith('/GH/')
    ) {
      return page('/games/join')
    }
    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<GamesEnv>
