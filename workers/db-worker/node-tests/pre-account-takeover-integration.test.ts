// @vitest-environment node
//
// ── Proving the inbox reclaims the account from whoever registered it ─
//
// Registration asks for no proof of the mailbox, so a stranger can register
// an address they do not own and keep a working password and session on it.
// The real owner then signs in the one way that proves the inbox — a mailed
// code — and must land in a CLEAN account: the stranger's password must stop
// working and their session must be revoked. This pins that.
//
// The reclaim fires exactly once, on the 0 -> 1 transition of emailVerified,
// and it revokes everything set before the proof: the password, every
// session, every passkey, and a second factor with its recovery codes, which
// would otherwise lock the owner out of their own address. An account whose
// address is proven keeps its second factor, and a mailed code is still
// challenged against it.
//
// Driven through the worker's own HTTP surface against real SQLite.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import { mintEmailVerification } from '../src/auth'
import worker from '../src/index'
import { totpCode } from '../src/totp'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

const OWNER_EMAIL = 'owner@example.com'
const OWNER_NEW_PASSWORD = 'OwnerNew999pass!'
const STRANGER_PASSWORD = 'Stranger123pass'
const NOW = '2026-10-17T12:00:00.000Z'
const TOTP_KEK = 'pre-account-takeover-kek'
const RP_ID = 'localhost'
const APP_ORIGIN = 'http://localhost'

let sqlite: DatabaseSync
let env: Env
const logged: string[] = []
const pendingTasks: Promise<unknown>[] = []

function b64url(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64url')
}

function fromB64url(s: string): Uint8Array {
  return new Uint8Array(Buffer.from(s, 'base64url'))
}

function concatBytes(...parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const total = parts.reduce((sum, p) => sum + p.length, 0)
  const out = new Uint8Array(new ArrayBuffer(total))
  let offset = 0
  for (const p of parts) {
    out.set(p, offset)
    offset += p.length
  }
  return out
}

function p1363ToDer(sig: Uint8Array): Uint8Array {
  const derInt = (raw: Uint8Array): Uint8Array => {
    let i = 0
    while (i < raw.length - 1 && raw[i] === 0) i += 1
    const trimmed = raw.slice(i)
    const body =
      (trimmed[0]! & 0x80) !== 0
        ? concatBytes(new Uint8Array([0x00]), trimmed)
        : trimmed
    return concatBytes(new Uint8Array([0x02, body.length]), body)
  }
  const r = derInt(sig.slice(0, 32))
  const s = derInt(sig.slice(32, 64))
  return concatBytes(new Uint8Array([0x30, r.length + s.length]), r, s)
}

interface VirtualPasskey {
  credId: string
  registerPayload: (challenge: string) => Promise<Record<string, unknown>>
  loginPayload: (
    challenge: string,
    userId: string,
  ) => Promise<Record<string, unknown>>
}

