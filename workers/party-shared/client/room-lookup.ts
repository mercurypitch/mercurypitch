// ============================================================
// Universal room-code lookup — routes across /party and /games
// ============================================================
//
// Both Karaoke Party (/api/party/<code> -> /P/<code>) and Party Games
// (/api/games/<code> -> /G/<code>) share the same origin and 8-char room code
// alphabet. Checks the current worker first, then falls back to the other so
// typing any TV code on either join screen lands in the right room.

export type RoomKind = 'party' | 'games'

export type RoomJoinResult =
  | { readonly kind: 'found'; readonly room: RoomKind; readonly url: string }
  | { readonly kind: 'missing' }
  | { readonly kind: 'offline' }

function apiUrl(kind: RoomKind, code: string): string {
  return kind === 'party' ? `/api/party/${code}` : `/api/games/${code}`
}

function joinUrl(kind: RoomKind, code: string): string {
  return kind === 'party' ? `/P/${code}` : `/G/${code}`
}

/** Verifies the JSON payload really confirms `code`, guarding against an HTML
 * 200 fallback from a single-page app route on a single-worker dev server. */
function checkRoom(
  kind: RoomKind,
  code: string,
  fetcher: typeof fetch,
): Promise<'found' | 'missing' | 'offline'> {
  return fetcher(apiUrl(kind, code))
    .then((res) => {
      if (!res.ok) return 'missing' as const
      return res
        .json()
        .then((body: unknown) => {
          const valid =
            body !== null &&
            typeof body === 'object' &&
            (body as { code?: unknown }).code === code
          return valid ? ('found' as const) : ('missing' as const)
        })
        .catch(() => 'missing' as const)
    })
    .catch(() => 'offline' as const)
}

/** Looks up `code` on `primary`, falling back to the sibling worker if absent. */
export function resolveRoomJoin(
  code: string,
  primary: RoomKind,
  fetcher: typeof fetch = fetch,
): Promise<RoomJoinResult> {
  const secondary: RoomKind = primary === 'party' ? 'games' : 'party'
  return checkRoom(primary, code, fetcher).then((first) => {
    if (first === 'found')
      return { kind: 'found', room: primary, url: joinUrl(primary, code) }
    if (first === 'offline') return { kind: 'offline' }
    return checkRoom(secondary, code, fetcher).then((second) => {
      if (second === 'found')
        return { kind: 'found', room: secondary, url: joinUrl(secondary, code) }
      return { kind: 'missing' }
    })
  })
}
