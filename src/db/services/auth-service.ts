// ============================================================
// Auth Service — client for the db-worker /api/auth endpoints
// ============================================================
//
// Lazy-anonymous: the device id lives in localStorage from the first
// page load, but it is only exchanged for a server identity once the
// visitor does something worth saving. restoreAuth() reuses an existing
// session and never creates one; requireAuth() provisions on demand and
// is called from write paths. Register/login/Google upgrade the same
// userId server-side (deviceId is passed along), so local attribution
// stays valid. See docs/plans/users-auth-plan.md.
//
// Provisioning eagerly at startup used to mint a users + userProfiles row
// for every page load — 93% of them bounces that never practiced — which
// buried the real signal and wrote personal data before the consent
// banner was answered.

import { createSignal, untrack } from 'solid-js'
import { fetchWithDeadline } from '@/db/api-fetch'
import type { AccountLine } from '@/lib/account-error'
import { AccountError, accountError, accountNotice, notSignedIn, } from '@/lib/account-error'
import { trackEvent } from '@/lib/analytics'
import { API_BASE_URL } from '@/lib/defaults'
import { beginGoogleReturn, EXPIRED_STATE_CODE, readGoogleReturn, UNSTARTED_RETURN_CODE, } from '@/lib/google-return-nonce'
import { forgetSignInMethod, rememberSignInMethod } from '@/lib/last-sign-in'
import { showNotification } from '@/stores/notifications-store'
import type { GrantFlushCredentials } from './grant-flush'
import type { RegisterExtras, SignupContext } from './signup-context'
import { authVersion, getAuthHeaders, getAuthToken, getDeviceSecret, getUserId, resetUserId, setAuthToken, } from './user-service'

// Bumped on every auth transition (token issued, redirect consumed, logout)
// so account-aware UI (e.g. the verify-email banner) can re-check /me
// without polling or prop-threading.
const [authStamp, bumpAuthStamp] = createSignal(0)
export { authStamp }

export function authChanged(): void {
  bumpAuthStamp((n) => n + 1)
}

export interface AuthUserInfo {
  id: string
  createdAt: string
  updatedAt: string
  authProvider: 'anonymous' | 'password' | 'google' | 'apple'
  email: string | null
  emailVerified: boolean
  lastLoginAt: string | null
  isTestAccount: boolean
  testAccountExpiresAt: string | null
  /** Asked for product updates. Absent on a worker older than migration 0047. */
  newsletterOptIn?: boolean
  /** Asked for practice mails. Absent on a worker older than migration 0080. */
  practiceMailOptIn?: boolean
  /** The question on Home has been answered, or asked at sign-up. */
  practiceMailPrompted?: boolean
}

export interface AuthResponse {
  token: string
  userId: string
  isNew: boolean
  user: AuthUserInfo
}

/**
 * What a sign-in answers with when the account has a second factor: a
 * short-lived ceremony token and NO session. The token grants nothing but the
 * right to attempt one code — see verifyTwofa in auth-mfa-service.
 */
export interface TwofaChallenge {
  twofaRequired: true
  ceremony: string
}

export type SignInOutcome = AuthResponse | TwofaChallenge

export function isTwofaChallenge(
  outcome: SignInOutcome,
): outcome is TwofaChallenge {
  return (outcome as TwofaChallenge).twofaRequired === true
}

export interface MeResponse {
  user: AuthUserInfo
  profile: Record<string, unknown> | null
}

// ── Token inspection (decode only — verification is server-side) ──

interface TokenPayload {
  sub: string
  provider: string
  exp: number
  /** Issued-at, in seconds. Every worker-signed token carries one. */
  iat?: number
}

/** The worker's token life, mirrored from TOKEN_TTL_SECONDS in auth.ts. */
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000

function decodeToken(token: string): TokenPayload | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const body = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(body)) as TokenPayload
  } catch {
    return null
  }
}

/** True when the stored token exists and is not (nearly) expired. */
export function hasValidToken(): boolean {
  const token = getAuthToken()
  if (token == null || token === '') return false
  const payload = decodeToken(token)
  if (payload == null) return false
  return payload.exp > Date.now() / 1000 + 60
}

/**
 * True for a provider that names a real account — password, Google, Apple,
 * and whichever one the worker adds next — and false for the anonymous device
 * identity or no provider at all.
 *
 * The one test for it, deliberately phrased as "not anonymous", which is how
 * the worker's own gates ask. Surfaces that listed the providers they knew
 * about filed a Sign in with Apple account under anonymous and offered its
 * owner the account they were already signed into.
 */
export function isRegisteredProvider(
  provider: string | null | undefined,
): boolean {
  return provider != null && provider !== 'anonymous'
}

/**
 * True when the held token belongs to a REAL account.
 * Lazily provisioned anonymous identities hold valid tokens too, so
 * hasValidToken() alone cannot answer "do they still need to create an
 * account?" — asking it that quietly removed the account offer for
 * exactly the users it targets.
 */
export function hasUpgradedAccount(): boolean {
  if (!hasValidToken()) return false
  const payload = decodeToken(getAuthToken() ?? '')
  return payload != null && isRegisteredProvider(payload.provider)
}

/**
 * hasUpgradedAccount, but reactive — use this one inside components.
 *
 * The answer is available synchronously on the very first render: the
 * token is already in localStorage and decoding it is local work. Gating
 * account UI on a profile FETCH instead is what made the app look like
 * it did not know you were signed in for the first second after load,
 * and it is why a signed-in singer was being offered an account.
 *
 * Reading authVersion() subscribes the caller, so the same UI corrects
 * itself the moment someone signs in or out — without polling and
 * without a round trip.
 */
export function accountHeld(): boolean {
  authVersion()
  return hasUpgradedAccount()
}

/** The account held was made on this page, in this visit. */
let madeHere = false

/** Whoever made one a moment ago may be seeing the app for the first time
 *  (oldAccountKnown in account-known.ts). */
export const accountMadeHere = (): boolean => madeHere

/** The provider the stored token names, expired or not; null without one. */
export function storedTokenProvider(): string | null {
  return decodeToken(getAuthToken() ?? '')?.provider ?? null
}

/**
 * Which account this browser is currently signed into, or null.
 *
 * For module-scope state that belongs to an ACCOUNT rather than to the
 * tab. Signing out does not reload the page, so anything cached against
 * "the user" outlives the user unless something compares this — and the
 * cost of getting that wrong ranges from showing one person another's
 * figures to uploading their files into somebody else's storage.
 */