/** Real P-256 ECDSA WebAuthn authenticator speaking CBOR/COSE + DER over HTTP. */
async function createVirtualPasskey(): Promise<VirtualPasskey> {
  const keyPair = (await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify'],
  )) as CryptoKeyPair
  const jwk = (await crypto.subtle.exportKey(
    'jwk',
    keyPair.publicKey,
  )) as JsonWebKey
  const x = fromB64url(jwk.x!)
  const y = fromB64url(jwk.y!)
  const credIdBytes = crypto.getRandomValues(new Uint8Array(16))
  const credId = b64url(credIdBytes)
  const rpIdHash = new Uint8Array(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(RP_ID)),
  )

  const coseKey = concatBytes(
    new Uint8Array([
      0xa5, 0x01, 0x02, 0x03, 0x26, 0x20, 0x01, 0x21, 0x58, 0x20,
    ]),
    x,
    new Uint8Array([0x22, 0x58, 0x20]),
    y,
  )

  return {
    credId,
    async registerPayload(challenge: string) {
      const authData = concatBytes(
        rpIdHash,
        new Uint8Array([0x45]), // UP | UV | AT
        new Uint8Array(4), // signCount = 0
        new Uint8Array(16), // aaguid
        new Uint8Array([0x00, credIdBytes.length]),
        credIdBytes,
        coseKey,
      )
      const attestationObject = concatBytes(
        new Uint8Array([
          0xa3,
          0x63,
          0x66,
          0x6d,
          0x74,
          0x64,
          0x6e,
          0x6f,
          0x6e,
          0x65, // "fmt": "none"
          0x67,
          0x61,
          0x74,
          0x74,
          0x53,
          0x74,
          0x6d,
          0x74,
          0xa0, // "attStmt": {}
          0x68,
          0x61,
          0x75,
          0x74,
          0x68,
          0x44,
          0x61,
          0x74,
          0x61, // "authData"
          0x58,
          authData.length,
        ]),
        authData,
      )
      const clientDataJSON = new TextEncoder().encode(
        JSON.stringify({
          type: 'webauthn.create',
          challenge,
          origin: APP_ORIGIN,
          crossOrigin: false,
        }),
      )
      return {
        id: credId,
        rawId: credId,
        type: 'public-key',
        authenticatorAttachment: 'platform',
        clientExtensionResults: {},
        response: {
          attestationObject: b64url(attestationObject),
          clientDataJSON: b64url(clientDataJSON),
          transports: ['internal'],
        },
      }
    },
    async loginPayload(challenge: string, userId: string) {
      const authData = concatBytes(
        rpIdHash,
        new Uint8Array([0x05]), // UP | UV
        new Uint8Array(4), // signCount = 0
      )
      const clientDataJSON = new TextEncoder().encode(
        JSON.stringify({
          type: 'webauthn.get',
          challenge,
          origin: APP_ORIGIN,
          crossOrigin: false,
        }),
      )
      const clientDataHash = new Uint8Array(
        await crypto.subtle.digest('SHA-256', clientDataJSON),
      )
      const p1363Sig = new Uint8Array(
        await crypto.subtle.sign(
          { name: 'ECDSA', hash: 'SHA-256' },
          keyPair.privateKey,
          concatBytes(authData, clientDataHash),
        ),
      )
      return {
        id: credId,
        rawId: credId,
        type: 'public-key',
        authenticatorAttachment: 'platform',
        clientExtensionResults: {},
        response: {
          authenticatorData: b64url(authData),
          clientDataJSON: b64url(clientDataJSON),
          signature: b64url(p1363ToDer(p1363Sig)),
          userHandle: b64url(new TextEncoder().encode(userId)),
        },
      }
    },
  }
}

function post(path: string, body: unknown, token?: string): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: APP_ORIGIN,
        'user-agent': 'Mozilla/5.0 (Macintosh) Chrome/140.0 Safari/537.36',
        ...(token === undefined ? {} : { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body),
    }),
    env,
    {
      waitUntil: (p: Promise<unknown>) => pendingTasks.push(p),
    } as unknown as ExecutionContext,
  )
}

function authedGet(path: string, token: string): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    env,
    {} as ExecutionContext,
  )
}

function lastMailedCode(): string {
  for (let i = logged.length - 1; i >= 0; i -= 1) {
    const m = /sign-in code \(email skipped[^)]*\): (\d{6})/.exec(
      logged[i] as string,
    )
    if (m) return m[1] as string
  }
  throw new Error('no sign-in code was logged')
}

/** A password registration — an account with no proof of the mailbox. */
async function register(
  email: string,
): Promise<{ token: string; userId: string }> {
  const reg = await post('/api/auth/register', {
    email,
    password: STRANGER_PASSWORD,
    displayName: 'Placeholder',
  })
  expect(reg.status).toBe(200)
  return (await reg.json()) as { token: string; userId: string }
}

/** Sign in by mailed code: the one path that proves the inbox. */
async function signInByCode(email: string): Promise<Response> {
  const reqCode = await post('/api/auth/email-code/request', { email })
  expect(reqCode.status).toBe(200)
  const { ceremony } = (await reqCode.json()) as { ceremony: string }
  return post('/api/auth/email-code/verify', {
    ceremony,
    code: lastMailedCode(),
  })
}

function userRow(userId: string): {
  emailVerified: number
  passwordHash: unknown
  tokenVersion: number
} {
  return sqlite
    .prepare(
      'SELECT emailVerified, passwordHash, tokenVersion FROM users WHERE id = ?',
    )
    .get(userId) as {
    emailVerified: number
    passwordHash: unknown
    tokenVersion: number
  }
}

