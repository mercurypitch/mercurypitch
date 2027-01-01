// ============================================================
// Games presence — who still counts while their phone is briefly gone
// ============================================================
//
// A phone that locks its screen or opens a message drops its connection for a
// few seconds. Its owner is still at the party, so a vote or a question waits
// for them, for as long as its own countdown runs. Only a phone gone for longer
// than AWAY_GRACE_MS is taken to have left.

export const AWAY_GRACE_MS = 90_000

export interface PresentPlayer {
  id: string
  /** When this phone was first found gone; null while it is connected. Missing
   * in a room that was stored before anybody noted it. */
  awaySince?: number | null
}

/** Notes who is gone, and since when. True when that changed for anybody. */
export function noteWhoIsAway(
  players: readonly PresentPlayer[],
  onlineIds: ReadonlySet<string>,
  now: number,
): boolean {
  let changed = false
  for (const player of players) {
    const wasAway = typeof player.awaySince === 'number'
    const isAway = !onlineIds.has(player.id)
    if (wasAway === isAway) continue
    player.awaySince = isAway ? now : null
    changed = true
  }
  return changed
}

/** Until when a phone that is gone is waited for. */
export function awayGraceEndsAt(
  player: PresentPlayer,
  now: number,
  graceMs = AWAY_GRACE_MS,
): number {
  return (player.awaySince ?? now) + graceMs
}

/** Everyone who is connected or only just gone, or all of them when that leaves
 * nobody: a round never ends because every screen locked at once. */
export function whoIsHere<P extends PresentPlayer>(
  players: readonly P[],
  onlineIds: ReadonlySet<string>,
  now: number,
  graceMs = AWAY_GRACE_MS,
): P[] {
  const here = players.filter(
    (p) => onlineIds.has(p.id) || now < awayGraceEndsAt(p, now, graceMs),
  )
  return here.length > 0 ? here : [...players]
}