export function currentAccountId(): string | null {
  const token = getAuthToken()
  if (token == null || token === '') return null
  return decodeToken(token)?.sub ?? null
}

/**
 * When the held token was issued, in epoch milliseconds, or null.
 *
 * For deciding whether a session is worth refreshing on foreground. `iat` is
 * read rather than inferred wherever it is present; the fallback exists only
 * for a token minted before the claim was, and it assumes the same thirty-day
 * life — an over-estimate of the age at worst, which costs one extra refresh
 * and never a missed one.
 */
export function tokenIssuedAt(): number | null {
  const token = getAuthToken()
  if (token == null || token === '') return null
  const payload = decodeToken(token)
  if (payload == null) return null
  if (typeof payload.iat === 'number') return payload.iat * 1000
  if (typeof payload.exp === 'number') return payload.exp * 1000 - TOKEN_TTL_MS
  return null
}

// ── HTTP helpers ────────────────────────────────────────────────

export function requireBaseUrl(): string {
  if (API_BASE_URL == null || API_BASE_URL === '') {
    throw new Error('auth-service: VITE_API_BASE_URL is not configured')
  }
  return API_BASE_URL
}

/** The worker's refusal: its own sentence, or `english` and the status. */
function refusal(
  res: Response,
  english: string,
  own?: AccountLine,
): Promise<AccountError> {
  return accountError(res, `${english} (${res.status})`, own)
}

/**
 * Everything the worker said about a failure, as an object.
 *
 * For the native developer screen, which needs one field this module has no
 * other reason to know about: a Turnstile rejection carries the `hostname`
 * Cloudflare's siteverify reported, and that string is the value the owner
 * has to paste into the widget's allowed-hostname list. Guessing what a
 * Capacitor WebView calls itself is exactly the day-one blocker M-E1
 * describes, so the answer is surfaced rather than guessed.
 *
 * Returns null for anything that is not a worker rejection with a JSON body.
 */
export function authErrorDetails(
  error: unknown,
): Record<string, unknown> | null {
  if (!(error instanceof AccountError)) return null
  const { detail, status, code } = error
  if (status === undefined) return null
  let parsed: Record<string, unknown> = {}
  if (detail !== undefined && detail !== '') {
    try {
      const body: unknown = JSON.parse(detail)
      if (typeof body === 'object' && body !== null) {
        parsed = body as Record<string, unknown>
      } else {
        parsed = { body: detail }
      }
    } catch {
      parsed = { body: detail }
    }
  }
  return { status, ...(code === undefined ? {} : { code }), ...parsed }
}

/** What a Google return's codes say (google-return-nonce.ts). They arrive as
 *  codes rather than sentences so the wording lives here, with the rest of
 *  the copy. */
const EXPIRED_STATE_MESSAGE =
  'that sign-in link expired. Please try signing in again.'
const UNSTARTED_RETURN_MESSAGE =
  "that sign-in didn't start in this browser, so it wasn't used. Sign in again from here."

const ACCOUNT_SUSPENDED_CODE = 'account_suspended'
const ACCOUNT_SUSPENDED_MESSAGE =
  'This account is suspended. Contact support if you believe this is a mistake.'
const ACCOUNT_SUSPENDED_NOTIFICATION_CHANNEL = 'account-suspension'

export function handleAuthErrorResponse(
  status: number,
  body: string,
  providerHint?: AuthUserInfo['authProvider'],
  notifyUser = true,
): boolean {
  if (status !== 403) return false
  let code = ''
  try {
    code = (JSON.parse(body) as { code?: string }).code ?? ''
  } catch {
    return false
  }
  if (code !== ACCOUNT_SUSPENDED_CODE) return false

  const provider =
    decodeToken(getAuthToken() ?? '')?.provider ?? providerHint ?? null
  const anonymous = provider === 'anonymous'
  // Keep an anonymous token as a server-side revocation probe. If the account
  // is restored, /me will reject that now-version-stale token and the client
  // can safely re-provision the same device identity. Real accounts must stop
  // carrying their bearer token immediately.
  if (!anonymous) setAuthToken(null)
  setRequiresLogin(!anonymous)
  serverVerifiedToken = null
  authChanged()
  if (notifyUser) {
    const line = accountNotice('suspended', ACCOUNT_SUSPENDED_MESSAGE)
    showNotification(line, 'error', {
      channel: ACCOUNT_SUSPENDED_NOTIFICATION_CHANNEL,
      durationMs: 15000,
    })
  }
  console.info('[auth] account suspended — cloud access disabled')
  return true
}

const SESSION_REJECTED_MESSAGE =
  'Your session has expired. Sign in again to see everything kept in your account.'
const SESSION_REJECTED_NOTIFICATION_CHANNEL = 'session-rejected'

/**
 * A cloud data request, `/me` or `/refresh` refused this session.
 *
 * Deliberately not folded into `handleAuthErrorResponse`: on the auth
 * endpoints a 401 means "wrong password", and signing someone out for
 * mistyping one would be worse than the bug this fixes.
 *
 * Only an account has a session to lose, expired or not. A visitor with no
 * token, or with a lazily provisioned anonymous one, is in the ordinary
 * case — identities mint on the first write, so a 401 there means "you
 * have not written anything yet", which is not a failure and must stay
 * silent. Returns whether it acted.
 *
 * Why it matters: reads degrade to empty results and `getUserId()` mints an
 * anonymous id, so nothing downstream tells an expired session from a new
 * visitor. On 2026-09-09 a real device showed an empty Karaoke library with
 * no hint that signing in would help, and a token dropped quietly let the
 * next write mint a NEW identity that then kept the singer's practice.
 */
export function handleCloudSessionRejected(notifyUser = true): boolean {
  if (!isRegisteredProvider(storedTokenProvider())) return false
  setAuthToken(null)
  setRequiresLogin(true)
  serverVerifiedToken = null
  authChanged()
  if (notifyUser) {
    const line = accountNotice('sessionEnded', SESSION_REJECTED_MESSAGE)
    showNotification(line, 'warning', {
      channel: SESSION_REJECTED_NOTIFICATION_CHANNEL,
      durationMs: 15000,
    })
  }
  console.info('[auth] cloud session rejected — sign-in required')
  return true
}

export async function handleAuthResponse(
  response: Response,
  providerHint?: AuthUserInfo['authProvider'],
): Promise<boolean> {
  if (response.ok) return false
  const body = await response
    .clone()
    .text()
    .catch(() => '')
  return handleAuthErrorResponse(response.status, body, providerHint)
}

