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
  /** The page is back and the room hasn't answered it yet, so what it shows may
   * be old. Said only when the answer takes a moment. */
  onDoubt?(isInDoubt: boolean): void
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
/** The same for a page that was away. A phone that slept often comes back with
 * a dead connection, and somebody is looking at it now. */
const WAKE_ANSWER_MS = 1500
/** An answer within this time leaves no trace on the screen. */
const DOUBT_MS = 250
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
  let openingSince = 0
  let failures = 0
  let pingTimer = 0
  let dueTimer = 0
  let retryTimer = 0
  let doubtTimer = 0
  /** The page is back, and its connection has yet to prove itself. */
  let isWaking = false
  let isInDoubt = false
  let gone = false

  /** No timer and no listener outlives the connection. */
  function stop(): void {
    gone = true
    window.clearTimeout(retryTimer)
    window.clearInterval(pingTimer)
    window.clearTimeout(dueTimer)
    window.clearTimeout(doubtTimer)
    document.removeEventListener('visibilitychange', wake)
    window.removeEventListener('pageshow', onPageShow)
    window.removeEventListener('focus', wake)
    window.removeEventListener('online', wake)
  }

  function giveUp(closeCode: number): void {
    if (gone) return
    stop()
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

  function drop(ws: WebSocket): void {
    end(ws, 1006)
    ws.close()
  }

  function expectWord(ws: WebSocket, ms: number): void {
    if (dueTimer !== 0) return
    dueTimer = window.setTimeout(() => drop(ws), ms)
  }

  function gotWord(): void {
    window.clearTimeout(dueTimer)
    dueTimer = 0
    window.clearTimeout(doubtTimer)
    isWaking = false
    if (!isInDoubt) return
    isInDoubt = false
    handlers.onDoubt?.(false)
  }

  /** The runtime answers this one without waking the Durable Object. */
  function ping(ws: WebSocket): void {
    if (ws.readyState !== 1 || dueTimer !== 0) return
    ws.send('ping')
    expectWord(ws, ANSWER_MS)
  }

  /** Asks a connection that says it is open whether that is still true. */
  function probe(ws: WebSocket): void {
    // It may be waiting for an answer from before the phone slept.
    gotWord()
    isWaking = true
    ws.send('ping')
    expectWord(ws, WAKE_ANSWER_MS)
    doubtTimer = window.setTimeout(() => {
      isInDoubt = true
      handlers.onDoubt?.(true)
    }, DOUBT_MS)
  }

  function end(ws: WebSocket, closeCode: number): void {
    if (socket !== ws) return
    const isHurried = isWaking
    socket = null
    gotWord()
    window.clearInterval(pingTimer)
    handlers.onStatus(false)
    if (GONE_CODES.indexOf(closeCode) !== -1) {
      giveUp(closeCode)
      return
    }
    // Only the first try after a return comes at once: the next ones wait.
    if (isHurried) {
      failures = 0
      open()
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
    openingSince = Date.now()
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

  /** The page is in front again, or the network is back. One return can bring
   * several events; the first one does the work. */
  function wake(): void {
    if (gone || isWaking || document.visibilityState !== 'visible') return
    const ws = socket
    if (ws === null) {
      failures = 0
      open()
      return
    }
    if (ws.readyState === 1) {
      probe(ws)
      return
    }
    // Closed, though the page wasn't told yet; or a try from before the phone
    // slept, which can hang until its time is up.
    const isNewTry =
      ws.readyState === 0 && Date.now() - openingSince < WAKE_ANSWER_MS
    if (isNewTry) return
    isWaking = true
    drop(ws)
  }

  /** The first one is the page's own start, not a return to it. */
  function onPageShow(event: PageTransitionEvent): void {
    if (event.persisted) wake()
  }

  document.addEventListener('visibilitychange', wake)
  window.addEventListener('pageshow', onPageShow)
  window.addEventListener('focus', wake)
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
      stop()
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
