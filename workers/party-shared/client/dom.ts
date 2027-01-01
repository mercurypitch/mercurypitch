// ============================================================
// Party shared DOM & storage helpers — Chromium 53 / Safari 12 safe
// ============================================================
//
// Shared by karaoke party and party games TV/phone pages. Built-ins stay
// strictly within ES2016 so 2018 LG webOS and Samsung Tizen TV engines run
// without polyfills.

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

const lastHtml: Record<string, string> = {}

export function setText(id: string, text: string): void {
  // Or setHtml would skip what it wrote before this, and the text would stay.
  delete lastHtml[id]
  byId(id).textContent = text
}

/** Replaces an element's content only when it changed, so a state broadcast
 * doesn't swap out the button a finger is on. */
export function setHtml(id: string, html: string): void {
  if (lastHtml[id] === html) return
  lastHtml[id] = html
  byId(id).innerHTML = html
}

/** Runs `move` once what was just put on the page is drawn. */
export function onceDrawn(move: () => void): void {
  window.requestAnimationFrame(() => window.requestAnimationFrame(move))
}

/** Whether the viewer asked for reduced motion. */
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
  set(key: string, value: string): boolean {
    delete refused[key]
    try {
      window.localStorage.setItem(key, value)
      return true
    } catch {
      refused[key] = value
      return false
    }
  },
  keys(): string[] {
    const keys = Object.keys(refused)
    try {
      const { localStorage } = window
      for (let i = 0; i < localStorage.length; i += 1) {
        keys.push(localStorage.key(i) ?? '')
      }
    } catch {
      // Blocked for this site.
    }
    return keys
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
