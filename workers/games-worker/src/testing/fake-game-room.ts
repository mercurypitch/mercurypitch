// ============================================================
// A game room in Node — fake storage and sockets around the real GameRoom
// ============================================================

import { FakeContext, FakeSocket as FakeScreen, installFakeRuntime, } from '../../../party-shared/src/testing/fake-durable'
import type { GamesEnv } from '../env'
import { GameRoom } from '../game-room'
import type { GamesClientMessage, GamesServerMessage, PublicRoomState, } from '../protocol'

export const ROOM_CODE = 'ABCD2345'
export const HOST_TOKEN = 'HOSTTOKENHOSTTOKEN22'
export const TV_TOKEN = 'TVTOKENTVTOKENTVTOK3'

export class FakeSocket extends FakeScreen<GamesServerMessage> {
  /** The last state this screen was sent. */
  state(): PublicRoomState {
    const states = this.got('state')
    const last = states[states.length - 1]
    if (last === undefined) throw new Error('No state sent yet')
    return last.s
  }
}

installFakeRuntime(() => new FakeSocket())

export interface TestGameRoom {
  /** What the storage holds. */
  readonly values: ReadonlyMap<string, unknown>
  say(socket: FakeSocket, message: GamesClientMessage): Promise<void>
  /** A phone that has said hello. The first one in hosts. */
  guest(name: string): Promise<FakeSocket>
  tv(): Promise<FakeSocket>
  /** The screen's connection is gone. */
  leave(socket: FakeSocket): Promise<void>
  /** The room slept or was moved, and starts again from what it had saved. */
  restart(): Promise<void>
  /** From now on the storage refuses every write, or takes them again. */
  refuseWrites(refuses: boolean): void
  /** When the Durable Object alarm is set for, or null. */
  alarm(): number | null
  /** Runs the Durable Object alarm, clearing the stored alarm first as the
   * runtime does. */
  fireAlarm(): Promise<void>
  /** Waits for what the room let run on by itself. */
  settle(): Promise<void>
}

export async function openGameRoom(
  env: Partial<GamesEnv> = {},
  setup: { gameId?: string; locale?: string; contentPack?: string } = {},
): Promise<TestGameRoom> {
  const ctx = new FakeContext<FakeSocket>()
  const start = (): GameRoom =>
    new GameRoom(
      ctx as unknown as DurableObjectState,
      { APP_API: '', GAMES_DEV_FEATURES: '1', ...env } as GamesEnv,
    )
  let room = start()
  await room.fetch(
    new Request('https://games/create', {
      method: 'POST',
      body: JSON.stringify({
        code: ROOM_CODE,
        hostToken: HOST_TOKEN,
        tvToken: TV_TOKEN,
        ...setup,
      }),
    }),
  )
  const say = (
    socket: FakeSocket,
    message: GamesClientMessage,
  ): Promise<void> =>
    room.webSocketMessage(
      socket as unknown as WebSocket,
      JSON.stringify(message),
    )
  const open = (): FakeSocket => {
    const socket = new FakeSocket()
    ctx.acceptWebSocket(socket)
    socket.serializeAttachment({ role: 'pending' })
    return socket
  }
  return {
    values: ctx.values,
    say,
    guest: async (name) => {
      const socket = open()
      const secret = `secret-of-${name}-0123456789`
      await say(socket, { t: 'hello', role: 'guest', secret, name })
      return socket
    },
    tv: async () => {
      const socket = open()
      await say(socket, { t: 'hello', role: 'tv', tvToken: TV_TOKEN })
      return socket
    },
    leave: (socket) =>
      room.webSocketClose(socket as unknown as WebSocket, 1000),
    restart: async () => {
      room = start()
      await ctx.started
    },
    refuseWrites: (refuses) => {
      ctx.refuses = refuses
    },
    alarm: () => ctx.alarm,
    fireAlarm: async () => {
      ctx.alarm = null
      await room.alarm()
    },
    settle: async () => {
      await Promise.all(ctx.running)
    },
  }
}
