// ============================================================
// Games worker — routes for /games hub, TV stage, QR phone join, and room API
// ============================================================
//
// Serves the Game Selector (/games), TV stage (/games/tv), phone controller
// (/games/join, /G/<code>, /GH/<code>/<token>), and /api/games*. Start locally
// on your home LAN with `pnpm dev:games` and open http://<LAN-IP>:8792/games.

import { isPartyPackGameId, isPartyPackLocale, PARTY_GAME_PACKS_SCHEMA_VERSION, } from '../../../src/lib/party-game-packs'
import { addressKey } from '../../party-shared/src/limits'
import { CODE_LENGTH, normalizeCode, originMismatch, randomCode, TOKEN_LENGTH, } from '../../party-shared/src/room-codes'
import { DEFAULT_PARTY_THEME, isPartyThemeId, type PartyThemeId, } from '../../party-shared/src/themes'
import type { PlayableGameId } from '../games/registry'
import type { GamesEnv } from './env'
import { GameRoom } from './game-room'
import { fetchLiveGamePacksResult, filterLivePacks, summarizeLivePacks, } from './live-packs'
import type { GamesLocale } from './i18n'
import { DEFAULT_GAMES_LOCALE, isGamesLocale } from './i18n'
import { isPlayableGame } from './room-core'

export { GameRoom }

const ROOM_PATH = /^\/api\/games\/([A-Za-z0-9-]{8,12})(\/ws)?$/

function devEnabled(env: GamesEnv): boolean {
  return env.GAMES_DEV_FEATURES === '1'
}

function escapeAttr(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

async function serveHtmlPage(
  request: Request,
  env: GamesEnv,
  url: URL,
  at: string,
): Promise<Response> {
  const res = await env.ASSETS.fetch(new Request(new URL(at, url), request))
  const ctype = res.headers.get('Content-Type') ?? ''
  if (!res.ok || !ctype.includes('text/html')) return res
  const html = await res.text()
  const meta =
    `<meta name="mp-games-api" content="${escapeAttr(env.APP_API ?? '')}" />` +
    `<meta name="mp-games-dev" content="${devEnabled(env) ? '1' : '0'}" />`
  const injected = html.includes('</head>')
    ? html.replace('</head>', `    ${meta}\n  </head>`)
    : `${meta}${html}`
  const headers = new Headers(res.headers)
  headers.delete('Content-Length')
  return new Response(injected, { status: res.status, headers })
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

async function createRoom(request: Request, env: GamesEnv): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method' }, 405)
  if (originMismatch(request)) return json({ error: 'origin' }, 403)
  if (await overLimit(request, env.GAMES_CREATE_LIMIT)) {
    return json({ error: 'rate_limited' }, 429)
  }
  let gameId: PlayableGameId = 'debate'
  let theme: PartyThemeId = DEFAULT_PARTY_THEME
  let locale: GamesLocale = DEFAULT_GAMES_LOCALE
  let contentPack: GamesLocale = DEFAULT_GAMES_LOCALE
  const allowDev = devEnabled(env)
  try {
    const parsed = (await request.json()) as {
      gameId?: unknown
      theme?: unknown
      locale?: unknown
      contentPack?: unknown
    }
    if (isPlayableGame(parsed?.gameId)) gameId = parsed.gameId
    if (isPartyThemeId(parsed?.theme)) theme = parsed.theme
    if (allowDev && isGamesLocale(parsed?.locale)) locale = parsed.locale
    if (allowDev && isGamesLocale(parsed?.contentPack)) {
      contentPack = parsed.contentPack
    } else {
      contentPack = locale
    }
  } catch {
    // Empty body defaults to debate + obsidian + hr.
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const code = randomCode(CODE_LENGTH)
    const hostToken = randomCode(TOKEN_LENGTH)
    const tvToken = randomCode(TOKEN_LENGTH)
    const room = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(code))
    const created = await room.fetch('https://games/create', {
      method: 'POST',
      body: JSON.stringify({
        code,
        hostToken,
        tvToken,
        gameId,
        theme,
        locale,
        contentPack,
      }),
    })
    if (created.status === 201) {
      return json(
        { code, hostToken, tvToken, gameId, locale, contentPack },
        201,
      )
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
    if (path === '/api/games/config') {
      return json({
        api: env.APP_API ?? '',
        devFeatures: devEnabled(env),
      })
    }
    if (path === '/api/games/live-packs') {
      if (request.method !== 'GET') return json({ error: 'method' }, 405)
      const refresh = url.searchParams.get('refresh') === '1'
      const rawGame = url.searchParams.get('gameId')
      const rawLocale = url.searchParams.get('locale')
      const result = await fetchLiveGamePacksResult(env.APP_API ?? '', {
        forceRefresh: refresh,
      })
      if (!result.ok && result.packs.length === 0) {
        return json(
          {
            error: 'upstream_unavailable',
            schemaVersion: PARTY_GAME_PACKS_SCHEMA_VERSION,
            packs: [],
          },
          503,
        )
      }
      const packs = summarizeLivePacks(
        filterLivePacks(result.packs, {
          gameId: isPartyPackGameId(rawGame) ? rawGame : undefined,
          locale: isPartyPackLocale(rawLocale) ? rawLocale : undefined,
        }),
      )
      return Response.json(
        { schemaVersion: PARTY_GAME_PACKS_SCHEMA_VERSION, packs },
        {
          headers: {
            'Cache-Control': refresh
              ? 'no-store'
              : 'public, max-age=30, stale-while-revalidate=120',
          },
        },
      )
    }
    if (path === '/api/games') return createRoom(request, env)
    const match = ROOM_PATH.exec(path)
    if (match !== null) return toRoom(request, env, match[1] ?? '', match[2])

    const page = (at: string): Promise<Response> =>
      serveHtmlPage(request, env, url, at)

    if (
      path === '/' ||
      path === '/games' ||
      path === '/games/' ||
      path === '/games/index.html'
    ) {
      return page('/games/')
    }
    if (path === '/games/tv' || path === '/games/tv.html') {
      return page('/games/tv')
    }
    if (
      path === '/games/collections' ||
      path === '/games/collections/' ||
      path === '/games/collections.html'
    ) {
      if (!devEnabled(env)) return new Response('Not found', { status: 404 })
      return page('/games/collections')
    }
    if (
      path === '/games/join' ||
      path === '/games/join.html' ||
      path.startsWith('/G/') ||
      path.startsWith('/GH/')
    ) {
      return page('/games/join')
    }
    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<GamesEnv>
