// ============================================================
// Party page helpers — socket, storage and escaping for the TV and phone pages
// ============================================================
//
// The bundle is lowered to Chromium 53 syntax, but built-ins are not
// polyfilled: stick to what a 2018 TV engine has.

import type { ClientMessage, ServerMessage } from '../src/protocol'

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESCAPES[ch] ?? ch)
}

export function formatCode(code: string): string {
  return `${code.slice(0, 4)}-${code.slice(4)}`
}

export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id)
  if (element === null) throw new Error(`Missing #${id}`)
  return element as T
}

export function setText(id: string, text: string): void {
  byId(id).textContent = text
}

const lastHtml: Record<string, string> = {}

/** Replaces an element's content only when it changed, so a state broadcast
 * doesn't swap out the button a finger is on. */
export function setHtml(id: string, html: string): void {
  if (lastHtml[id] === html) return
  lastHtml[id] = html
  byId(id).innerHTML = html
}

/** Runs `move` once what was just put on the page is drawn. That takes a TV a
 * moment, and whatever counted from before it would skip its first steps. */
export function onceDrawn(move: () => void): void {
  window.requestAnimationFrame(() => window.requestAnimationFrame(move))
}

/** Whether the one who looks at this page asked for less movement. */
export function movesLess(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** The smallest a TV's browser says it is: 960 x 540. */
const NO_PHONE_PX = 500

/** No TV, no computer, and no tablet. */
export function isPhone(): boolean {
  const { width, height } = window.screen
  return Math.min(width, height) < NO_PHONE_PX
}

/** What the browser refused to store, for as long as the page is open. */
const refused: Record<string, string | undefined> = {}

/** localStorage that never throws (private mode, full storage, TV quirks). */
export const store = {
  get(key: string): string | null {
    let value: string | null = null
    try {
      value = window.localStorage.getItem(key)
    } catch {
      // Blocked for this site.
    }
    return value ?? refused[key] ?? null
  },
  set(key: string, value: string): void {
    delete refused[key]
    try {
      window.localStorage.setItem(key, value)
    } catch {
      refused[key] = value
    }
  },
  remove(key: string): void {
    delete refused[key]
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Nothing to remove.
    }
  },
}

export function randomHex(bytes: number): string {
  const values = new Uint8Array(bytes)
  window.crypto.getRandomValues(values)
  let out = ''
  for (let i = 0; i < values.length; i += 1) {
    const hex = (values[i] ?? 0).toString(16)
    out += hex.length === 1 ? `0${hex}` : hex
  }
  return out
}

export interface PartyHandlers {
  onOpen(): void
  onMessage(message: ServerMessage): void
  onStatus(online: boolean): void
  /** The party is over, or refused this screen: stop retrying. */
  onGone(closeCode: number): void
}

export interface PartyConnection {
  send(message: ClientMessage): boolean
}

const GONE_CODES = [4401, 4403, 4404, 4410]
const PING_MS = 25000
/** The room answers a ping at once. After this long without a word, the
 * connection is dead, however open the browser says it is. */
const ANSWER_MS = 5000
/** From the first knock to an open connection. */
const OPEN_MS = 10000

/** One reconnecting socket to the party room. */
export function connectParty(
  code: string,
  handlers: PartyHandlers,
): PartyConnection {
  const scheme = window.location.protocol === 'https:' ? 'wss://' : 'ws://'
  const url = `${scheme}${window.location.host}/api/party/${code}/ws`
  let socket: WebSocket | null = null
  let failures = 0
  let pingTimer = 0
  /** Runs while a word from the room is due. */
  let dueTimer = 0
  let retryTimer = 0
  let gone = false

  function giveUp(closeCode: number): void {
    if (gone) return
    gone = true
    window.clearTimeout(retryTimer)
    handlers.onGone(closeCode)
  }

  function checkPartyExists(): void {
    // A refused upgrade reads as a plain drop, so ask the API directly.
    fetch(`/api/party/${code}`)
      .then((response) => {
        if (response.status === 404) giveUp(4404)
      })
      .catch(() => {
        // Offline: keep retrying.
      })
  }

  /** A phone's connection can die in the background, or with its Wi-Fi, and
   * nobody tells the page: what it sends then is lost. */
  function expectWord(ws: WebSocket, ms: number): void {
    if (dueTimer !== 0) return
    dueTimer = window.setTimeout(() => {
      // A dead one would take another minute to say goodbye.
      end(ws, 1006)
      ws.close()
    }, ms)
  }

  function gotWord(): void {
    window.clearTimeout(dueTimer)
    dueTimer = 0
  }

  /** The runtime answers this one without waking the party room. */
  function ping(ws: WebSocket): void {
    if (ws.readyState !== 1 || dueTimer !== 0) return
    ws.send('ping')
    expectWord(ws, ANSWER_MS)
  }

  /** The connection is over, or as good as over: tries for a new one. */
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
    // Not only once: this screen may have been offline itself when it asked.
    if (failures % 3 === 0) checkPartyExists()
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
      let message: ServerMessage
      try {
        message = JSON.parse(String(event.data)) as ServerMessage
      } catch {
        return
      }
      handlers.onMessage(message)
    }
    ws.onclose = (event) => end(ws, event.code)
  }

  /** A phone back from the YouTube app, or a screen back on its network,
   * doesn't wait for the next try. */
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
    send(message: ClientMessage): boolean {
      if (socket === null || socket.readyState !== 1) return false
      socket.send(JSON.stringify(message))
      ping(socket)
      return true
    },
  }
}

/** Adds a script to the page. Resolves once it has run. */
export function loadScript(src: string, isModule = false): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    if (isModule) script.type = 'module'
    script.src = src
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`not loaded: ${src}`))
    document.head.appendChild(script)
  })
}