/**
 * The routes that cannot be challenged (register, anonymous). A second factor
 * arriving here would mean the server changed under us; failing loudly beats
 * storing `undefined` as a token and 401-ing on every later call.
 */
async function postAuth(
  route: string,
  body: Record<string, unknown>,
  userAction?: boolean,
): Promise<AuthResponse> {
  const outcome = await postSignIn(route, body, userAction)
  if (isTwofaChallenge(outcome)) {
    throw new AccountError(
      'This account needs a second factor. Sign in from the sign-in screen',
      { status: 409 },
    )
  }
  return outcome
}

async function postSignIn(
  route: string,
  body: Record<string, unknown>,
  userAction = route !== 'anonymous',
): Promise<SignInOutcome> {
  // A write's deadline (api-fetch.ts). Anonymous provisioning comes through
  // here from a write's beforeWrite hook, which waited on it with none. Every
  // other route is a person signing in, who asked for this attempt: it goes
  // even while the API is out of reach (api-reachability.ts). Provisioning is
  // refused then, like any call nobody asked for, unless it is the first step
  // of a person's own press (requireAuth's `userAction`).
  const res = await fetchWithDeadline(
    `${requireBaseUrl()}/api/auth/${route}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    { userAction },
  )
  if (!res.ok) {
    const refused = await refusal(res, 'Sign-in failed', 'signInFailed')
    handleAuthErrorResponse(
      res.status,
      refused.detail ?? '',
      route === 'anonymous' ? 'anonymous' : undefined,
      false,
    )
    throw refused
  }
  const outcome = (await res.json()) as SignInOutcome
  // Anonymous device provisioning is not a signup: only real account creation
  // counts (register / first Google sign-in). Said before anything is noted
  // down, because a note of a sign-in alone reads as an account from before.
  const created =
    !isTwofaChallenge(outcome) && outcome.isNew && route !== 'anonymous'
  madeHere = created
  // How this device gets in, for the returning-visitor affordance. Recorded on
  // the FIRST factor rather than on the session: an account that owes a code
  // still signs in this way next time, and the hint is about what to offer.
  // Anonymous provisioning is not a sign-in and must never leave one.
  if (route === 'login' || route === 'register') {
    rememberSignInMethod('password')
  } else if (route === 'google' || route === 'apple') {
    // The native sheets. The web Google redirect never comes through here; it
    // records itself in consumeGoogleRedirect.
    rememberSignInMethod(route)
  }
  if (isTwofaChallenge(outcome)) {
    // Deliberately no token to store and no authChanged(): the password was
    // right, and that alone buys nothing. The caller shows the code pane.
    return outcome
  }
  const auth = outcome
  storeIssuedSession(auth.token, created)
  if (created) trackEvent('signup')
  authChanged()
  return auth
}

// ── Signed-out state ────────────────────────────────────────────
//
// Once a device's anonymous identity is upgraded to a real account,
// the server refuses anonymous re-auth for it (403). After a sign-out
// we remember that, so the app stays quietly signed out — public
// content keeps working, personal data simply isn't tracked — instead
// of retrying a doomed anonymous handshake on every startup.

const REQUIRES_LOGIN_KEY = 'mp:requiresLogin'
let quotaFallbackRequiresLogin = false
/** Storage tells nobody that the flag moved, and the session's own signal
 *  moves before it. */
const [requiresLoginStamp, bumpRequiresLogin] = createSignal(0)

function requiresLogin(): boolean {
  try {
    if (localStorage.getItem(REQUIRES_LOGIN_KEY) === '1') return true
  } catch {
    // Storage unreadable
  }
  return quotaFallbackRequiresLogin
}

/**
 * This device cannot reach the cloud without somebody signing in.
 *
 * True only in one state, and it is worth naming because it is easy to
 * mistake for a network fault: an anonymous account that was upgraded and
 * then signed out of. The server refuses anonymous re-auth for that device —
 * its old identity belongs to the account it became — so `requireAuth` stops
 * trying rather than retrying a doomed handshake forever.
 *
 * Anything that failed to save while this is true failed for a reason the
 * singer can fix, so it must say "sign in" rather than "something went
 * wrong".
 */
export function needsSignIn(): boolean {
  requiresLoginStamp()
  return requiresLogin()
}

/** As if this phone had never had an account: the Developer screen's "Start
 *  as a new person". Nobody else may lose the way back to theirs. */
export function forgetSignedOutAccount(): void {
  setRequiresLogin(false)
  setAuthToken(null)
}

function setRequiresLogin(value: boolean): void {
  if (value) {
    try {
      localStorage.setItem(REQUIRES_LOGIN_KEY, '1')
      quotaFallbackRequiresLogin = false
    } catch {
      quotaFallbackRequiresLogin = true
    }
  } else {
    quotaFallbackRequiresLogin = false
    try {
      localStorage.removeItem(REQUIRES_LOGIN_KEY)
    } catch {
      // Storage unavailable
    }
  }
  bumpRequiresLogin((n) => n + 1)
}

// ── Public API ──────────────────────────────────────────────────

// Verification belongs to one exact credential, not just the current user.
let serverVerifiedToken: string | null = null

function storeIssuedSession(token: string, created: boolean): void {
  madeHere = created
  setAuthToken(token)
  setRequiresLogin(false)
  serverVerifiedToken = token
}

function sessionIsCurrent(token: string, version: number): boolean {
  return getAuthToken() === token && untrack(authVersion) === version
}

function currentSessionVerified(): boolean {
  return hasValidToken() && getAuthToken() === serverVerifiedToken
}

/**
 * The check of the stored session that is out now, if any. Startup starts one
 * and does not wait for it (createDatabase); a write's beforeWrite hook, the
 * account UI and anything else that asks while it is out share it, rather
 * than each asking /me again, and all of them act on the same answer. It
 * belongs to one exact credential: a sign-in or sign-out meanwhile (a new
 * token or a new authVersion) starts a check of its own.
 */
let verifying: {
  token: string
  version: number
  answer: Promise<boolean>
} | null = null

async function verifyTokenWithServer(): Promise<boolean> {
  const token = getAuthToken()
  if (token === null || token === '') return false
  if (currentSessionVerified()) return true
  const version = untrack(authVersion)
  if (verifying?.token === token && verifying.version === version) {
    return verifying.answer
  }
  const answer = askServerAboutSession(token, version)
  verifying = { token, version, answer }
  try {
    return await answer
  } finally {
    if (verifying?.answer === answer) verifying = null
  }
}

async function askServerAboutSession(
  token: string,
  version: number,
): Promise<boolean> {
  try {
    // A read's deadline (api-fetch.ts). Without one, a network that held the
    // request held startup and every write's beforeWrite hook with it.
    const res = await fetchWithDeadline(`${requireBaseUrl()}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!sessionIsCurrent(token, version)) return currentSessionVerified()
    if (res.ok) {
      serverVerifiedToken = token
      return true
    }
    if (res.status === 401 || res.status === 404) {
      console.info('[auth] stored token rejected by server — re-authenticating')
      if (!handleCloudSessionRejected()) setAuthToken(null)
      return false
    }
    if (res.status === 403) {
      const body = await res
        .clone()
        .text()
        .catch(() => '')
      if (!sessionIsCurrent(token, version)) return currentSessionVerified()
      if (handleAuthErrorResponse(res.status, body)) return false
    }
    // A server hiccup does not discard the session that sent this request.
    return true
  } catch {
    // Unreachable, or no answer by the deadline: keep the stored session.
    // Only an answer from the server can say it is no good.
    return sessionIsCurrent(token, version) || currentSessionVerified()
  }
}

