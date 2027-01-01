// ============================================================
// Signing in and out, as lines in a test build's console
// ============================================================
//
// A tester's log said that Subscribe had failed and nothing about why: the
// phone had been signed out of an account minutes before (27 Dec 2026). Each
// change of who is on the phone is one `[session]` line now, beside the
// `[subscription]` ones (subscription-timing.ts), which the portable console
// copies.
//
// How the session came about, never whose it is: no address, no name, no
// id. Two accounts of one provider are told apart only as "another account".
//
// A test build's only: main.tsx loads it behind VITE_PORTABLE_CONSOLE through
// a dynamic import, once storage has been read: the session is in it.

import { createEffect, createRoot, on } from 'solid-js'
import { currentAccountId, isRegisteredProvider, needsSignIn, storedTokenProvider, } from '@/db/services/auth-service'
import { authVersion } from '@/db/services/user-service'

/** Who is on the phone: an account, its own unnamed identity, or nobody. */
interface Session {
  /** How the account signs in ("google"), or null without an account. */
  readonly provider: string | null
  /** Compared, never written. */
  readonly id: string | null
  readonly unnamed: boolean
  readonly signedOut: boolean
}

function sessionNow(): Session {
  const provider = storedTokenProvider()
  const account = isRegisteredProvider(provider)
  return {
    provider: account ? provider : null,
    id: account ? currentAccountId() : null,
    unnamed: provider !== null && !account,
    signedOut: needsSignIn(),
  }
}

/** Where a phone stands as the app starts. */
function standing(session: Session): string {
  if (session.provider !== null) {
    return `signed in to an account (${session.provider})`
  }
  if (session.signedOut) return 'signed out of an account'
  return session.unnamed
    ? 'no account, this phone has an identity of its own'
    : 'no account and no identity yet'
}

/** What changed between two, or null for nothing worth a line. */
function change(from: Session, to: Session): string | null {
  if (to.provider !== null) {
    if (from.provider === null) return standing(to)
    return from.id === to.id
      ? null
      : `signed in to another account (${to.provider})`
  }
  if (from.provider !== null) {
    return to.signedOut
      ? `signed out of an account (${from.provider})`
      : `the account is gone from this phone (${from.provider})`
  }
  return standing(from) === standing(to) ? null : standing(to)
}

/**
 * Say who is on the phone now, and every change after it; returns the stop.
 * A change is read once the code making it has finished: a sign-out drops the
 * token first and marks the phone signed out of an account after, and read
 * in between it was "the account is gone from this phone".
 */
export function installSessionLog(
  log: (line: string) => void = (line) => {
    console.info(`[session] ${line}`)
  },
): () => void {
  return createRoot((dispose) => {
    let last = sessionNow()
    log(standing(last))
    let waiting = false
    let stopped = false
    const settle = (): void => {
      waiting = false
      if (stopped) return
      const now = sessionNow()
      const line = change(last, now)
      last = now
      if (line !== null) log(line)
    }
    createEffect(
      on(
        authVersion,
        () => {
          if (waiting) return
          waiting = true
          queueMicrotask(settle)
        },
        { defer: true },
      ),
    )
    return () => {
      stopped = true
      dispose()
    }
  })
}
