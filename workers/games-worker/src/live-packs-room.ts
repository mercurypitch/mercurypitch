// ============================================================
// Live DB packs Durable Object coordinators — testable async race guards
// ============================================================
//
// Keeps host/phase/gameId re-validation around async pack fetches pure and
// unit-testable in Vitest without Cloudflare Durable Object runtime mocks.

import type { PartyPackDebateItem, PartyPackQuizItem, PublicPartyGamePack, } from '../../../src/lib/party-game-packs'
import type { CustomQuizQuestionInput } from '../games/quiz/quiz-core'
import { livePacksToDebatePool, livePacksToQuizPool, roomNeedsLivePacks, roomOfficialPackIds, } from './live-packs'
import type { GamesErrorCode } from './protocol'
import type { GameRoomState, LiveRoomPackExtra, RoomActor, RoomOutcome, } from './room-core'
import { isHost, loadRoomCustomDebateCollection, loadRoomCustomQuizCollection, startRoomGame, } from './room-core'

function isHostActor(room: GameRoomState, actor: RoomActor): boolean {
  return actor.kind === 'tv' || isHost(room, actor.guestId)
}

/** Copies one pack into the own-items slot, for phones with an older page open. */
export async function executeLoadOfficialPack(args: {
  getRoom: () => GameRoomState | null
  actor: RoomActor
  packId: string
  customOnly: boolean
  hasApi: boolean
  fetchPacks: (forceRefresh: boolean) => Promise<PublicPartyGamePack[]>
  parseQuizItem: (raw: PartyPackQuizItem) => CustomQuizQuestionInput
}): Promise<RoomOutcome> {
  const initial = args.getRoom()
  if (initial === null) return { ok: false, error: 'invalid_action' }
  if (!isHostActor(initial, args.actor)) {
    return { ok: false, error: 'not_allowed' }
  }
  if (initial.phase !== 'lobby') return { ok: false, error: 'invalid_action' }
  if (args.packId === '') return { ok: false, error: 'bad_message' }

  const targetGameId = initial.gameId
  let packs = await args.fetchPacks(false)
  let found = packs.find(
    (p) => p.id === args.packId && p.gameId === targetGameId,
  )
  if (found === undefined && args.hasApi) {
    packs = await args.fetchPacks(true)
    found = packs.find((p) => p.id === args.packId && p.gameId === targetGameId)
  }

  const latest = args.getRoom()
  if (latest === null || latest.phase !== 'lobby') {
    return { ok: false, error: 'invalid_action' }
  }
  if (!isHostActor(latest, args.actor)) {
    return { ok: false, error: 'not_allowed' }
  }
  if (latest.gameId !== targetGameId || found === undefined) {
    return { ok: false, error: 'invalid_action' }
  }

  const officialRef = { id: found.id, slug: found.slug }
  if (latest.gameId === 'quiz') {
    const items = found.items as PartyPackQuizItem[]
    return loadRoomCustomQuizCollection(
      latest,
      args.actor,
      found.title,
      items.map((q) => ({ ...args.parseQuizItem(q), id: q.id })),
      args.customOnly,
      officialRef,
    )
  }
  const items = found.items as PartyPackDebateItem[]
  return loadRoomCustomDebateCollection(
    latest,
    args.actor,
    found.title,
    items.map((d) => ({
      id: d.id,
      statement: d.statement,
      stanceA: d.stanceA,
      stanceB: d.stanceB,
      hintsA: d.hintsA,
      hintsB: d.hintsB,
    })),
    args.customOnly,
    officialRef,
  )
}

type ReadPacks = (forceRefresh: boolean) => Promise<PublicPartyGamePack[]>

/**
 * Reads the published packs a game may need. A pack published moments ago can be
 * missing from this isolate's cache, so an unknown id is looked up once more past
 * it. Returns null when packs the host picked can't be read; the default mix
 * (`packIds` null) starts without them instead.
 */
async function readPacksFor(
  packIds: readonly string[] | null,
  fetchPacks: ReadPacks,
): Promise<PublicPartyGamePack[] | null> {
  const cached = await fetchPacks(false).catch(() => null)
  if (packIds === null) return cached ?? []
  const hasEveryPack =
    cached !== null &&
    packIds.every((id) => cached.some((pack) => pack.id === id))
  return hasEveryPack ? cached : fetchPacks(true).catch(() => null)
}

function livePoolsFor(
  room: GameRoomState,
  packs: readonly PublicPartyGamePack[],
  rng: () => number,
): LiveRoomPackExtra | undefined {
  if (packs.length === 0 || !roomNeedsLivePacks(room)) return undefined
  const options = {
    packIds: roomOfficialPackIds(room),
    rng,
    seenIds:
      room.gameId === 'quiz'
        ? room.seenQuizQuestionIds
        : room.seenDebatePromptIds,
  }
  return room.gameId === 'quiz'
    ? {
        quiz: livePacksToQuizPool(
          packs,
          room.contentPack,
          room.locale,
          options,
        ),
      }
    : {
        debate: livePacksToDebatePool(
          packs,
          room.contentPack,
          room.locale,
          options,
        ),
      }
}

function startBlockedBy(
  room: GameRoomState | null,
  actor: RoomActor,
): GamesErrorCode | null {
  if (room === null) return 'invalid_action'
  if (!isHostActor(room, actor)) return 'not_allowed'
  return room.phase === 'lobby' || room.phase === 'scoreboard'
    ? null
    : 'invalid_action'
}

export async function executeStartGame(args: {
  getRoom: () => GameRoomState | null
  actor: RoomActor
  hasApi: boolean
  /** Rejects when the packs can't be read. */
  fetchPacks: ReadPacks
  getOnline: () => ReadonlySet<string>
  now: () => number
  rng?: () => number
}): Promise<RoomOutcome> {
  const initial = args.getRoom()
  const blocked = startBlockedBy(initial, args.actor)
  if (initial === null || blocked !== null) {
    return { ok: false, error: blocked ?? 'invalid_action' }
  }
  const packs =
    args.hasApi && roomNeedsLivePacks(initial)
      ? await readPacksFor(roomOfficialPackIds(initial), args.fetchPacks)
      : []

  // The room may have changed while the packs were on their way.
  const latest = args.getRoom()
  const blockedNow = startBlockedBy(latest, args.actor)
  if (latest === null || blockedNow !== null) {
    return { ok: false, error: blockedNow ?? 'invalid_action' }
  }
  if (packs === null) return { ok: false, error: 'packs_unavailable' }
  const rng = args.rng ?? Math.random
  return startRoomGame(
    latest,
    args.actor,
    args.getOnline(),
    rng,
    args.now(),
    livePoolsFor(latest, packs, rng),
  )
}