/**
 * Reuse an existing session, and never create one. Returns false when no
 * API is configured, no valid token is stored, or the server rejected it.
 * This is what startup and account UI call: a visitor who only browses
 * never gets a server-side identity. Never throws — callers must stay
 * usable offline. Awaiting it costs at most a read's deadline (8 s), and a
 * check already out for the same session is shared, not repeated.
 */
export async function restoreAuth(): Promise<boolean> {
  if (API_BASE_URL == null || API_BASE_URL === '') return false
  if (!hasValidToken()) {
    if (getAuthToken() != null && getAuthToken() !== '') {
      handleCloudSessionRejected()
    }
    return false
  }
  return verifyTokenWithServer()
}

// Concurrent first writes (a session save racing a settings push) must not
// each POST /api/auth/anonymous. The server is idempotent on deviceId, so
// this only avoids redundant round-trips and token churn.
let provisioning: Promise<boolean> | null = null

// Between account erasure and the page reload that follows it, nothing may
// re-provision an identity: a queued settings write hitting requireAuth in
// that window would mint a junk anonymous user seconds after the erasure.
// In-memory only — the reload clears it, and a later fresh visit should
// provision normally.
let tearingDown = false

/**
 * Make sure a cloud identity exists, provisioning an anonymous one on
 * demand. Call this from paths that are about to persist something —
 * the ServerAdapter write hook covers the generic CRUD surface; direct
 * fetch callers (billing, weekly attempts) call it themselves.
 *
 * Returns false when no API is configured, the network is down, or the
 * account was upgraded and requires an explicit login. Never throws.
 *
 * `userAction`: a person pressed for what needs the identity (Buy, a cloud
 * split), so a provisioning request goes even while the API is out of reach,
 * as the probe their press is (api-reachability.ts). The check of a session
 * already held stays as it is: refused then, it keeps the session.
 */
export async function requireAuth(
  options: { userAction?: boolean } = {},
): Promise<boolean> {
  if (API_BASE_URL == null || API_BASE_URL === '') return false
  if (tearingDown) return false
  if (await restoreAuth()) return true
  // A suspended anonymous token is deliberately retained so /me can detect
  // a later restore. Do not turn its failed verification into a new identity.
  if (hasValidToken()) return false
  if (requiresLogin()) return false
  provisioning ??= (async () => {
    try {
      await postAuth(
        'anonymous',
        { deviceId: getUserId(), deviceSecret: getDeviceSecret() },
        options.userAction === true,
      )
      return true
    } catch (err) {
      if (
        err instanceof AccountError &&
        err.status === 403 &&
        err.code !== ACCOUNT_SUSPENDED_CODE
      ) {
        // Upgraded account signed out — needs an explicit login.
        setRequiresLogin(true)
        console.info('[auth] signed out — log in to sync personal data')
      } else if (
        err instanceof AccountError &&
        err.code === ACCOUNT_SUSPENDED_CODE
      ) {
        console.info('[auth] suspended account cannot sync personal data')
      } else {
        console.warn('[auth] anonymous auth failed:', err)
      }
      return false
    } finally {
      provisioning = null
    }
  })()
  return provisioning
}

export async function registerWithPassword(
  email: string,
  password: string,
  displayName?: string,
  cfTurnstileToken?: string,
  extras: RegisterExtras = {},
): Promise<AuthResponse> {
  return postAuth('register', {
    email,
    password,
    displayName,
    deviceId: getUserId(),
    cfTurnstileToken,
    ...extras,
    // Registering with a deviceId takes that anonymous account over
    // permanently, so the server needs proof it is ours.
    deviceSecret: getDeviceSecret(),
  })
}

export async function loginWithPassword(
  email: string,
  password: string,
  cfTurnstileToken?: string,
): Promise<SignInOutcome> {
  return postSignIn('login', { email, password, cfTurnstileToken })
}

/**
 * Adopt a session the 2FA challenge produced.
 *
 * The ceremony finishes in auth-mfa-service, which has no business touching
 * this module's private token state — so it hands the response back here.
 */
export function adoptSession(auth: AuthResponse): void {
  storeIssuedSession(auth.token, auth.isNew)
  authChanged()
}

/**
 * Exchange a Google `idToken` credential for a session. Not used by the
 * web UI (it goes through the redirect flow below — COOP breaks the GIS
 * popup); kept deliberately as the API for native/mobile clients, where
 * the platform sign-in SDK yields an idToken directly.
 *
 * Returns the OUTCOME rather than an AuthResponse, for the same reason
 * `loginWithApple` does, and it is not a stylistic preference: an account
 * with a second factor answers this route with a challenge, and `postAuth`
 * turns a challenge into a thrown 409. Native Google sign-in is the caller,
 * and the native orchestrator maps a numeric status to `network` — so a
 * singer with 2FA on would have been told their PHONE was offline, on every
 * attempt, with no code pane anywhere to finish in. The web path never hit
 * it because its redirect carries the challenge separately; there is no
 * redirect inside a WebView to carry one.
 */
export async function loginWithGoogle(
  idToken: string,
  signup?: SignupContext,
): Promise<SignInOutcome> {
  return postSignIn('google', {
    idToken,
    deviceId: getUserId(),
    deviceSecret: getDeviceSecret(),
    ...signup,
  })
}