function countRows(table: string, userId: string): number {
  return (
    sqlite
      .prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE userId = ?`)
      .get(userId) as { n: number }
  ).n
}

beforeEach(() => {
  logged.length = 0
  pendingTasks.length = 0
  vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    logged.push(args.map(String).join(' '))
  })
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
    JWT_SECRET: 'pre-account-takeover-secret',
    TOTP_KEK,
    PASSKEY_RP_ID: RP_ID,
    ALLOWED_ORIGINS: APP_ORIGIN,
    APP_ORIGINS: APP_ORIGIN,
  }
})

afterEach(() => {
  vi.restoreAllMocks()
  sqlite.close()
})

describe('an unverified account claimed by the inbox owner', () => {
  it('revokes the pre-sign-in password and session', async () => {
    // A stranger registers an address they do not own.
    const stranger = await register(OWNER_EMAIL)

    // The real owner signs in with a code mailed to their inbox.
    const verify = await signInByCode(OWNER_EMAIL)
    expect(verify.status).toBe(200)
    const owner = (await verify.json()) as { token: string; userId: string }

    // Same row (the owner did not get a second account)...
    expect(owner.userId).toBe(stranger.userId)

    // ...but the stranger is locked out: their password no longer works,
    const pwLogin = await post('/api/auth/login', {
      email: OWNER_EMAIL,
      password: STRANGER_PASSWORD,
    })
    expect(pwLogin.status).toBe(401)

    // and their old session token is revoked.
    const strangerSession = await authedGet('/api/auth/me', stranger.token)
    expect(strangerSession.status).toBe(401)

    // The owner's fresh session works, and the account is marked verified.
    const ownerSession = await authedGet('/api/auth/me', owner.token)
    expect(ownerSession.status).toBe(200)
    const verified = userRow(owner.userId)
    expect(verified.emailVerified).toBe(1)
    expect(verified.passwordHash).toBeNull()
  })

  it('also drops any passkey registered before the proof', async () => {
    const stranger = await register(OWNER_EMAIL)
    // A passkey is a FIRST factor: left in place it would let the stranger
    // back in after their password was cleared.
    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials (id, userId, publicKey, counter, createdAt)
         VALUES ('cred-1', ?, 'pk', 0, ?)`,
      )
      .run(stranger.userId, NOW)
    expect(countRows('webauthnCredentials', stranger.userId)).toBe(1)
    const before = userRow(stranger.userId)

    const verify = await signInByCode(OWNER_EMAIL)
    expect(verify.status).toBe(200)

    expect(countRows('webauthnCredentials', stranger.userId)).toBe(0)
    // Exactly one bump: every token minted before the proof stops verifying,
    // and the owner's fresh one (minted after) carries the new version.
    const after = userRow(stranger.userId)
    expect(after.tokenVersion).toBe(before.tokenVersion + 1)
    expect(after.emailVerified).toBe(1)
  })

  it('prevents pre-account takeover via unverified passkey enrollment + forgot-password reclaim', async () => {
    // 1. Stranger pre-registers victim's email without owning the mailbox.
    const stranger = await register(OWNER_EMAIL)
    const attackerKey = await createVirtualPasskey()

    // 2. Stranger attempts to enroll a real WebAuthn passkey over HTTP while
    //    emailVerified === 0. If the server allows this, we walk the FULL
    //    real-world takeover through Forgot Password + Victim 2FA + Passkey Login
    //    to prove the exploit end-to-end in runtime.
    const optRes = await post(
      '/api/auth/passkey/register/options',
      {},
      stranger.token,
    )
    if (optRes.status === 200) {
      const { options, ceremony } = (await optRes.json()) as {
        options: { challenge: string }
        ceremony: string
      }
      const verifyReg = await post(
        '/api/auth/passkey/register/verify',
        {
          ceremony,
          response: await attackerKey.registerPayload(options.challenge),
        },
        stranger.token,
      )
      expect(verifyReg.status).toBe(200)

      // 3. Real inbox owner reclaims their email via Forgot Password.
      const forgot = await post('/api/auth/forgot-password', {
        email: OWNER_EMAIL,
      })
      expect(forgot.status).toBe(200)
      await Promise.all(pendingTasks)
      const resetLog = [...logged]
        .reverse()
        .find((line) => line.includes('reset link'))
      const resetToken = decodeURIComponent(
        /token=([^&\s]+)/.exec(resetLog ?? '')?.[1] ?? '',
      )
      expect(resetToken).not.toBe('')

      const resetRes = await post('/api/auth/reset-password', {
        token: resetToken,
        password: OWNER_NEW_PASSWORD,
      })
      expect(resetRes.status).toBe(200)

      // 4. Victim signs in with their new password AND enables TOTP 2FA!
      const ownerLogin = await post('/api/auth/login', {
        email: OWNER_EMAIL,
        password: OWNER_NEW_PASSWORD,
      })
      expect(ownerLogin.status).toBe(200)
      const owner = (await ownerLogin.json()) as {
        token: string
        userId: string
      }
      const setup2fa = await post('/api/auth/2fa/setup', {}, owner.token)
      expect(setup2fa.status).toBe(200)
      const { secret } = (await setup2fa.json()) as { secret: string }
      const enable2fa = await post(
        '/api/auth/2fa/enable',
        { code: await totpCode(secret, Math.floor(Date.now() / 1000 / 30)) },
        owner.token,
      )
      expect(enable2fa.status).toBe(200)

      // 5. Stranger attempts WebAuthn passkey login against the reclaimed,
      //    2FA-protected account. Must NEVER issue a session!
      const loginOpt = await post('/api/auth/passkey/login/options', {})
      const loginData = (await loginOpt.json()) as {
        options: { challenge: string }
        ceremony: string
      }
      const attackerLogin = await post('/api/auth/passkey/login/verify', {
        ceremony: loginData.ceremony,
        response: await attackerKey.loginPayload(
          loginData.options.challenge,
          stranger.userId,
        ),
      })
      expect(attackerLogin.status).toBe(401)
    }

    // Primary invariant: unverified sessions cannot start passkey enrollment.
    expect(optRes.status).toBe(403)
  })

  it('also wipes any pre-existing unverified passkeys on reset-password and verify-email', async () => {
    // Defense-in-depth for any row where a credential predated verification.
    const stranger = await register(OWNER_EMAIL)
    const attackerKey = await createVirtualPasskey()
    // Seed via real SQLite row to simulate pre-fix unverified passkey state
    // even once the HTTP enrollment gate returns 403.
    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials (id, userId, publicKey, counter, createdAt)
         VALUES (?, ?, 'pk', 0, ?)`,
      )
      .run(attackerKey.credId, stranger.userId, NOW)
    expect(countRows('webauthnCredentials', stranger.userId)).toBe(1)

    const forgot = await post('/api/auth/forgot-password', {
      email: OWNER_EMAIL,
    })
    expect(forgot.status).toBe(200)
    await Promise.all(pendingTasks)
    const resetLog = [...logged]
      .reverse()
      .find((line) => line.includes('reset link'))
    const resetToken = decodeURIComponent(
      /token=([^&\s]+)/.exec(resetLog ?? '')?.[1] ?? '',
    )
    const resetRes = await post('/api/auth/reset-password', {
      token: resetToken,
      password: OWNER_NEW_PASSWORD,
    })
    expect(resetRes.status).toBe(200)
    expect(countRows('webauthnCredentials', stranger.userId)).toBe(0)
    expect(countRows('authSessions', stranger.userId)).toBe(0)

    // Same guarantee on the emailed confirm link path (/api/auth/verify-email).
    const second = await register('second-owner@example.com')
    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials (id, userId, publicKey, counter, createdAt)
         VALUES ('cred-verify-link', ?, 'pk', 0, ?)`,
      )
      .run(second.userId, NOW)
    const { token: confirmToken } = await mintEmailVerification(
      env.DB,
      second.userId,
      'second-owner@example.com',
      86_400_000,
    )
    const previewRes = await worker.fetch(
      new Request(
        `https://api.test/api/auth/verify-email?token=${encodeURIComponent(confirmToken)}&returnTo=${encodeURIComponent(APP_ORIGIN)}`,
      ),
      env,
      {} as ExecutionContext,
    )
    expect(previewRes.status).toBe(200)
    expect(countRows('webauthnCredentials', second.userId)).toBe(1)

    const confirmRes = await worker.fetch(
      new Request('https://api.test/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Origin: 'https://api.test',
        },
        body: new URLSearchParams({
          token: confirmToken,
          returnTo: APP_ORIGIN,
        }).toString(),
      }),
      env,
      {} as ExecutionContext,
    )
    expect([302, 303]).toContain(confirmRes.status)
    expect(confirmRes.headers.get('Location')).toContain('#everified=1')
    expect(countRows('webauthnCredentials', second.userId)).toBe(0)
  })

  it('a verified account signing in by code keeps its password and other sessions', async () => {
    const account = await register(OWNER_EMAIL)
    // Model an address already confirmed by the link: the reclaim is for the
    // 0 -> 1 transition only, so an account that has proven its inbox once
    // keeps everything on a later code sign-in.
    sqlite
      .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
      .run(account.userId)
    const before = userRow(account.userId)
    expect(before.passwordHash).not.toBeNull()

    const verify = await signInByCode(OWNER_EMAIL)
    expect(verify.status).toBe(200)
    const body = (await verify.json()) as { token?: string }
    expect(typeof body.token).toBe('string')

    // The password still works...
    const pwLogin = await post('/api/auth/login', {
      email: OWNER_EMAIL,
      password: STRANGER_PASSWORD,
    })
    expect(pwLogin.status).toBe(200)
    // ...the session from registration is still signed in...
    expect((await authedGet('/api/auth/me', account.token)).status).toBe(200)
    // ...and nothing about the row's credentials moved.
    const after = userRow(account.userId)
    expect(after.passwordHash).not.toBeNull()
    expect(after.tokenVersion).toBe(before.tokenVersion)
    expect(after.emailVerified).toBe(1)
  })

  it('prevents permanent email-squatting lockout via unverified 2FA enrollment', async () => {
    const stranger = await register(OWNER_EMAIL)
    const setup = await post('/api/auth/2fa/setup', {}, stranger.token)
    if (setup.status === 200) {
      const { secret } = (await setup.json()) as { secret: string }
      const step = Math.floor(Date.now() / 1000 / 30)
      const enable = await post(
        '/api/auth/2fa/enable',
        { code: await totpCode(secret, step) },
        stranger.token,
      )
      expect(enable.status).toBe(200)

      // Real inbox owner tries to reclaim their address via mailed code:
      // must receive a working session token, NOT be locked behind the
      // squatter's authenticator app!
      const verify = await signInByCode(OWNER_EMAIL)
      expect(verify.status).toBe(200)
      const ownerBody = (await verify.json()) as {
        token?: string
        twofaRequired?: boolean
      }
      expect(ownerBody.twofaRequired).toBeUndefined()
      expect(typeof ownerBody.token).toBe('string')
    }

    expect(setup.status).toBe(403)
  })

  it('wipes any pre-existing unverified TOTP and recovery codes on inbox reclaim', async () => {
    const stranger = await register(OWNER_EMAIL)
    sqlite
      .prepare(
        `INSERT INTO totpCredentials (userId, secretEnc, createdAt, confirmedAt)
         VALUES (?, 'iv.ct', ?, ?)`,
      )
      .run(stranger.userId, NOW, NOW)
    sqlite
      .prepare(
        `INSERT INTO recoveryCodes (userId, codeHash, createdAt)
         VALUES (?, 'hash-1', ?)`,
      )
      .run(stranger.userId, NOW)
    expect(countRows('totpCredentials', stranger.userId)).toBe(1)
    expect(countRows('recoveryCodes', stranger.userId)).toBe(1)

    const verify = await signInByCode(OWNER_EMAIL)
    expect(verify.status).toBe(200)
    const body = (await verify.json()) as {
      token?: string
      twofaRequired?: boolean
    }
    expect(body.twofaRequired).toBeUndefined()
    expect(typeof body.token).toBe('string')
    expect(countRows('totpCredentials', stranger.userId)).toBe(0)
    expect(countRows('recoveryCodes', stranger.userId)).toBe(0)
  })

  it('a verified second-factor account is still challenged on code sign-in and password reset', async () => {
    const owner = await register(OWNER_EMAIL)
    sqlite
      .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
      .run(owner.userId)

    const setup = await post('/api/auth/2fa/setup', {}, owner.token)
    expect(setup.status).toBe(200)
    const { secret } = (await setup.json()) as { secret: string }
    const step = Math.floor(Date.now() / 1000 / 30)
    const enable = await post(
      '/api/auth/2fa/enable',
      { code: await totpCode(secret, step) },
      owner.token,
    )
    expect(enable.status).toBe(200)
    const recoveryBefore = countRows('recoveryCodes', owner.userId)
    expect(recoveryBefore).toBeGreaterThan(0)

    // Mailed code is one factor: verified 2FA account still owes its TOTP code.
    const verify = await signInByCode(OWNER_EMAIL)
    expect(verify.status).toBe(200)
    const body = (await verify.json()) as Record<string, unknown>
    expect(body.twofaRequired).toBe(true)
    expect(body.token).toBeUndefined()
    expect(countRows('totpCredentials', owner.userId)).toBe(1)
    expect(countRows('recoveryCodes', owner.userId)).toBe(recoveryBefore)
  })
})
