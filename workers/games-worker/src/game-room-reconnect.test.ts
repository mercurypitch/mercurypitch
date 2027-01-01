// ============================================================
// GameRoom reconnect tests — phones that drop and come back mid-round
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FakeContext, FakeSocket, installFakeRuntime, } from '../../party-shared/src/testing/fake-durable'
import type { GamesEnv } from './env'
import { GameRoom } from './game-room'
import type { GamesClientMessage, GamesServerMessage, PublicRoomState, } from './protocol'
import type { GameRoomState } from './room-core'

const TV_TOKEN = 'TVTOKENTVTOKENTVTOK3'
const VOTE_MS = 22_000

type Socket = FakeSocket<GamesServerMessage>
const newSocket = (): Socket => new FakeSocket<GamesServerMessage>()
installFakeRuntime(newSocket)

function lastState(socket: Socket): PublicRoomState {
  const states = socket.got('state')
  const last = states[states.length - 1]
  if (last === undefined) throw new Error('No state sent yet')
  return last.s
}

let ctx: FakeContext<Socket>
let room: GameRoom
let tv: Socket

const say = (socket: Socket, message: GamesClientMessage): Promise<void> =>
  room.webSocketMessage(socket as unknown as WebSocket, JSON.stringify(message))

function connect(): Socket {
  const socket = newSocket()
  ctx.acceptWebSocket(socket)
  socket.serializeAttachment({ role: 'pending' })
  return socket
}

/** A phone opens the page, or finds its way back to it. */
async function phone(name: string, page = `page-of-${name}`): Promise<Socket> {
  const socket = connect()
  const secret = `secret-of-${name}-0123456789`
  await say(socket, { t: 'hello', role: 'guest', secret, name, page })
  return socket
}

/** The runtime notices that a connection is gone. */
async function hangUp(socket: Socket): Promise<void> {
  socket.isDead = false
  socket.closed = 1006
  await room.webSocketClose(socket as unknown as WebSocket, 1006)
}

const saved = (): GameRoomState => ctx.values.get('game_room') as GameRoomState
const seenByTv = (name: string) =>
  lastState(tv).players.find((p) => p.name === name)!

/** A debate up to its first vote. Returns who isn't on stage. */
async function openVote(names: string[]): Promise<string[]> {
  await say(tv, { t: 'startGame' })
  for (const kind of [
    'start_round',
    'skip_prep',
    'finish_turn',
    'finish_turn',
  ] as const) {
    await say(tv, { t: 'debate', action: { kind } })
  }
  const { sideA, sideB, phase } = lastState(tv).debate!
  if (phase !== 'voting') throw new Error(`in ${phase}`)
  const onStage = [sideA.guestId, sideB.guestId]
  return names.filter((name) => onStage.indexOf(seenByTv(name).id) === -1)
}