/**
 * What the Sign in with Apple ceremony hands back, on its way to the worker.
 *
 * `nonce` is the raw nonce this client generated, and it is the same string the
 * request to Apple carried: the plugin passes it on unhashed, Apple echoes it
 * into the identity token's `nonce` claim, and the worker checks the two are
 * equal (see native-sign-in.ts). There is no SHA-256 step anywhere in this
 * flow. `user` arrives ONLY on the very first authorisation for
 * this Apple ID and never again — Apple gives the name once, to whoever asked
 * first — so it is forwarded rather than kept for later.
 */
export interface AppleSignInInput {
  identityToken: string
  authorizationCode?: string
  nonce?: string
  user?: {
    name?: { firstName?: string; lastName?: string }
    email?: string
  }
}

/**
 * Exchange an Apple identity token for a session. Like loginWithGoogle, it
 * returns the OUTCOME, so an account holding a second factor gets its
 * challenge pane instead of a thrown error, and it carries a sign-up's
 * context (`signup`) for the new account's first mail: the worker reads it
 * only when this sign-in creates the account.
 */
export async function loginWithApple(
  input: AppleSignInInput,
  signup?: SignupContext,
): Promise<SignInOutcome> {
  return postSignIn('apple', {
    identityToken: input.identityToken,
    authorizationCode: input.authorizationCode,
    nonce: input.nonce,
    user: input.user,
    deviceId: getUserId(),
    // Signing in with a deviceId absorbs this browser's anonymous progress
    // for good, so the worker needs proof the device is ours.
    deviceSecret: getDeviceSecret(),
    ...signup,
  })
}

/** A session traded for a fresh one, with the moment it now runs out. */
export interface RefreshedSession {
  token: string
  expiresAt: string
}

/** Renew the worker's existing session (`sid`) for another thirty-day JWT.
 * Foreground callers receive null for a refused, replaced or offline session;
 * an old response must never reverse logout or overwrite a newer sign-in.
 */
export async function refreshSession(): Promise<RefreshedSession | null> {
  const token = getAuthToken()
  if (API_BASE_URL == null || API_BASE_URL === '') return null
  if (token == null || token === '') return null
  const version = untrack(authVersion)
  try {
    // A write's deadline: the native app asks for this on a cold start, and
    // a held request kept its foreground check busy for as long as it hung.
    const res = await fetchWithDeadline(
      `${requireBaseUrl()}/api/auth/refresh`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: '{}',
      },
    )
    if (!sessionIsCurrent(token, version)) return null
    if (res.status === 401) {
      // The session behind the token is gone — revoked elsewhere, or the
      // account was deleted. An account's token asks for a sign-in rather
      // than a new identity; any other is dropped. Unless a newer one won.
      console.info('[auth] session refresh refused — the session is gone')
      if (!handleCloudSessionRejected()) setAuthToken(null)
      return null
    }
    if (!res.ok) return null
    const body = (await res.json()) as Partial<RefreshedSession>
    if (!sessionIsCurrent(token, version)) return null
    if (typeof body.token !== 'string' || body.token === '') return null
    setAuthToken(body.token)
    serverVerifiedToken = body.token
    authChanged()
    return { token: body.token, expiresAt: body.expiresAt ?? '' }
  } catch {
    // Offline. The token is still valid for weeks; try again next time.
    return null
  }
}

// ── Google sign-in (redirect flow) ──────────────────────────────
//
// The app's COOP: same-origin header (required for SharedArrayBuffer /
// multithreaded ONNX) severs window.opener for popups, which breaks
// GIS popup sign-in in non-FedCM browsers (Firefox, Safari). So Google
// sign-in is a full-page redirect through the db-worker instead:
// GET /api/auth/google/start bounces via accounts.google.com and lands
// back on `returnTo` with our JWT in the fragment (#gauth=… on success,
// #gauth_error=… on failure).

/** How a Google sign-in came back. `error` is the English for `code`, or the
 *  code itself where there is none (google-return-line.ts words it). */
export type GoogleRedirectResult =
  | { ok: true }
  | { ok: false; code: string; error: string }

let googleRedirectResult: GoogleRedirectResult | null = null
/** Set when the redirect came back asking for a second factor (see below). */
let pendingGoogleTwofa: string | null = null

/**
 * Did the redirect that just landed CREATE the account, rather than sign
 * in to one that already existed?
 *
 * The worker knows — `resolveGoogleUser` returns `isNew`, and the callback
 * puts it in the fragment as `gauth_new=1` — but the token alone cannot
 * say. Kept here as a one-shot fact rather than acted on, because the one
 * thing that cares (voiceprint adoption) lives a layer up and importing it
 * from here would close a cycle: voiceprint-service already imports this
 * module. See `adoptAfterGoogleSignup`.
 */
let googleAccountCreated = false

/**
 * The app is hash-routed, but the hash can't ride along in `returnTo`:
 * the worker hands the JWT back as its own fragment (`#gauth=…`), and a
 * second `#` would corrupt it. So the current route is stashed here and
 * restored by consumeGoogleRedirect() when the user lands back.
 *
 * localStorage, not sessionStorage: on Android the redirect can land in
 * the installed PWA — a different browsing context with an empty
 * sessionStorage — and the route would be lost exactly when the context
 * switch already disoriented the user. Consumed one-shot on return.
 */
export const RETURN_HASH_KEY = 'mp:gauthReturnHash'

/** URL that starts the Google sign-in redirect for this device. Also
 *  stashes the current hash route so the user returns to the same page. */
export async function googleSignInUrl(signup?: SignupContext): Promise<string> {
  localStorage.setItem(RETURN_HASH_KEY, window.location.hash)
  const returnTo =
    window.location.origin + window.location.pathname + window.location.search
  // POST, not a query string: signing in with a deviceId hands that anonymous
  // account's whole history to the Google identity that comes back, so the
  // worker needs the device secret to allow it — and a secret in a URL ends up
  // in browser history, server logs and Referer headers.
  const base = requireBaseUrl()
  const res = await fetchWithDeadline(
    `${base}/api/auth/google/start`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: getUserId(),
        deviceSecret: getDeviceSecret(),
        returnTo,
        ...signup,
        // Echoed back beside the session: the return counts only here.
        nonce: beginGoogleReturn(),
      }),
    },
    { userAction: true },
  )
  if (!res.ok) throw new Error(`google/start failed: ${res.status}`)
  const { url } = (await res.json()) as { url?: string }
  if (url == null || url === '') throw new Error('google/start returned no url')
  return url
}

