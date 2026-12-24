// ============================================================
// Party TV session — which party this TV runs, and the codes to join it
// ============================================================

import { renderSVG } from 'uqr'
import { escapeHtml, formatCode, setHtml, setText, store } from './common'

export interface TvSession {
  code: string
  tvToken: string
  hostToken: string
}

const SESSION_KEY = 'mp-party-tv'

function readSession(): TvSession | null {
  const raw = store.get(SESSION_KEY)
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw) as Partial<TvSession>
    if (
      typeof parsed.code === 'string' &&
      typeof parsed.tvToken === 'string' &&
      typeof parsed.hostToken === 'string'
    ) {
      return {
        code: parsed.code,
        tvToken: parsed.tvToken,
        hostToken: parsed.hostToken,
      }
    }
  } catch {
    // Unreadable: start a new party.
  }
  return null
}

/** A reload keeps the party: the TV rejoins it instead of starting another. */
export async function resumeOrCreate(): Promise<TvSession | null> {
  const saved = readSession()
  if (saved !== null) {
    try {
      const response = await fetch(`/api/party/${saved.code}`)
      // Only a party that is gone makes room for a new one: a server that is
      // busy for a moment must not cost a TV its party.
      if (response.status !== 404) return saved
    } catch {
      return saved
    }
  }
  try {
    const response = await fetch('/api/party', { method: 'POST' })
    if (!response.ok) return null
    const created = (await response.json()) as TvSession
    store.set(SESSION_KEY, JSON.stringify(created))
    return created
  } catch {
    return null
  }
}

/** The next load starts a new party, unless another tab has begun one. */
export function forgetSession(over: TvSession | null): void {
  const saved = readSession()
  if (saved === null || over === null || saved.code === over.code)
    store.remove(SESSION_KEY)
}

function qrSvg(text: string): string {
  return renderSVG(text, { ecc: 'M', border: 2 })
}

let bigCodeFor: boolean | null = null

/** The big code joins the party; on request it makes that phone a host. */
export function renderBigCode(ready: TvSession, forHost: boolean): void {
  if (bigCodeFor === forHost) return
  bigCodeFor = forHost
  const origin = `${window.location.protocol}//${window.location.host}`
  setHtml(
    'qr-big',
    qrSvg(
      forHost
        ? `${origin}/H/${ready.code}/${ready.hostToken}`
        : `${origin}/P/${ready.code}`,
    ),
  )
}

export function renderJoinCodes(ready: TvSession): void {
  const origin = `${window.location.protocol}//${window.location.host}`
  renderBigCode(ready, false)
  setHtml('qr-side', qrSvg(`${origin}/P/${ready.code}`))
  setText('code-big', formatCode(ready.code))
  setText('code-side', formatCode(ready.code))
  // Not the bare site: on the app's address that is the app.
  setText('join-host', `${window.location.host}/party`)
  setHtml('side-host', `${escapeHtml(window.location.host)}<wbr>/party`)
  setText('legal-host', window.location.host)
}
