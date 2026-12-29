// ============================================================
// Party TV session — which party this TV runs, and the codes to join it
// ============================================================

import { renderSVG } from 'uqr'
import { readSavedTheme } from '../../party-shared/client/themes'
import { escapeHtml, formatCode, setHtml, setText } from './common'
import type { TvSession } from './tv-saved'
import { savedSession, saveSession } from './tv-saved'

/** A reload keeps the party: the TV rejoins it instead of starting another.
 * `beforeNew` holds up a new one until it is wanted. */
export async function resumeOrCreate(
  beforeNew: () => Promise<void>,
): Promise<TvSession | null> {
  const saved = savedSession()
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
  await beforeNew()
  try {
    const response = await fetch('/api/party', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme: readSavedTheme() }),
    })
    if (!response.ok) return null
    const created = (await response.json()) as TvSession
    saveSession(created)
    return created
  } catch {
    return null
  }
}

/** The next load starts a new party, unless another tab has begun one. */
export function forgetSession(over: TvSession | null): void {
  const saved = savedSession()
  if (saved === null || over === null || saved.code === over.code)
    saveSession(null)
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