/** Codes the worker sends deliberately get a sentence; anything else is
 *  passed through, because an unrecognised code is still more use to a bug
 *  report than a swallowed one. Only a return this browser started gets
 *  that far: readGoogleReturn drops the codes of any other. */
function googleErrorMessage(code: string): string {
  if (code === ACCOUNT_SUSPENDED_CODE) return ACCOUNT_SUSPENDED_MESSAGE
  if (code === EXPIRED_STATE_CODE) return EXPIRED_STATE_MESSAGE
  if (code === UNSTARTED_RETURN_CODE) return UNSTARTED_RETURN_MESSAGE
  return code
}

/**
 * Pick up the #gauth / #gauth_error / #gdrive fragment after returning
 * from the Google redirect: store the JWT, record the Drive outcome, then
 * swap the fragment for the hash route stashed by googleSignInUrl() or
 * startDriveConnect() so the user lands back on the page they started
 * from. Runs at app startup, before the router boots and before any other
 * auth call.
 *
 * Only a return this browser started can sign anybody in or out. The
 * fragment is a link anyone can write, so readGoogleReturn has already
 * dropped the session, ceremony and error of any other (login CSRF, see
 * google-return-nonce.ts). The fragment is stripped either way.
 */
export function consumeGoogleRedirect(): void {
  // `#gdrive` as well as `#gauth`: a connect-Drive pass is not a sign-in and
  // comes back with no `gauth` at all. Matching only `#gauth` once dropped
  // every Drive return, leaving its outcome unread and its stashed route for
  // the next unrelated sign-in to restore.
  const landed = readGoogleReturn(window.location.hash)
  if (landed === null) return
  // The account has a second factor, so the worker sent a ceremony token in
  // place of a session, for the UI to open the code pane with. Nothing is
  // signed in yet.
  if (landed.twofa !== null) {
    pendingGoogleTwofa = landed.twofa
    rememberSignInMethod('google')
  }
  // Outside the sign-in branch, so a pass whose sign-in half succeeded while
  // its Drive half was declined keeps both.
  if (landed.drive !== null) driveConnectResult = landed.drive

  if (landed.token !== null) {
    storeIssuedSession(landed.token, landed.created)
    googleRedirectResult = { ok: true }
    rememberSignInMethod('google')
    authChanged()
    // gauth_new marks a first-time Google account (set by the worker).
    if (landed.created) {
      trackEvent('signup')
      googleAccountCreated = true
    }
  } else if (landed.error !== null) {
    if (landed.error === ACCOUNT_SUSPENDED_CODE) {
      handleAuthErrorResponse(
        403,
        JSON.stringify({ code: ACCOUNT_SUSPENDED_CODE }),
        undefined,
        false,
      )
    }
    googleRedirectResult = {
      ok: false,
      code: landed.error,
      error: googleErrorMessage(landed.error),
    }
  }
  const returnHash = localStorage.getItem(RETURN_HASH_KEY) ?? ''
  localStorage.removeItem(RETURN_HASH_KEY)
  history.replaceState(
    null,
    '',
    window.location.pathname + window.location.search + returnHash,
  )
}

/**
 * The ceremony a Google sign-in came back needing a code for, if any.
 *
 * One-shot, like the other redirect outcomes: reading it clears it, so a
 * later render cannot reopen a challenge that was already answered.
 */
export function takeGoogleTwofaChallenge(): string | null {
  const ceremony = pendingGoogleTwofa
  pendingGoogleTwofa = null
  return ceremony
}

/** Whether a Google return owes a second factor, without taking it: a page
 *  that mounts its dialog on demand opens it, so the code pane shows. */
export function googleTwofaPending(): boolean {
  return pendingGoogleTwofa !== null
}

let pendingNativeTwofa: string | null = null

/**
 * Park the ceremony a native sheet came back owing a code for.
 *
 * For a surface with no code field of its own (the Home strip): it parks the
 * ceremony and opens the modal, which takes it on opening and starts on its
 * code pane, the way it picks up a Google redirect's.
 */
export function parkNativeTwofaChallenge(ceremony: string): void {
  pendingNativeTwofa = ceremony
}

/** The parked native ceremony, if any. One-shot, like the Google one. */
export function takeNativeTwofaChallenge(): string | null {
  const ceremony = pendingNativeTwofa
  pendingNativeTwofa = null
  return ceremony
}

/** One-shot result of the redirect sign-in, for UI notifications. */
export function takeGoogleRedirectResult(): GoogleRedirectResult | null {
  const result = googleRedirectResult
  googleRedirectResult = null
  return result
}

/**
 * One-shot: was the account created by the redirect that just landed?
 *
 * One-shot for the same reason its sibling is — the answer describes a
 * single arrival, and a second reader must not see a stale `true` from a
 * sign-up two navigations ago.
 */
export function takeGoogleAccountCreated(): boolean {
  const created = googleAccountCreated
  googleAccountCreated = false
  return created
}

// ── Google Drive (sync transport) ────────────────────────────────────
//
// The calls to the /api/auth/drive endpoints live in
// drive-connect-service.ts. What stays here is the outcome of a connect
// redirect: consumeGoogleRedirect() records it below and the settings page
// takes it one-shot. It sits beside the redirect reader so that module can
// import from this one without forming a cycle.

export type DriveConnectResult =
  | { ok: true }
  | { ok: false; error: string }
  | { pending: string }

let driveConnectResult: DriveConnectResult | null = null

/** One-shot outcome of a connect-Drive redirect, for the settings UI. */
export function takeDriveConnectResult(): DriveConnectResult | null {
  const result = driveConnectResult
  driveConnectResult = null
  return result
}

// ── Device linking (sign a TV in from a phone) ───────────────────────
//
// Typing an email on a TV remote is a chore and typing a password is an
// ordeal, so the TV shows a code and a QR, and the phone — already signed
// in, with a real keyboard — approves it.
//
// The one thing to keep straight: the CODE is on a television screen, so
// treat it as public. The POLL TOKEN never leaves the device that asked,
// and it is what buys the session. Nothing here sends the poll token
// anywhere except back to our own worker.

export interface DeviceLinkRequest {
  /** The short code shown on screen and carried by the QR. */
  code: string
  /** The secret this device keeps; never displayed, never in a URL. */
  pollToken: string
  expiresInSeconds: number
}

