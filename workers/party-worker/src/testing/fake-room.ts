// ============================================================
// A party room in Node — fake storage and sockets around the real PartyRoom
// ============================================================

import type { PartyEnv } from '../env'
import { PartyRoom } from '../party-room'
import type { ClientMessage, PublicState, ServerMessage } from '../protocol'

export const HOST_TOKEN = 'HOSTTOKENHOSTTOKEN22'
export const TV_TOKEN = 'TVTOKENTVTOKENTVTOK3'

export class FakeSocket {
  readonly sent: ServerMessage[] = []
  closed: number | null = null
  private attachment: unknown = null

  serializeAttachment(value: unknown): void {
    this.attachment = structuredClone(value)
  }

  deserializeAttachment(): unknown {
    return this.attachment
  }

  send(frame: string): void {
    this.sent.push(JSON.parse(frame) as ServerMessage)
  }

  close(code?: number): void {
    this.closed = code ?? 1000
  }

  /** The messages of one kind, oldest first. */
  got<T extends ServerMessage['t']>(t: T): Extract<ServerMessage, { t: T }>[] {
    return this.sent.filter(
      (message): message is Extract<ServerMessage, { t: T }> => message.t === t,
    )
  }

  /** The last state this screen was sent. */
  state(): PublicState {
    const states = this.got('state')
    const last = states[states.length - 1]
    if (last === undefined) throw new Error('No state sent yet')
    return last.s
  }
}

class FakeContext {
  readonly sockets: FakeSocket[] = []
  readonly values = new Map<string, unknown>()
  alarm: number | null = null
  /** The storage refuses every write. */
  refuses = false

  readonly storage = {
    get: async (key: string): Promise<unknown> => this.values.get(key),
    put: async (key: string, value: unknown): Promise<void> => {
      if (this.refuses) throw new Error('storage is overloaded')
      this.values.set(key, structuredClone(value))
    },
    getAlarm: async (): Promise<number | null> => this.alarm,
    setAlarm: async (at: number): Promise<void> => {
      this.alarm = at
    },
    deleteAlarm: async (): Promise<void> => {
      this.alarm = null
    },
    deleteAll: async (): Promise<void> => {
      this.values.clear()
    },
  }

  setWebSocketAutoResponse(): void {}

  blockConcurrencyWhile<T>(run: () => Promise<T>): Promise<T> {
    return run()
  }

  acceptWebSocket(socket: FakeSocket): void {
    this.sockets.push(socket)
  }

  getWebSockets(): FakeSocket[] {
    return this.sockets.filter((socket) => socket.closed === null)
  }
}

/** The Workers globals the room touches. */
class FakePair {
  readonly 0 = new FakeSocket()
  readonly 1 = new FakeSocket()
}
/** The answer the runtime gives to a ping without waking the room. */
class FakeAutoAnswer {
  readonly request: string
  readonly response: string

  constructor(request: string, response: string) {
    this.request = request
    this.response = response
  }
}
Object.assign(globalThis, {
  WebSocketPair: FakePair,
  WebSocketRequestResponsePair: FakeAutoAnswer,
})

export interface TestRoom {
  room: PartyRoom
  /** Opens a socket, as a browser does before it says hello. */
  open(): FakeSocket
  say(socket: FakeSocket, message: ClientMessage): Promise<void>
  /** A phone that has said hello. The first one in hosts. */
  guest(name: string): Promise<FakeSocket>
  tv(): Promise<FakeSocket>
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
  const ctx = new FakeContext()
  const room = new PartyRoom(
    ctx as unknown as DurableObjectState,
    { APP_API: 'https://api.example.test', ...env } as PartyEnv,
  )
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
    room,
    open,
    say,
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
