// ============================================================
// Live DB packs Durable Object coordinators — testable async race guards
// ============================================================
//
// Keeps host/phase/gameId re-validation around async pack fetches pure and
// unit-testable in Vitest without Cloudflare Durable Object runtime mocks.

import type { PartyPackDebateItem, PartyPackQuizItem, PublicPartyGamePack, } from '../../../src/lib/party-game-packs'
import type { CustomQuizQuestionInput } from '../games/quiz/quiz-core'
import { livePacksToDebatePool, livePacksToQuizPool, roomNeedsLivePacks, } from './live-packs'
import type { GameRoomState, RoomActor, RoomOutcome } from './room-core'
import { isHost, loadRoomCustomDebateCollection, loadRoomCustomQuizCollection, startRoomGame, } from './room-core'

function isHostActor(room: GameRoomState, actor: RoomActor): boolean {
  return actor.kind === 'tv' || isHost(room, actor.guestId)
}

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
      items.map((q) => args.parseQuizItem(q)),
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

export async function executeStartGame(args: {
  getRoom: () => GameRoomState | null
  actor: RoomActor
  hasApi: boolean
  fetchPacks: () => Promise<PublicPartyGamePack[]>
  getOnline: () => ReadonlySet<string>
  now: () => number
  rng?: () => number
}): Promise<RoomOutcome> {
  const initial = args.getRoom()
  if (initial === null) return { ok: false, error: 'invalid_action' }
  if (!isHostActor(initial, args.actor)) {
    return { ok: false, error: 'not_allowed' }
  }
  if (initial.phase !== 'lobby' && initial.phase !== 'scoreboard') {
    return { ok: false, error: 'invalid_action' }
  }

  const packs =
    args.hasApi && roomNeedsLivePacks(initial) ? await args.fetchPacks() : []

  const latest = args.getRoom()
  if (
    latest === null ||
    (latest.phase !== 'lobby' && latest.phase !== 'scoreboard')
  ) {
    return { ok: false, error: 'invalid_action' }
  }
  if (!isHostActor(latest, args.actor)) {
    return { ok: false, error: 'not_allowed' }
  }

  const liveExtra =
    packs.length > 0 && roomNeedsLivePacks(latest)
      ? {
          quiz: livePacksToQuizPool(packs, latest.contentPack, latest.locale),
          debate: livePacksToDebatePool(
            packs,
            latest.contentPack,
            latest.locale,
          ),
        }
      : undefined
  return startRoomGame(
    latest,
    args.actor,
    args.getOnline(),
    args.rng ?? Math.random,
    args.now(),
    liveExtra,
  )
}