/** Ask for a code to display. Null when the worker cannot be reached. */
export async function startDeviceLink(
  deviceLabel: string,
): Promise<DeviceLinkRequest | null> {
  let res: Response
  try {
    res = await fetchWithDeadline(
      `${requireBaseUrl()}/api/auth/device/start`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceLabel }),
      },
      { userAction: true },
    )
  } catch {
    return null
  }
  if (!res.ok) return null
  const data = (await res.json()) as Partial<DeviceLinkRequest>
  if (
    data.code == null ||
    data.code === '' ||
    data.pollToken == null ||
    data.pollToken === ''
  ) {
    return null
  }
  return {
    code: data.code,
    pollToken: data.pollToken,
    expiresInSeconds: data.expiresInSeconds ?? 300,
  }
}

export type DeviceLinkPoll =
  | { status: 'pending' }
  | { status: 'expired' }
  | { status: 'linked' }
  /** Could not ask — keep waiting rather than declaring the code dead. */
  | { status: 'offline' }

/**
 * Ask whether the phone has approved yet, and take the session if so.
 *
 * Adopting it here rather than returning it keeps the token out of the
 * calling component: a session that a screen holds is a session that can
 * end up in a log or a screenshot.
 */
export async function pollDeviceLink(
  request: DeviceLinkRequest,
): Promise<DeviceLinkPoll> {
  let res: Response
  try {
    res = await fetchWithDeadline(`${requireBaseUrl()}/api/auth/device/poll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: request.code,
        pollToken: request.pollToken,
      }),
    })
  } catch {
    return { status: 'offline' }
  }
  // A 429 is this device polling too eagerly, not a dead code. Backing
  // off is the caller's job; declaring the sign-in failed is not.
  if (res.status === 429) return { status: 'offline' }
  if (!res.ok) return { status: 'expired' }
  const data = (await res.json()) as { status?: string; token?: string }
  if (data.status === 'linked' && data.token != null && data.token !== '') {
    storeIssuedSession(data.token, false)
    authChanged()
    return { status: 'linked' }
  }
  return data.status === 'pending'
    ? { status: 'pending' }
    : { status: 'expired' }
}

export type DeviceLinkPending =
  | { status: 'pending'; deviceLabel?: string }
  | { status: 'expired' }
  | { status: 'used' }
  | { status: 'signed-out' }
  | { status: 'offline' }

/** What the phone is being asked to approve, before it agrees to it. */
export async function fetchDeviceLinkPending(
  code: string,
): Promise<DeviceLinkPending> {
  const token = getAuthToken()
  if (token == null || token === '') return { status: 'signed-out' }
  let res: Response
  try {
    res = await fetchWithDeadline(
      `${requireBaseUrl()}/api/auth/device/pending?code=${encodeURIComponent(code)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    )
  } catch {
    return { status: 'offline' }
  }
  if (res.status === 401) return { status: 'signed-out' }
  if (!res.ok) return { status: 'offline' }
  const data = (await res.json()) as { status?: string; deviceLabel?: string }
  if (data.status === 'used') return { status: 'used' }
  if (data.status !== 'pending') return { status: 'expired' }
  return {
    status: 'pending',
    ...(data.deviceLabel != null ? { deviceLabel: data.deviceLabel } : {}),
  }
}

export type DeviceLinkApproval =
  | { ok: true }
  | { ok: false; reason: 'expired' | 'used' | 'signed-out' | 'failed' }

/** Say yes. Only ever called from an explicit tap on the phone. */
export async function approveDeviceLink(
  code: string,
): Promise<DeviceLinkApproval> {
  const token = getAuthToken()
  if (token == null || token === '') return { ok: false, reason: 'signed-out' }
  let res: Response
  try {
    res = await fetchWithDeadline(
      `${requireBaseUrl()}/api/auth/device/approve`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      },
      { userAction: true },
    )
  } catch {
    return { ok: false, reason: 'failed' }
  }
  if (res.ok) return { ok: true }
  if (res.status === 401) return { ok: false, reason: 'signed-out' }
  if (res.status === 410) return { ok: false, reason: 'expired' }
  if (res.status === 409) return { ok: false, reason: 'used' }
  return { ok: false, reason: 'failed' }
}

// ── Email verification (confirm-link redirect + resend) ─────────────
//
// Password signups get a "confirm your email" link that routes through the
// worker (GET /api/auth/verify-email). Its button hands the link to the app
// root, unused, as #everify=…, and the app finishes it with the session it
// holds (auth-confirm-link-service.ts). A link that needs no finishing, or is no good,
// bounces back with #everified=1 / #everified_error=… instead.

export type EmailVerifyResult = { ok: true } | { ok: false; error: string }

let emailVerifyResult: EmailVerifyResult | null = null

/** Pick up the #everified / #everified_error fragment after the emailed
 *  confirm link lands back on the app. Runs at startup, right after
 *  consumeGoogleRedirect() and before the router boots. */
export function consumeEmailVerifyRedirect(): void {
  const hash = window.location.hash
  if (!hash.startsWith('#everified')) return
  const params = new URLSearchParams(hash.slice(1))
  if (params.get('everified') === '1') {
    emailVerifyResult = { ok: true }
  } else {
    emailVerifyResult = {
      ok: false,
      error: params.get('everified_error') ?? 'unknown',
    }
  }
  history.replaceState(
    null,
    '',
    window.location.pathname + window.location.search,
  )
  authChanged()
}

/** One-shot result of the confirm-link redirect, for UI notifications. */
export function takeEmailVerifyResult(): EmailVerifyResult | null {
  const result = emailVerifyResult
  emailVerifyResult = null
  return result
}

/** Ask the server to re-send the confirm-your-email link. */
export async function resendVerificationEmail(): Promise<void> {
  const token = getAuthToken()
  if (token == null || token === '') throw notSignedIn()
  const res = await fetchWithDeadline(
    `${requireBaseUrl()}/api/auth/resend-verification`,
    { method: 'POST', headers: { Authorization: `Bearer ${token}` } },
    { userAction: true },
  )
  await handleAuthResponse(res)
  if (!res.ok) {
    throw await refusal(res, 'Resend failed', 'resendFailed')
  }
}

// ── Password reset (forgot / choose-new) ─────────────────────────────
//
// Forgot-password emails a single-use link to the app's #/reset-password
// form; completing it revokes every existing session server-side, so the
// user signs in fresh with the password they just chose (no auto-login).

