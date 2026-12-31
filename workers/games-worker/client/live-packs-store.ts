// ============================================================
// Published official packs list — shared by the phone picker and the TV lobby
// ============================================================
//
// Holds what GET /api/games/live-packs returns: titles and item counts, never the
// questions. A failed refresh keeps the packs that are already known.

import type { PublicPartyGamePackSummary } from '../../../src/lib/party-game-packs'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from '../src/i18n'

const FRESH_MS = 60_000
const RETRY_MS = 15_000

let packs: PublicPartyGamePackSummary[] | null = null
let isLoading = false
let hasFailed = false
let triedAt = 0
let forceAfterLoad = false
let askedForIds: string[] = []
let onUpdate: () => void = () => undefined

export function setLivePacksUpdateHandler(fn: () => void): void {
  onUpdate = fn
}

export function livePacksStatus(): { isLoading: boolean; hasFailed: boolean } {
  return { isLoading, hasFailed }
}

/** Published packs of one game in the room's question language, or null before they load. */
export function livePacksFor(
  gameId: PlayableGameId,
  contentPack: GamesLocale,
): PublicPartyGamePackSummary[] | null {
  if (packs === null) return null
  return packs
    .filter((p) => p.gameId === gameId && p.locale === contentPack)
    .sort((a, b) => a.title.localeCompare(b.title))
}

function finishLoad(loaded: PublicPartyGamePackSummary[] | null): void {
  isLoading = false
  hasFailed = loaded === null
  triedAt = Date.now()
  if (loaded !== null) packs = loaded
  if (forceAfterLoad) {
    forceAfterLoad = false
    refreshLivePacks(true)
  }
  onUpdate()
}

/** Loads the list, unless the last try is recent and `force` is off. */
export function refreshLivePacks(force = false): void {
  if (isLoading) {
    forceAfterLoad = forceAfterLoad || force
    return
  }
  const waitMs = hasFailed ? RETRY_MS : FRESH_MS
  if (!force && triedAt !== 0 && Date.now() - triedAt < waitMs) return
  isLoading = true
  void fetch(
    force ? '/api/games/live-packs?refresh=1' : '/api/games/live-packs',
  )
    .then((res) => (res.ok ? res.json() : null))
    .then((body: { packs?: PublicPartyGamePackSummary[] } | null) => {
      finishLoad(body !== null && Array.isArray(body.packs) ? body.packs : null)
    })
    .catch(() => finishLoad(null))
}

/** Reloads once when the room plays a pack that was published after the last load. */
export function lookUpLivePacks(ids: readonly string[]): void {
  if (packs === null) return
  const known = packs.map((p) => p.id)
  const missing = ids.filter(
    (id) => known.indexOf(id) === -1 && askedForIds.indexOf(id) === -1,
  )
  if (missing.length === 0) return
  askedForIds = [...askedForIds, ...missing]
  refreshLivePacks(true)
}