beforeEach(async () => {
  vi.useFakeTimers({ now: 1_800_000_000_000 })
  ctx = new FakeContext<Socket>()
  room = new GameRoom(ctx as unknown as DurableObjectState, {} as GamesEnv)
  await room.fetch(
    new Request('https://games/create', {
      method: 'POST',
      body: JSON.stringify({
        code: 'ABCD2345',
        hostToken: 'HOSTTOKENHOSTTOKEN22',
        tvToken: TV_TOKEN,
        gameId: 'debate',
      }),
    }),
  )
  tv = connect()
  await say(tv, { t: 'hello', role: 'tv', tvToken: TV_TOKEN, ready: true })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('a phone that drops during a vote', () => {
  const NAMES = ['Ana', 'Borna', 'Cora', 'Dino']
  let phones: Record<string, Socket>
  let away: string
  let other: string

  beforeEach(async () => {
    phones = {}
    for (const name of NAMES) phones[name] = await phone(name)
    const audience = await openVote(NAMES)
    away = audience[0]!
    other = audience[1]!
  })

  it('is sent the open vote as soon as it is back, and its vote ends it', async () => {
    await hangUp(phones[away]!)
    expect(seenByTv(away).online).toBe(false)
    await say(phones[other]!, {
      t: 'debate',
      action: { kind: 'vote', side: 'a' },
    })
    expect(lastState(tv).debate).toMatchObject({
      phase: 'voting',
      voteCount: 1,
      eligibleVoterCount: 2,
    })

    await vi.advanceTimersByTimeAsync(6_000)
    const returned = await phone(away)
    expect(returned.sent.map((message) => message.t)).toEqual([
      'welcome',
      'state',
    ])
    expect(lastState(returned)).toMatchObject({
      phase: 'playing',
      debate: { phase: 'voting', myVote: null, myDebater: null },
    })

    await say(returned, { t: 'debate', action: { kind: 'vote', side: 'b' } })
    expect(returned.got('error')).toEqual([])
    expect(lastState(tv).debate).toMatchObject({
      phase: 'round_result',
      votesA: 1,
      votesB: 1,
    })
  })

  it('never takes the countdown’s alarm with it', async () => {
    const endsAt = lastState(tv).debate!.phaseEndsAt
    expect(endsAt).toBe(Date.now() + VOTE_MS)
    await vi.advanceTimersByTimeAsync(3_000)
    await hangUp(phones[away]!)
    expect(ctx.alarm).toBe(endsAt)
    await phone(away)
    expect(ctx.alarm).toBe(endsAt)

    vi.setSystemTime(endsAt!)
    await room.alarm()
    expect(lastState(tv).debate!.phase).toBe('round_result')
  })

  it('is remembered as gone when the room is put to sleep, and nobody is told since when', async () => {
    const leftAt = Date.now()
    await hangUp(phones[away]!)
    const player = () => saved().players.find((p) => p.name === away)!
    expect(player().awaySince).toBe(leftAt)
    await phone(away)
    expect(player().awaySince).toBeNull()
    expect(JSON.stringify(tv.sent)).not.toContain('awaySince')
  })
})

describe('a phone that drops between two rounds', () => {
  const TO_THE_END = [
    'start_round',
    'skip_prep',
    'finish_turn',
    'finish_turn',
    'close_vote',
    'next_step',
  ] as const
  const awaySince = (name: string) =>
    saved().players.find((p) => p.name === name)!.awaySince

  it('is noted in the lobby and on the scoreboard too', async () => {
    const ana = await phone('Ana')
    await hangUp(ana)
    expect(awaySince('Ana')).toBe(Date.now())

    const back = await phone('Ana')
    await phone('Borna')
    await say(tv, {
      t: 'configDebate',
      patch: { matchesCount: 1, roundsPerMatch: 1 },
    })
    await say(tv, { t: 'startGame' })
    for (let n = 0; n < 9 && lastState(tv).phase === 'playing'; n += 1) {
      for (const kind of TO_THE_END)
        await say(tv, { t: 'debate', action: { kind } })
    }
    expect(lastState(tv).phase).toBe('scoreboard')
    await vi.advanceTimersByTimeAsync(1_000)
    await hangUp(back)
    expect(awaySince('Ana')).toBe(Date.now())
  })

  it('doesn’t keep a room open that everybody has left', async () => {
    const ana = await phone('Ana')
    const closesAt = ctx.alarm
    await vi.advanceTimersByTimeAsync(60_000)
    await hangUp(ana)
    expect(ctx.alarm).toBe(closesAt)
  })
})

describe('the connections a phone leaves behind', () => {
  it('take no place from anybody once the room has closed them', async () => {
    const join = (): Promise<Response> =>
      room.fetch(
        new Request('https://games/ws', { headers: { Upgrade: 'websocket' } }),
      )
    for (let n = 0; n < 80; n += 1) {
      const dead = connect()
      dead.isDead = true
      if (n < 79) dead.close(4409)
    }
    // A Response with status 101 exists in the Workers runtime alone.
    await expect(join()).rejects.toThrow(RangeError)
    for (let n = 0; n < 80; n += 1) connect()
    expect((await join()).status).toBe(429)
  })

  it('count for nobody once the same page is back', async () => {
    const dead = await phone('Ana')
    dead.isDead = true
    const returned = await phone('Ana')
    expect(dead.closed).toBe(4409)
    expect(returned.closed).toBeNull()
    expect(seenByTv('Ana').online).toBe(true)

    // Gone for good now, whatever the runtime still lists.
    await hangUp(returned)
    expect(seenByTv('Ana').online).toBe(false)
  })

  it('leave another tab of the same phone alone', async () => {
    const tab = await phone('Ana', 'first-tab')
    await phone('Ana', 'second-tab')
    expect(tab.closed).toBeNull()
    expect(lastState(tab).players).toHaveLength(1)
  })

  it('leave a page alone that doesn’t say which one it is', async () => {
    const old = await phone('Ana', '')
    await phone('Ana', '')
    expect(old.closed).toBeNull()
  })
})
