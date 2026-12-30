// ============================================================
// Auth MFA Service — the client for /api/auth/2fa/*
// ============================================================
//
// Two halves that barely touch: enrollment, which needs a session and lives in
// settings, and the sign-in challenge, which has NO session and holds a
// ceremony token instead.
//
// Kept out of auth-service.ts, which is already 40 KB and loads on the first
// paint of every surface with an account chip. Nobody needs this before they
// open settings or meet a challenge.

import { fetchWithDeadline } from '@/db/api-fetch'
import type { AccountError } from '@/lib/account-error'
import { accountError, notSignedIn } from '@/lib/account-error'
import { API_BASE_URL } from '@/lib/defaults'
import type { AuthResponse } from './auth-service'
import { adoptSession } from './auth-service'
import { getAuthToken } from './user-service'

export interface TwofaStatus {
  enabled: boolean
  recoveryCodesLeft: number
  /** False when the environment has no TOTP_KEK: the feature is off here. */
  available: boolean
}

export type TwofaProof = 'password'

export class TwofaReauthRequired extends Error {
  readonly accepts: TwofaProof[]

  constructor(message: string, accepts: TwofaProof[] = []) {
    super(message)
    this.name = 'TwofaReauthRequired'
    this.accepts = accepts
  }
}

export interface TwofaSetup {
  /** The base32 secret, for someone typing it in by hand. */
  secret: string
  /** The otpauth:// payload behind the QR code. */
  otpauthUri: string
  /** Enrollment ceremony binding a stale session's verified proof to /2fa/enable. */
  ceremony?: string
}

function requireBaseUrl(): string {
  if (API_BASE_URL == null || API_BASE_URL === '') {
    throw new Error('auth-mfa: VITE_API_BASE_URL is not configured')
  }
  return API_BASE_URL
}

function requireToken(): string {
  const token = getAuthToken()
  if (token == null || token === '') throw notSignedIn()
  return token
}

/**
 * One call with the session. A read (the status) is refused at once while
 * the API is out of reach; a change is a person's own press and goes anyway
 * (api-reachability.ts).
 */
async function authedJson(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetchWithDeadline(
    `${requireBaseUrl()}${path}`,
    {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${requireToken()}`,
        ...(init.headers as Record<string, string>),
      },
    },
    { userAction: (init.method ?? 'GET') !== 'GET' },
  )
}

/** A second factor the worker refused. */
function notMatched(res: Response): Promise<AccountError> {
  return accountError(res, 'That code did not match', 'codeNotMatched')
}

// ── Enrollment (needs a session) ─────────────────────────────────────

export async function fetchTwofaStatus(): Promise<TwofaStatus> {
  const res = await authedJson('/api/auth/2fa/status')
  if (!res.ok) throw await accountError(res, 'Could not read 2FA state')
  return (await res.json()) as TwofaStatus
}

/** Mint a pending secret. Asks for a password first when the session is stale. */
export async function startTwofaSetup(proof = ''): Promise<TwofaSetup> {
  const res = await authedJson('/api/auth/2fa/setup', {
    method: 'POST',
    body: proof === '' ? '{}' : JSON.stringify({ proof }),
  })
  if (res.status === 403) {
    const body = (await res
      .clone()
      .json()
      .catch(() => ({}))) as {
      error?: string
      accepts?: TwofaProof[]
      reauth?: boolean
    }
    if (body.reauth === true) {
      throw new TwofaReauthRequired(
        body.error ??
          'Confirm it is you before turning on two-factor authentication',
        body.accepts ?? [],
      )
    }
  }
  if (!res.ok) throw await accountError(res, 'Could not start 2FA setup')
  return (await res.json()) as TwofaSetup
}

/**
 * Confirm a code and turn 2FA on. Returns the recovery codes, which exist in
 * readable form exactly once — the server keeps only their hashes, so a
 * caller that drops them cannot ask for them again.
 *
 * This also signs out every OTHER device: any session predating enrollment got
 * in on a single factor.
 */
export async function enableTwofa(
  code: string,
  ceremony?: string,
): Promise<string[]> {
  const res = await authedJson('/api/auth/2fa/enable', {
    method: 'POST',
    body: JSON.stringify(
      ceremony !== undefined && ceremony !== '' ? { code, ceremony } : { code },
    ),
  })
  if (!res.ok) throw await notMatched(res)
  const body = (await res.json()) as {
    recoveryCodes: string[]
    session?: AuthResponse
  }
  // A token from before per-device sessions cannot be kept apart from the
  // others, so the server revoked every token and issued this one fresh:
  // adopt it, or the enrolment signs the enroller out.
  if (body.session !== undefined) adoptSession(body.session)
  return body.recoveryCodes
}

/** Turn 2FA off. Needs a current code or one recovery code. */
export async function disableTwofa(code: string): Promise<void> {
  const res = await authedJson('/api/auth/2fa/disable', {
    method: 'POST',
    body: JSON.stringify({ code }),
  })
  if (!res.ok) throw await notMatched(res)
}

// ── The sign-in challenge (no session yet) ───────────────────────────

/**
 * Trade a code for the session the password (or Google, or a mailed code)
 * did not buy on its own.
 *
 * `code` is either the six digits from the authenticator app or one recovery
 * code; the server decides which by its shape, so the field takes both and the
 * UI does not have to ask which one someone is holding.
 */
export async function verifyTwofa(
  ceremony: string,
  code: string,
): Promise<AuthResponse> {
  const res = await fetchWithDeadline(
    `${requireBaseUrl()}/api/auth/2fa/verify`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ceremony, code: code.trim() }),
    },
    { userAction: true },
  )
  if (!res.ok) throw await notMatched(res)
  const auth = (await res.json()) as AuthResponse
  // The session is this module's only side effect on global state, and it
  // goes through auth-service so the token, the requires-login flag and the
  // reactive auth stamp all move together.
  adoptSession(auth)
  return auth
}
