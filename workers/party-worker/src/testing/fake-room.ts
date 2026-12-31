// ============================================================
// A party room in Node — fake storage and sockets around the real PartyRoom
// ============================================================

import { FakeContext, FakeSocket as RoomSocket, installFakeRuntime, } from '../../../party-shared/src/testing/fake-durable'
import type { PartyEnv } from '../env'
import { PartyRoom } from '../party-room'
import type { ClientMessage, PublicState, ServerMessage } from '../protocol'

export const HOST_TOKEN = 'HOSTTOKENHOSTTOKEN22'
export const TV_TOKEN = 'TVTOKENTVTOKENTVTOK3'

export class FakeSocket extends RoomSocket<ServerMessage> {
  /** The last state this screen was sent. */
  state(): PublicState {
    const states = this.got('state')
    const last = states[states.length - 1]
    if (last === undefined) throw new Error('No state sent yet')
    return last.s
  }
}

installFakeRuntime(() => new FakeSocket())

export interface TestRoom {
  readonly room: PartyRoom
  /** Opens a socket, as a browser does before it says hello. */
  open(): FakeSocket
  say(socket: FakeSocket, message: ClientMessage): Promise<void>
  /** A phone that has said hello. The first one in hosts. */
  guest(name: string): Promise<FakeSocket>
  tv(): Promise<FakeSocket>
  /** The screen's connection is gone. */
  leave(socket: FakeSocket): Promise<void>
  /** The room slept or was moved, and starts again from what it had saved. */
  restart(): Promise<void>
  /** From now on the storage refuses every write, or takes them again. */
  refuseWrites(refuses: boolean): void
  /** What the storage holds of the party. */
  saved(): { queue: unknown[] }
  /** When the Durable Object alarm is set for, or null. */
  alarm(): number | null
  /** Runs the Durable Object alarm, clearing the stored alarm first as the runtime does. */
  fireAlarm(): Promise<void>
}

export async function openRoom(env: Partial<PartyEnv> = {}): Promise<TestRoom> {
  const ctx = new FakeContext<FakeSocket>()
  const start = (): PartyRoom =>
    new PartyRoom(
      ctx as unknown as DurableObjectState,
      { APP_API: 'https://api.example.test', ...env } as PartyEnv,
    )
  let room = start()
  await room.fetch(
    new Request('https://party/create', {
      method: 'POST',
      body: JSON.stringify({
        code: 'ABCD2345',
        hostToken: HOST_TOKEN,
        tvToken: TV_TOKEN,
      }),
    }),
  )
  const say = (socket: FakeSocket, message: ClientMessage): Promise<void> =>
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
    get room() {
      return room
    },
    open,
    say,
    leave: (socket) =>
      room.webSocketClose(socket as unknown as WebSocket, 1000),
    restart: async () => {
      room = start()
      await ctx.started
    },
    refuseWrites: (refuses) => {
      ctx.refuses = refuses
    },
    saved: () => ctx.values.get('party') as { queue: unknown[] },
    alarm: () => ctx.alarm,
    fireAlarm: async () => {
      ctx.alarm = null
      await room.alarm()
    },
    guest: async (name) => {
      const socket = open()
      const secret = `secret-of-${name}-0123456789`
      await say(socket, { t: 'hello', role: 'guest', secret, name })
      return socket
    },
    tv: async () => {
      const socket = open()
      await say(socket, {
        t: 'hello',
        role: 'tv',
        tvToken: TV_TOKEN,
        receives: true,
      })
      return socket
    },
  }
}
