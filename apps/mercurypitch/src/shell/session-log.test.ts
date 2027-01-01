// ============================================================
// The [session] lines: how a session came and went, never whose it is
// ============================================================
//
// Over the real session code: a sign-out drops the token first and marks the
// phone signed out after, and a stand-in that did both at once let the log
// call every sign-out "the account is gone from this phone".

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }))
vi.mock('@/db/services/grant-flush', () => ({
  flushGrants: vi.fn(),
  discardPendingGrants: vi.fn(),
}))
vi.mock('@/stores/notifications-store', () => ({ showNotification: vi.fn() }))

import type { AuthResponse } from '@/db/services/auth-service'
import { adoptSession, handleCloudSessionRejected, logout, } from '@/db/services/auth-service'
import { setAuthToken } from '@/db/services/user-service'
import { installSessionLog } from './session-log'

const ID = 'a-user-id-nobody-should-read'

function token(provider: string, id = ID, lifetime = 3600): string {
  const exp = Math.floor(Date.now() / 1000) + lifetime
  return `header.${btoa(JSON.stringify({ sub: id, provider, exp }))}.signature`
}

let lines: string[] = []
let stop: () => void = () => undefined

/** Do one thing to the session, and let what it set off finish. */
async function then(act: () => void): Promise<void> {
  act()
  await Promise.resolve()
}

const signIn = (provider: string, id?: string, lifetime?: number): void => {
  adoptSession({ token: token(provider, id, lifetime) } as AuthResponse)
}

const start = (): void => {
  stop = installSessionLog((line) => lines.push(line))
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('{}')),
  )
  logout()
  localStorage.clear()
  lines = []
})

afterEach(() => {
  stop()
  vi.unstubAllGlobals()
})

describe('the session log', () => {
  it('writes each sign-in and sign-out, and no id', async () => {
    start()
    await then(() => setAuthToken(token('anonymous')))
    await then(() => signIn('google'))
    await then(logout)
    await then(() => signIn('password'))

    expect(lines).toEqual([
      'no account and no identity yet',
      'no account, this phone has an identity of its own',
      'signed in to an account (google)',
      'signed out of an account (google)',
      'signed in to an account (password)',
    ])
    expect(lines.join(' ')).not.toContain(ID)
  })

  it('says a phone is signed out of an account as the app starts', async () => {
    await then(() => signIn('google'))
    await then(logout)
    start()

    expect(lines).toEqual(['signed out of an account'])
  })

  it('writes a session the server ended as a sign-out', async () => {
    await then(() => signIn('google'))
    start()
    await then(() => handleCloudSessionRejected(false))

    expect(lines).toEqual([
      'signed in to an account (google)',
      'signed out of an account (google)',
    ])
  })

  it('tells another account from the same one renewed', async () => {
    await then(() => signIn('google'))
    start()
    await then(() => signIn('google', ID, 7200))
    await then(() => signIn('google', 'another-id'))

    expect(lines).toEqual([
      'signed in to an account (google)',
      'signed in to another account (google)',
    ])
  })

  it('stops with the call it returned', async () => {
    start()
    stop()
    await then(() => signIn('google'))

    expect(lines).toHaveLength(1)
  })
})

describe('main.tsx', () => {
  it('starts the log once storage is read: the session is in it', () => {
    const main = readFileSync(resolve(process.cwd(), 'src/main.tsx'), 'utf8')
    const log = main.indexOf("import('./shell/session-log')")

    expect(log).toBeGreaterThan(main.indexOf('\n    restoreUsageCounts()'))
    expect(main.indexOf("import('./shell/session-log')", log + 1)).toBe(-1)
  })
})
