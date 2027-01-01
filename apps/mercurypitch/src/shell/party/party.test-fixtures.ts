// ============================================================
// A party's server and its TV, for the tests of this folder
// ============================================================

import { vi } from 'vitest'
import type { ClientMessage, PublicItem, PublicState, ServerMessage, } from '../../../../../workers/party-worker/src/protocol'

export const SERVER = 'https://party.example'

/** The socket the app opens, with the server's side of it in hand. */
export class FakeSocket {
  static all: FakeSocket[] = []
  static get last(): FakeSocket {
    const socket = FakeSocket.all.at(-1)
    if (socket === undefined) throw new Error('no socket was opened')
    return socket
  }
  readyState = 0
  readonly sent: ClientMessage[] = []
  onopen: (() => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onclose: ((event: { code: number }) => void) | null = null
  constructor(readonly url: string) {
    FakeSocket.all.push(this)
  }
  send(text: string): void {
    if (text !== 'ping') this.sent.push(JSON.parse(text) as ClientMessage)
  }
  close(): void {
    this.readyState = 3
  }
  open(): void {
    this.readyState = 1
    this.onopen?.()
  }
  says(message: ServerMessage): void {
    this.onmessage?.({ data: JSON.stringify(message) })
  }
  drop(code: number): void {
    this.readyState = 3
    this.onclose?.({ code })
  }
  /** What the phone said of one kind, in order. */
  heard<T extends ClientMessage['t']>(
    kind: T,
  ): Extract<ClientMessage, { t: T }>[] {
    return this.sent.filter(
      (message): message is Extract<ClientMessage, { t: T }> =>
        message.t === kind,
    )
  }
}

export const ME = 'guest-1'
export const OTHER = 'guest-2'

export function item(id: string, over: Partial<PublicItem> = {}): PublicItem {
  return {
    id,
    media: { kind: 'phone', id: `song-${id}` },
    title: `Song ${id}`,
    by: '',
    guestId: ME,
    guestName: 'Ana',
    arrival: 'here',
    ...over,
  }
}

export function state(over: Partial<PublicState> = {}): PublicState {
  return {
    code: 'ABCD2345',
    status: 'open',
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: true,
    guests: [
      { id: ME, name: 'Ana', isHost: true, online: true },
      { id: OTHER, name: 'Bo', isHost: false, online: true },
    ],
    current: null,
    paused: false,
    queue: [],
    played: 0,
    history: [],
    notice: null,
    ...over,
  }
}

/** A party server that answers `status` when asked for a code. */
export function stubServer(status = 200): void {
  FakeSocket.all = []
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('{}', { status })),
  )
}

export async function settle(): Promise<void> {
  for (let i = 0; i < 6; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}
