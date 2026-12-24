// ============================================================
// Party TV, saved — the party whose TV page this browser has opened
// ============================================================
//
// All tabs of a browser share it, the phone page too (guest-state.ts).

import { store } from './common'

export interface TvSession {
  code: string
  tvToken: string
  hostToken: string
}

const SESSION_KEY = 'mp-party-tv'

export function savedSession(): TvSession | null {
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
    // Unreadable: as good as none.
  }
  return null
}

export function saveSession(session: TvSession | null): void {
  if (session === null) store.remove(SESSION_KEY)
  else store.set(SESSION_KEY, JSON.stringify(session))
}
