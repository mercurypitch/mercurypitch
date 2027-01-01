// ============================================================
// Party shared WebSocket client — reconnect, ping/pong, and instant wake
// ============================================================
//
// Works with any Cloudflare Durable Object room using WebSocket Hibernation
// auto-response ('ping' -> 'pong'). Reused by karaoke party and party games.

export interface RoomHandlers<TServer> {
  onOpen(): void
  onMessage(message: TServer): void
  onStatus(online: boolean): void
  /** The room is over, or refused this screen: stop retrying. */
  onGone(closeCode: number): void
}

export interface RoomConnection<TClient> {
  send(message: TClient): boolean
  close(): void
}

const GONE_CODES = [4401, 4403, 4404, 4410]
const PING_MS = 25000
/** The room answers a ping at once. After this long without a word, the
 * connection is dead, however open the browser says it is. */
const ANSWER_MS = 5000
/** From the first knock to an open connection. */
const OPEN_MS = 10000

/** One reconnecting WebSocket to a party or game room. `server` is the room's
 * origin for a page that lives elsewhere, as the phone app's does. */
export function connectRoom<TClient, TServer>(
  wsPath: string,
  infoPath: string,
  handlers: RoomHandlers<TServer>,
  server = '',
): RoomConnection<TClient> {
  const scheme = window.location.protocol === 'https:' ? 'wss://' : 'ws://'
  const url =
    server === ''
      ? `${scheme}${window.location.host}${wsPath}`
      : `${server.replace(/^http/, 'ws')}${wsPath}`
  let socket: WebSocket | null = null
  let failures = 0
  let pingTimer = 0
  let dueTimer = 0
  let retryTimer = 0
  let gone = false

  function giveUp(closeCode: number): void {
    if (gone) return
    gone = true
    window.clearTimeout(retryTimer)
    window.clearInterval(pingTimer)
    window.clearTimeout(dueTimer)
    document.removeEventListener('visibilitychange', wake)
    window.removeEventListener('online', wake)
    handlers.onGone(closeCode)
  }

  function checkRoomExists(): void {
    // A refused upgrade reads as a plain drop, so ask the API directly.
    fetch(`${server}${infoPath}`)
      .then((response) => {
        if (response.status === 404) giveUp(4404)
      })
      .catch(() => {
        // Offline: keep retrying.
      })
  }

  function expectWord(ws: WebSocket, ms: number): void {
    if (dueTimer !== 0) return
    dueTimer = window.setTimeout(() => {
      end(ws, 1006)
      ws.close()
    }, ms)
  }

  function gotWord(): void {
    window.clearTimeout(dueTimer)
    dueTimer = 0
  }

  /** The runtime answers this one without waking the Durable Object. */
  function ping(ws: WebSocket): void {
    if (ws.readyState !== 1 || dueTimer !== 0) return
    ws.send('ping')
    expectWord(ws, ANSWER_MS)
  }

  function end(ws: WebSocket, closeCode: number): void {
    if (socket !== ws) return
    socket = null
    gotWord()
    window.clearInterval(pingTimer)
    handlers.onStatus(false)
    if (GONE_CODES.indexOf(closeCode) !== -1) {
      giveUp(closeCode)
      return
    }
    failures += 1
    if (failures % 3 === 0) checkRoomExists()
    retryTimer = window.setTimeout(
      open,
      Math.min(10000, 500 * Math.pow(2, failures)),
    )
  }

  function open(): void {
    window.clearTimeout(retryTimer)
    if (gone) return
    const ws = new WebSocket(url)
    socket = ws
    expectWord(ws, OPEN_MS)
    ws.onopen = () => {
      if (socket !== ws) return
      gotWord()
      failures = 0
      handlers.onStatus(true)
      handlers.onOpen()
      window.clearInterval(pingTimer)
      pingTimer = window.setInterval(() => ping(ws), PING_MS)
    }
    ws.onmessage = (event) => {
      if (socket !== ws) return
      gotWord()
      if (event.data === 'pong') return
      let message: TServer
      try {
        message = JSON.parse(String(event.data)) as TServer
      } catch {
        return
      }
      handlers.onMessage(message)
    }
    ws.onclose = (event) => end(ws, event.code)
  }

  function wake(): void {
    if (gone || document.visibilityState !== 'visible') return
    if (socket !== null) {
      ping(socket)
      return
    }
    failures = 0
    open()
  }
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('online', wake)

  open()
  return {
    send(message: TClient): boolean {
      if (socket === null || socket.readyState !== 1) return false
      socket.send(JSON.stringify(message))
      ping(socket)
      return true
    },
    close(): void {
      gone = true
      window.clearTimeout(retryTimer)
      window.clearInterval(pingTimer)
      window.clearTimeout(dueTimer)
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake)
      if (socket !== null) {
        try {
          socket.close(1000, 'Bye')
        } catch {
          // Already closing.
        }
        socket = null
      }
    },
  }
}
