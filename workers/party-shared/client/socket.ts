// ============================================================
// Party shared WebSocket client — reconnect, ping/pong, and instant wake
// ============================================================
//
// Works with any Cloudflare Durable Object room using WebSocket Hibernation
// auto-response ('ping' -> 'pong'). Reused by karaoke party and party games.

import { watchReturns } from './page-return'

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
/** A page that was away tries a second connection this soon. A phone that slept
 * often comes back with a dead one, and somebody is looking at it now. */
const SPARE_MS = 1500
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
  /** A second try beside one that says nothing. The first of the two to speak
   * stays, so a slow connection isn't given up for one that is slower still. */
  let spare: WebSocket | null = null
  let isUp = false
  let openingSince = 0
  let failures = 0
  let pingTimer = 0
  let dueTimer = 0
  let retryTimer = 0
  let doubtTimer = 0
  let spareTimer = 0
  /** The page is back, and its connection has yet to prove itself. */
  let isWaking = false
  let isInDoubt = false
  /** This try took the place of one that hung. */
  let isFollowUp = false
  let gone = false

  /** No timer and no listener outlives the connection. */
  function stop(): void {
    gone = true
    window.clearTimeout(retryTimer)
    window.clearInterval(pingTimer)
    window.clearTimeout(dueTimer)
    window.clearTimeout(doubtTimer)
    dropSpare()
    stopWatching()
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

  function dropSpare(): void {
    window.clearTimeout(spareTimer)
    const ws = spare
    spare = null
    ws?.close()
  }

  function addSpare(): void {
    if (gone || spare !== null) return
    window.clearTimeout(spareTimer)
    spare = dial()
    spareTimer = window.setTimeout(dropSpare, OPEN_MS)
  }

  function expectWord(ws: WebSocket, ms: number): void {
    if (dueTimer !== 0) return
    dueTimer = window.setTimeout(() => drop(ws), ms)
  }

  function gotWord(): void {
    window.clearTimeout(dueTimer)
    dueTimer = 0
    window.clearTimeout(doubtTimer)
    dropSpare()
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
    expectWord(ws, ANSWER_MS)
    spareTimer = window.setTimeout(addSpare, SPARE_MS)
    doubtTimer = window.setTimeout(() => {
      isInDoubt = true
      handlers.onDoubt?.(true)
    }, DOUBT_MS)
  }

  function end(ws: WebSocket, closeCode: number): void {
    if (socket !== ws) return
    const isHurried = isWaking
    if (!isHurried) isFollowUp = false
    const next = spare
    spare = null
    socket = null
    gotWord()
    window.clearInterval(pingTimer)
    isUp = false
    handlers.onStatus(false)
    if (GONE_CODES.indexOf(closeCode) !== -1) {
      next?.close()
      giveUp(closeCode)
      return
    }
    if (next !== null) {
      follow(next)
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
    if (!gone) follow(dial())
  }

  /** This try is the one that counts from here on. */
  function follow(ws: WebSocket): void {
    socket = ws
    openingSince = Date.now()
    expectWord(ws, OPEN_MS)
  }

  /** The spare was faster. */
  function takeSpare(ws: WebSocket): void {
    const old = socket
    spare = null
    socket = ws
    window.clearInterval(pingTimer)
    if (isUp) handlers.onStatus(false)
    old?.close()
  }

  function dial(): WebSocket {
    const ws = new WebSocket(url)
    ws.onopen = () => {
      if (spare === ws) takeSpare(ws)
      if (socket !== ws) return
      gotWord()
      failures = 0
      isFollowUp = false
      isUp = true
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
    ws.onclose = (event) => {
      if (spare === ws) {
        dropSpare()
        if (isWaking) spareTimer = window.setTimeout(addSpare, SPARE_MS)
      }
      end(ws, event.code)
    }
    return ws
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
    if (ws.readyState === 0) {
      // A try from before the phone slept can hang until its time is up. One
      // beside it would wait for it: Chromium opens one connection to an
      // address at a time. The one that follows has its full time, so looking
      // at the page again and again doesn't stop every try. A phone that slept
      // through that time starts over: its timer may still be far from it, and
      // the connection is most likely dead.
      const fair = isFollowUp ? OPEN_MS : SPARE_MS
      if (Date.now() - openingSince < fair) return
      isFollowUp = true
    }
    // Hung, or closed though the page wasn't told yet.
    isWaking = true
    drop(ws)
  }

  const stopWatching = watchReturns(wake)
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
