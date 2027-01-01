// ============================================================
// Fake Durable Object runtime — storage, alarms and hibernating sockets
// ============================================================

/** The room's end of a connection. */
export class FakeSocket<TMessage extends { t: string }> {
  readonly sent: TMessage[] = []
  closed: number | null = null
  readyState = 1
  /** The phone at the other end is out of reach, so it never answers a close
   * and the runtime goes on listing this connection. */
  isDead = false
  private attachment: unknown = null

  serializeAttachment(value: unknown): void {
    this.attachment = structuredClone(value)
  }

  deserializeAttachment(): unknown {
    return this.attachment
  }

  send(frame: string): void {
    this.sent.push(JSON.parse(frame) as TMessage)
  }

  close(code?: number): void {
    this.closed = code ?? 1000
    this.readyState = 2
  }

  /** The messages of one kind, oldest first. */
  got<T extends TMessage['t']>(t: T): Extract<TMessage, { t: T }>[] {
    return this.sent.filter(
      (message): message is Extract<TMessage, { t: T }> => message.t === t,
    )
  }
}

export class FakeContext<TSocket extends FakeSocket<{ t: string }>> {
  readonly id = { toString: (): string => '5f0c1d'.padEnd(64, '0') }
  readonly sockets: TSocket[] = []
  readonly values = new Map<string, unknown>()
  alarm: number | null = null
  /** The storage refuses every write. */
  refuses = false
  /** What the room has let run on by itself. */
  readonly running: Promise<unknown>[] = []
  /** Settles once the room has read back what it had saved. */
  started: Promise<unknown> = Promise.resolve()

  readonly storage = {
    get: async (key: string): Promise<unknown> =>
      structuredClone(this.values.get(key)),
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
    const running = run()
    this.started = running
    return running
  }

  waitUntil(promise: Promise<unknown>): void {
    this.running.push(promise)
  }

  acceptWebSocket(socket: TSocket): void {
    this.sockets.push(socket)
  }

  getWebSockets(): TSocket[] {
    return this.sockets.filter(
      (socket) => socket.closed === null || socket.isDead,
    )
  }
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

/** Puts the Workers globals a room touches in place. */
export function installFakeRuntime(makeSocket: () => unknown): void {
  class FakePair {
    readonly 0 = makeSocket()
    readonly 1 = makeSocket()
  }
  Object.assign(globalThis, {
    WebSocketPair: FakePair,
    WebSocketRequestResponsePair: FakeAutoAnswer,
  })
}
