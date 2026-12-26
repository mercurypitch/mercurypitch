// ============================================================
// Somebody signed in, as the page keeps it
// ============================================================

import { AUTH_TOKEN_KEY } from '@/lib/storage-port'

/**
 * Signs in with `provider` for an hour. `anonymous` is a guest, whose token
 * is as good and who has no account.
 */
export function signIn(provider: string): void {
  const exp = Math.floor(Date.now() / 1000) + 3600
  const payload = btoa(JSON.stringify({ sub: 'user-1', provider, exp }))
  localStorage.setItem(AUTH_TOKEN_KEY, `header.${payload}.signature`)
}

export function signOut(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}