/** Ask the server to email a password-reset link. The response never
 *  reveals whether the address has an account. */
export async function requestPasswordReset(
  email: string,
  cfTurnstileToken?: string,
): Promise<void> {
  const res = await fetchWithDeadline(
    `${requireBaseUrl()}/api/auth/forgot-password`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, cfTurnstileToken }),
    },
    { userAction: true },
  )
  if (!res.ok) {
    throw await refusal(res, 'Could not send the reset email', 'resetNotSent')
  }
}

/** Non-consuming validity probe for an emailed reset token, so the form can
 *  show "link expired" before the user types anything. Throws on network /
 *  server failure — callers decide whether to fall through to the form. */
export async function checkResetToken(token: string): Promise<boolean> {
  const res = await fetchWithDeadline(
    `${requireBaseUrl()}/api/auth/reset-password?token=${encodeURIComponent(token)}`,
  )
  if (!res.ok) {
    throw await refusal(res, 'Could not check the reset link')
  }
  const data = (await res.json()) as { valid?: boolean }
  return data.valid === true
}

/** Complete the reset: consume the token and set the new password. */
export async function resetPassword(
  token: string,
  password: string,
): Promise<void> {
  const res = await fetchWithDeadline(
    `${requireBaseUrl()}/api/auth/reset-password`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    },
    { userAction: true },
  )
  if (!res.ok) {
    throw await refusal(res, 'Could not reset the password', 'resetFailed')
  }
}

export function logout(): void {
  const token = getAuthToken()
  const payload = token != null ? decodeToken(token) : null

  // Anything the grant engine has evaluated but not yet written belongs to
  // THIS identity, so its credentials are snapshotted before the token
  // clears below. grant-flush loads lazily — a static import would chain
  // auth-service to the whole db adapter stack and put Dexie into the first
  // paint of every standalone room with an account chip. A surface that
  // never ran the grant engine resolves the module with empty queues and
  // the flush is a no-op.
  const grantCredentials: GrantFlushCredentials = {
    cloud: API_BASE_URL != null && API_BASE_URL !== '' && hasValidToken(),
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    userId: getUserId(),
  }
  // Sent as part of the press: what this flush does not write is discarded
  // on the next line, so it goes even while the API is out of reach.
  void import('./grant-flush').then((grants) => {
    void grants.flushGrants(true, grantCredentials, { userAction: true })
    grants.discardPendingGrants()
  })

  // Clear token first so the credential is gone even if storage is at quota.
  // An upgraded device can't fall back to anonymous auth — remember
  // that so requireAuth() doesn't retry a doomed handshake on the next write.
  setAuthToken(null)
  if (payload != null && payload.provider !== 'anonymous') {
    setRequiresLogin(true)
  }
  serverVerifiedToken = null
  authChanged()

  // The content-studio admin key is not account state, but it is an
  // org-wide credential kept in localStorage — it must not outlive a
  // sign-out on a shared or borrowed browser. Cleared through its own
  // setter, lazily, so the studio feature code stays out of first paint.
  void import('@/features/challenges/weekly-service').then((m) => {
    m.setAdminKey('')
  })

  // Tell the server this DEVICE is done. It deletes the session row named by
  // the token and leaves the account's other devices signed in — signing out
  // on a phone used to sign out the laptop and the television with it. To end
  // every device instead, see revokeAllSessions in auth-sessions-service.
  // Fire-and-forget: the client is already signed out regardless. A person
  // pressed Sign out, so it is sent even while the API is out of reach: a
  // session left alive on the server is one a shared device still holds.
  if (
    token != null &&
    payload != null &&
    API_BASE_URL != null &&
    API_BASE_URL !== ''
  ) {
    void fetchWithDeadline(
      `${API_BASE_URL}/api/auth/logout`,
      { method: 'POST', headers: { Authorization: `Bearer ${token}` } },
      { userAction: true },
    ).catch(() => {
      // Network failure is non-fatal
    })
  }
}

/** How long erasing an account may take; see deleteAccount. */
const ACCOUNT_ERASURE_DEADLINE_MS = 60_000

/**
 * Permanently delete the signed-in account and everything the server holds
 * for it, then drop the local session. Irreversible; the caller confirms
 * first. Throws with the server's message so the UI can surface a failure
 * rather than pretending the data is gone.
 */
export async function deleteAccount(): Promise<void> {
  const token = getAuthToken()
  if (token == null || token === '') throw notSignedIn()
  const res = await fetchWithDeadline(
    `${requireBaseUrl()}/api/auth/me`,
    { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } },
    // Longer than a write's 20 s. The worker erases every table the account
    // owns and first revokes its Google Drive grant, which waits on Google
    // (handleDeleteMe in workers/db-worker/src/auth.ts). Given up on too
    // soon, the erasure finishes anyway while this says it failed, and the
    // retry it invites is refused with a 401.
    { deadlineMs: ACCOUNT_ERASURE_DEADLINE_MS, userAction: true },
  )
  await handleAuthResponse(res)
  if (!res.ok) {
    throw await refusal(res, 'Could not delete account', 'deleteFailed')
  }
  // The account is gone, so there is nothing to sign back into and no
  // upgraded identity to remember — clear the signed-out flag too, letting
  // this device start fresh as a new visitor. Rotate the device id as well:
  // /api/auth/anonymous keys on it, so keeping it would resurrect the very
  // user id the erasure just removed. Block re-provisioning until the
  // caller's reload lands: a queued write in that window must not recreate
  // an identity the user just erased.
  tearingDown = true
  setRequiresLogin(false)
  setAuthToken(null)
  // Erasing an account must not leave the next visitor a note about how its
  // owner used to sign in. Signing OUT keeps the hint on purpose; this is the
  // one place it goes.
  forgetSignInMethod()
  resetUserId()
  serverVerifiedToken = null
  authChanged()
}

/** Current user + profile, or null when not authenticated / unreachable. */
export async function fetchMe(): Promise<MeResponse | null> {
  const token = getAuthToken()
  if (token == null || token === '') return null
  try {
    // A read's deadline: Home's account chip and the returning-visitor offer
    // await this right after restoreAuth().
    const res = await fetchWithDeadline(`${requireBaseUrl()}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) {
      await handleAuthResponse(res)
      return null
    }
    return (await res.json()) as MeResponse
  } catch {
    // Backend unreachable (offline / CORS / down) — treat as unauthenticated
    // so the account UI degrades gracefully instead of leaking a NetworkError.
    return null
  }
}
