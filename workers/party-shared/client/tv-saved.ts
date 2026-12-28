// ============================================================
// Party TV saved session — keeps a TV's room across reloads
// ============================================================

import { store } from './dom'

export interface TvSession {
  code: string
  tvToken: string
  hostToken: string
}

export interface SavedSessionStore {
  read(): TvSession | null
  write(session: TvSession | null): void
}

export function createSavedSession(storageKey: string): SavedSessionStore {
  return {
    read(): TvSession | null {
      const raw = store.get(storageKey)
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
        // Unreadable: treat as none.
      }
      return null
    },
    write(session: TvSession | null): void {
      if (session === null) store.remove(storageKey)
      else store.set(storageKey, JSON.stringify(session))
    },
  }
}
