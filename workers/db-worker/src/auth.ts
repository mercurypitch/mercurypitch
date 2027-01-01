// ── Auth: JWT (HS256), PBKDF2 passwords, Google Sign-In ──────────────
// Zero-dependency auth built on WebCrypto.
//
// Endpoints (handled by handleAuth):
//   POST /api/auth/anonymous { deviceId }   (required — it is the id)
//   POST /api/auth/register  { email, password, displayName?, deviceId? }
//   POST /api/auth/login     { email, password }
//   POST /api/auth/google    { idToken, deviceId? }
//   POST /api/auth/refresh   (Bearer token — a later token for a live session)
//   GET  /api/auth/google/start?deviceId=&returnTo=   (redirect flow)
//   GET  /api/auth/google/callback?code=&state=       (Google redirect URI)
//   GET  /api/auth/verify-email?token=&returnTo=      (email confirm link)
//   POST /api/auth/verify-email {token} (Bearer)      (the app finishes it)
//   POST /api/auth/resend-verification                (Bearer token)
//   POST /api/auth/forgot-password { email }          (emails a reset link)
//   GET  /api/auth/reset-password?token=              (link validity probe)
//   POST /api/auth/reset-password { token, password } (sets the new password)
//   GET  /api/auth/me        (Bearer token)
//
// Sign in with Apple lives in apple-routes.ts, dispatched from index.ts so
// that file can import this one without a cycle.
//
// `deviceId` is the client's persisted anonymous UUID. Passing it to
// register/google UPGRADES that anonymous user in place, so all rows
// (sessions, badges, progress) stay attached to the same userId.

import { answer, tooMany } from './answer-codes'
import { revokeAndForgetAppleGrant } from './apple-auth'
import { issueCeremony, readCeremony } from './auth-ceremony'
import type { SessionOrigin } from './auth-sessions'
import { createAuthSession, endSession, listSessions, renewSession, sessionAlive, touchSession, } from './auth-sessions'
import { OUTBOUND_DEADLINE_MS, withinDeadline } from './deadline'
import { mailSender, maskAddresses } from './email'
import { sendLoginCode, sendSignUpCode } from './email-code'
import type { MailOrigins } from './email-layout'
import { sendPasswordReset } from './email-password-reset'
import { sendConfirmMail, sendWelcomeMail } from './email-welcome'
import { shouldTouchLastActive } from './last-active'
import type { SignUpFrom } from './launch-offer'
import { claimLaunchGift, signUpFrom } from './launch-offer'
import type { LoginCodeClaim } from './login-codes'
import { adoptSignUpCodes, claimLoginCode, generateLoginCode, hashLoginCode, LOGIN_CODE_TTL_MS, mintLoginCode, NO_ACCOUNT_YET, } from './login-codes'
import { AccountSuspendedError, assertAccountActive } from './moderation'
import { DISPLAY_NAME_MAX, nameProblem, providerName } from './name-filter'
import { setNewsletterConsent } from './newsletter-consent'
import { recordSignUpPracticeMails } from './practice-mail-consent'
import { decodePathSegment } from './path-segment'
import type { PerkGrantSnapshotRow } from './perks'
import { purgePerksByEmail, restorePerksSnapshot, shouldPurgeSharedPerks, } from './perks'
import { forgetRevenueCatCustomer } from './revenuecat-customer'
import type { ManagedTestAccountState } from './testing-account-state'
import { assertManagedTestAccountActive, isManagedTestEmail, managedStateForIdentity, } from './testing-account-state'
import { captchaFailureBody, verifyTurnstile } from './turnstile'
import { getTotpForLogin } from './twofa'
import { deletionHeld, unlessOwed } from './withdrawal-hold'
import type { PackedVoiceprintHint, SignupSource, SignupVoiceprint, } from './signup-hint'
import { packVoiceprintHint, parseSignupSource, parseVoiceprintHint, readAccountVoiceprint, unpackVoiceprintHint, } from './signup-hint'

export interface Env {
  /**
   * The domain passkeys are minted FOR — mercurypitch.com, dev.mercurypitch.com,
   * localhost. A `vars` entry per environment, never derived from the request:
   * see rpIdFor in passkeys.ts. Unset means the passkey routes answer 503.
   */
  PASSKEY_RP_ID?: string
  /** Where emailed links land when the request Origin is not a first-party
   *  app origin (e.g. a PR preview on workers.dev). Set per environment in
   *  wrangler.jsonc - the dev worker must NEVER fall back to production. */
  APP_FALLBACK_ORIGIN?: string
  /**
   * This worker's public origin (https://api.mercurypitch.com), for a link a
   * mail carries back here when the request that sends the mail did not
   * come in through it. The console calls the admin routes through the
   * Cloudflare Access door (studio.*), and a confirm link built from that
   * request would open an Access login for the person who taps it. Set per
   * environment in wrangler.jsonc; unset (local, tests) means the request's
   * own origin.
   */
  PUBLIC_API_ORIGIN?: string
  /**
   * '1' serves GET /api/email-preview: every welcome and confirm mail
   * rendered with sample data, for checking in a browser. Set on the dev
   * worker and in a local .dev.vars only; anywhere else the route is a 404.
   */
  EMAIL_PREVIEW?: string
  /**
   * '1' enables the daily practice-mails job (practice-mails-job.ts).
   * Unset or anything else keeps the job completely off: it reads nothing
   * from D1 and sends nothing. Stays '0' on every deployment, dev included.
   */
  PRACTICE_MAILS_ENABLED?: string
  DB: D1Database
  /** Permanent short guided-exercise playback assets. Unlike UVR staging,
   * this bucket must not have an automatic expiry lifecycle. */
  GUIDED_MEDIA_BUCKET?: R2Bucket
  /** Private supporter background revisions. Keys are generated by the
   *  Premium Background Studio and bytes are readable only through the
   *  entitlement/capability-gated delivery endpoint. */
  PREMIUM_BACKGROUNDS_BUCKET?: R2Bucket
  /** Private service binding to the Jam signaling Worker. Used only to ask
   *  the room Durable Object whether an owner token matches its stored host. */
  JAM_WORKER?: {
    verifyHost(roomId: string, ownerToken: string): Promise<boolean>
  }
  /**
   * Cloudflare's rate limiter for the lesson pages' answers (the `ratelimits`
   * entry in every wrangler config this Worker deploys from). It keeps its
   * counters itself, so an answer leaves no address in D1, as the
   * auth_ratelimit table would. Unset (a config without it, the tests) means
   * every lesson answer is refused: they never fall back to that table.
   */
  LESSON_EVENT_LIMIT?: RateLimit
  /** Dedicated HMAC key for short-lived, room-scoped background capabilities.
   *  Generate separate dev/prod values of at least 32 random bytes and set
   *  each with `wrangler secret put BACKGROUND_CAPABILITY_SECRET --env ...`;
   *  do not reuse JWT_SECRET or copy the value between environments. */
  BACKGROUND_CAPABILITY_SECRET?: string
  /** HMAC secret for JWTs. `wrangler secret put JWT_SECRET` (prod) or .dev.vars (local). */
  JWT_SECRET?: string
  /** Signs the unsubscribe link carried in every newsletter. Deliberately NOT
   *  JWT_SECRET: rotating the thing that mints sessions must not break links
   *  already sitting in somebody's inbox, and a secret that travels in a URL
   *  should never be the one that issues credentials. Generate separate
   *  dev/prod values of at least 32 random bytes and set each with
   *  `wrangler secret put NEWSLETTER_LINK_SECRET --env ...`. Unset means this
   *  environment cannot honour an unsubscribe link, which is only correct
   *  because it cannot mint one either. */
  NEWSLETTER_LINK_SECRET?: string
  /** AES-256-GCM key-encryption key for TOTP secrets at rest (twofa.ts).
   *  Deliberately NOT derived from JWT_SECRET — rotating that must never
   *  orphan every singer's second factor. Generate a separate dev/prod value
   *  of at least 32 random bytes and set each with
   *  `wrangler secret put TOTP_KEK --env ...`. Unset simply means 2FA is
   *  unavailable in this environment; nothing else notices. */
  TOTP_KEK?: string
  /** OAuth client id from Google Cloud Console (Web application type). */
  GOOGLE_CLIENT_ID?: string
  /**
   * Every client id an id token may be issued to, comma-separated — the web
   * client plus the iOS and Android clients, which are DIFFERENT ids for the
   * same project. Falls back to GOOGLE_CLIENT_ID when unset, so an
   * environment nobody has widened keeps working unchanged. A native token's
   * `aud` is that platform's own client id, so without this every native
   * Google sign-in 401s with a message that reads like a plugin bug.
   */
  GOOGLE_CLIENT_IDS?: string
  /** OAuth client secret — required for the redirect code flow. */
  GOOGLE_CLIENT_SECRET?: string
  /**
   * Every client id a Sign in with Apple identity token may carry,
   * comma-separated. For a native app that is the bundle id
   * (com.irchiinnuss.mercurypitch); a web Services ID would be a second
   * entry. Unset means POST /api/auth/apple answers 501.
   */
  APPLE_CLIENT_IDS?: string
  /**
   * The Sign in with Apple key as downloaded (`AuthKey_<id>.p8`, a PKCS#8
   * PEM), with its key id and the team id. The three together mint the
   * client secret Apple's token and revoke endpoints ask for. Absent is a
   * supported state, not a misconfiguration: sign-in works, the
   * authorization code is simply not exchanged, and there is then no grant
   * to revoke at deletion. `wrangler secret put APPLE_SIGNIN_PRIVATE_KEY
   * --env dev` (prod at tag time).
   */
  APPLE_SIGNIN_PRIVATE_KEY?: string
  APPLE_SIGNIN_KEY_ID?: string
  APPLE_TEAM_ID?: string
  /** Cloudflare Turnstile secret key for server-side verification. */
  TURNSTILE_SECRET?: string
  /** "true" only on immutable pull-request preview versions. Preview auth
   *  may use Cloudflare's public Turnstile test credentials, so every
   *  external auth email must remain disabled even when the version inherits
   *  the development Worker's RESEND_API_KEY. */
  PR_PREVIEW?: 'true'
  /**
   * Shared secret for seed/admin writes via X-Admin-Key header. Where
   * Cloudflare Access is configured this is NOT sufficient on its own —
   * see `isAdmin` in index.ts and `access.ts`.
   */
  ADMIN_KEY?: string
  /**
   * Cloudflare Access team domain, e.g. "mercurypitch.cloudflareaccess.com".
   * Setting this AND ACCESS_AUD puts the admin surface behind Access.
   */
  ACCESS_TEAM_DOMAIN?: string
  /** The Access application's Audience (AUD) tag — ties a token to us. */
  ACCESS_AUD?: string
  /** Optional belt-and-braces email allowlist on top of the Access policy. */
  ACCESS_ALLOWED_EMAILS?: string
  /**
   * "1" retires the shared ADMIN_KEY entirely, leaving Access as the only
   * way in. Stage two of the rollout — see `resolveAdmin` in access.ts.
   */
  ACCESS_STRICT?: string
  /** Supporter-perk grants — ONE database shared by dev AND prod (grants
   *  are keyed by email, published once per person). Optional so a local
   *  worker without the binding degrades to "no perks". */
  PERKS_DB?: D1Database
  /** Comma-separated extra app origins allowed as Google returnTo targets. */
  APP_ORIGINS?: string
  /**
   * Comma-separated browser origins allowed to call this worker. Requests
   * WITHOUT an Origin header (curl/scripts, service-to-service calls,
   * Stripe webhooks, top-level navigations like the Google OAuth callback)
   * always pass. The literal entry `localhost` allows any localhost /
   * 127.0.0.1 origin on any port and scheme. Unset = no gate (bare local
   * wrangler). Purpose: locally served builds must never write to deployed
   * DBs — prod user pollution from tour walks/previews proved this has to
   * be enforced server-side, not by client-side discipline.
   */
  ALLOWED_ORIGINS?: string
  /** Stripe secret key (sk_...). `wrangler secret put STRIPE_SECRET_KEY`.
   *  When unset, checkout/portal return "not configured" and billing is inert. */
  STRIPE_SECRET_KEY?: string
  /** Stripe webhook signing secret (whsec_...) for /api/billing/webhook. */
  STRIPE_WEBHOOK_SECRET?: string
  /** The launch offer's first day (launch-finisher.ts), an ISO date such as
   *  2026-10-20, set per environment in wrangler.jsonc. Unset, the offer is
   *  off: /me reports none and checkout adds no bonus. An account that
   *  claimed the launch credits before it counts its days from it. */
  OFFER_START_AT?: string
  /** Days after the claim day to use the launch credits in. Default 14. */
  OFFER_FINISHER_DAYS?: string
  /** Extra credits on the next pack for using them all. Default 30. */
  OFFER_BONUS_CREDITS?: string
  /** The promo code whose claim starts the window. Default promo-2026-q4. */
  OFFER_PROMO_ID?: string
  /** The native app's launch gift (launch-offer.ts, S7b E6): the songs an
   *  account made in the app gets with its claim of the featured code, a
   *  whole number from 1 to 10. Unset or anything else, the gift is off. */
  APP_GIFT_SONGS?: string
  /** The version floor (app-floor.ts): the oldest app version still served
   *  on that platform, as X.Y.Z; "" or unset serves every version. A build
   *  below it gets a 426 from every route. A floor that is not X.Y.Z, or is
   *  above the platform's APP_NEWEST_*, is ignored and logged. Dev keeps an
   *  iOS probe floor of 0.0.1, below every real build (wrangler.jsonc). */
  APP_FLOOR_IOS?: string
  APP_FLOOR_ANDROID?: string
  /** The newest version that store gives everyone, as X.Y.Z (iOS: released,
   *  phased release included; Android: at 100% rollout); "" or unset for
   *  none. The ceiling for that platform's floor. */
  APP_NEWEST_IOS?: string
  APP_NEWEST_ANDROID?: string
  /** Retention periods for the cron's sweep (funnel-retention.ts), whole
   *  numbers set in every env block of wrangler.jsonc. Unset or not a whole
   *  number of at least 1 means the default (src/lib/retention-periods.ts).
   *  Days a Google click id is kept on its funnelAcquisition row. Default 90. */
  RETENTION_CLICK_ID_DAYS?: string
  /** Calendar months mirrorEvents and funnelAcquisition rows are kept.
   *  Default 13. */
  RETENTION_FUNNEL_MONTHS?: string
  /** Days an auth_ratelimit row is kept after its window started. Default 2. */
  RETENTION_RATE_LIMIT_DAYS?: string
  /** Days a promo code's promoEmailClaims rows are kept after the code's
   *  expiresAt. A code with no expiresAt never closes. Default 30. */
  RETENTION_PROMO_EMAIL_DAYS?: string
  /** How a credit pack's 14-day right to cancel works (withdrawal-wording.ts):
   *  `refund_unused` (the default, and what anything unrecognised means) or
   *  `waiver`. Decides the checkbox on Stripe Checkout for new packs, and
   *  the footnote under the packs. A pack already bought keeps the terms its
   *  own checkout recorded (checkout-consent.ts, purchaseTerms). */
  WITHDRAWAL_MODE?: string
  /** Weekdays (Monday to Friday) the withdrawal function stays open past a
   *  pack's 14th day, for a last day that falls on a holiday
   *  (withdrawal-rules.ts). A whole number from 0 to 20; default 3. */
  WITHDRAWAL_GRACE_WEEKDAYS?: string
  /** Who sells the credits, printed in the purchase mail and the
   *  withdrawal acknowledgement (CRD Art. 6(1)(b), (c)): the trading name,
   *  the full geographic address with the country, a contact email and the
   *  VAT ID. Unset, the first three show as their own name in brackets, and
   *  a production deploy without a name or an address fails
   *  (scripts/assert-prod-trader-details.mjs). The VAT ID is optional: a
   *  sole trader outside the VAT system has none. */
  TRADER_NAME?: string
  TRADER_ADDRESS?: string
  TRADER_EMAIL?: string
  TRADER_VAT_ID?: string
  /** The Authorization header RevenueCat sends with every webhook, as set in
   *  its dashboard (`wrangler secret put REVENUECAT_WEBHOOK_AUTH`). While
   *  unset, /api/billing/revenuecat answers 501 and nothing grants songs. */
  REVENUECAT_WEBHOOK_AUTH?: string
  /** The store environment this deployment grants songs for: `SANDBOX` on
   *  dev (TestFlight builds, license testers) or `PRODUCTION` on prod.
   *  RevenueCat marks every event with one; an event from the other is
   *  acknowledged and changes nothing. Unset means PRODUCTION. */
  REVENUECAT_ENVIRONMENT?: string
  /** The word `bounded`, case and surrounding spaces ignored, lets a
   *  PRODUCTION deployment apply SANDBOX events too, for its own users and
   *  within bounds, while a store build is in review (revenuecat-sandbox.ts).
   *  Unset, or anything else, and a sandbox event changes nothing there. No
   *  effect on a SANDBOX deployment. */
  REVENUECAT_SANDBOX_ON_PRODUCTION?: string
  /** The songs sandbox period grants may add up to in one UTC day, across
   *  the deployment, while the above is on: a plain number of up to four
   *  digits. Default 200, which anything else falls back to, with a warning. */
  REVENUECAT_SANDBOX_DAILY_SONGS?: string
  /** A RevenueCat v2 secret key that reads and writes customers and reads
   *  subscriptions, and the project's id, both secrets (`wrangler secret
   *  put`). A deleted account's customer is deleted at RevenueCat with them
   *  (revenuecat-customer.ts), and a purchase whose webhook never came is
   *  asked for (revenuecat-check.ts); either unset, nothing is asked. */
  REVENUECAT_SECRET_KEY?: string
  REVENUECAT_PROJECT_ID?: string
  /** Songs a Karaoke subscription period grants. Default 20 (songs-allowance.ts). */
  SONGS_PER_PERIOD?: string
  /** The balance unused songs roll over to, at most. Default 50. */
  SONGS_ROLLOVER_CAP?: string
  /** `off` stops the signed-in singer's free song a month in the native app
   *  (owner, S7 D5). Anything else, or unset, leaves it on (app-songs.ts). */
  FREE_MONTHLY_SONG?: string
  /** The key of the code the month's free song records of a confirmed email
   *  (free-song-email.ts): a secret of its own, at least 32 random bytes,
   *  per environment (`wrangler secret put FREE_SONG_EMAIL_SECRET --env
   *  ...`). Unset or shorter, the free song is bounded per account only, as
   *  before, and the log says so once. Rotating it forgets the month's
   *  records. */
  FREE_SONG_EMAIL_SECRET?: string
  /** Play review access (review-access.ts): the lower-case hex SHA-256 that
   *  make-review-code.ts prints beside the code. A secret, never a var:
   *  unset, the route answers 501 and grants nothing. */
  REVIEW_ACCESS_CODE_SHA256?: string
  /** Songs one review access grants: 1 to 5, default 3. */
  REVIEW_ACCESS_SONGS?: string
  /** Accounts review access is granted to at most, ever. Default 20. */
  REVIEW_ACCESS_ACCOUNTS?: string
  /** Shared secret authorizing service-to-service billing calls (the main
   *  worker's job refunds via X-Service-Key). Set the SAME value on both
   *  workers; refunds return 503 while unset. */
  BILLING_SERVICE_KEY?: string
  /** Resend API key (re_...) for the purchase "thank you" email. When unset,
   *  the email is skipped (credits are still granted). `wrangler secret put
   *  RESEND_API_KEY`. Requires a verified sender domain in Resend. */
  RESEND_API_KEY?: string
  /** From address for the thank-you email, e.g.
   *  "MercuryPitch <hello@mercurypitch.com>". Must be on a Resend-verified
   *  domain — the root mercurypitch.com is verified; send.mercurypitch.com is
   *  only its return-path. Defaults to hello@mercurypitch.com when unset. */
  EMAIL_FROM?: string
  /** The sender's legal name and postal address, which every mail closes
   *  with (mailSender in email.ts). Never committed: the deploy passes
   *  them as vars from the GitHub repository secrets of the same names,
   *  and will not deploy without them (deploy-db.yml). CITY holds the
   *  postcode and the city. With the name, the street or the city unset, as
   *  in local dev, the footer leaves the line out. */
  PUBLIC_COMPANY_NAME?: string
  PUBLIC_COMPANY_STREET?: string
  PUBLIC_COMPANY_CITY?: string
  PUBLIC_COMPANY_COUNTRY?: string
  /** The seller's registry number prefixed to the published CSV price list
   *  file name (price-list.ts). Never committed: deploy-db.yml passes it as a
   *  var from the GitHub repository secret of the same name when set, and a
   *  production deploy stops without it. Unset, the list still publishes and
   *  its file name starts at the shop kind. */
  SELLER_REGISTRY_NUMBER?: string
  /** Operator address for billing-reconciliation alerts (a recovery email
   *  means Stripe webhook delivery is broken). Optional — unset logs only.
   *  `wrangler secret put BILLING_ALERT_EMAIL` (kept out of the public repo). */
  BILLING_ALERT_EMAIL?: string
  /** Explicit development-only switch for Mission Control test identities. */
  ALLOW_TEST_ACCOUNT_PROVISIONING?: string
  /** Dedicated service secret for managed testing-account operations. */
  TESTING_PROVISION_KEY?: string
  /** Axiom API token for periodic operational diagnostics ingest. Optional. */
  AXIOM_API_TOKEN?: string
  /** Optional Axiom ingest edge origin (defaults to EU Central 1). */
  AXIOM_EDGE_URL?: string
  /** Optional Axiom dataset override for periodic diagnostics events. */
  AXIOM_DATASET?: string
  /** Optional read-only Cloudflare API token for audit log and D1 volume checks. */
  CF_DIAGNOSTICS_READ_TOKEN?: string
  /** Optional Cloudflare account identifier for diagnostics API queries. */
  CF_ACCOUNT_ID?: string
  /** Optional Cloudflare D1 database UUID for UTC daily row volume telemetry. */
  CF_D1_DATABASE_ID?: string
  /** Optional UTC daily D1 rowsRead threshold override for diagnostics checks. */
  DIAGNOSTICS_D1_ROWS_READ_WARN?: string
}

export interface AuthUser {
  userId: string
  provider: string
  /**
   * Which device this is — the `authSessions` row the token names. Absent on
   * a token issued before migration 0038, which is the whole reason it is
   * optional: those must keep working until they expire.
   */
  sessionId?: string
  /** Token issue timestamp in ms, used for pre-0038 tokens that lack `sid`. */
  issuedAt?: number
  /** The token version this session was issued with (stillSignedIn). */
  tokenVersion?: number
  isTestAccount?: boolean
  testAccountExpiresAt?: string | null
}

interface UserRow {
  id: string
  createdAt: string
  updatedAt: string
  authProvider: string
  providerId: string | null
  email: string | null
  emailVerified: number
  passwordHash: string | null
  lastLoginAt: string | null
  lastActiveAt: string | null
  tokenVersion: number
  suspendedAt: string | null
  suspensionReason: string | null
  /** SHA-256 of this device's anonymous credential. NULL = never bound. */
  deviceSecretHash: string | null
  /** Whether this account asked for product updates (migration 0047). */
  newsletterOptIn: number
  /** Whether this account asked for practice mails (migration 0080). */
  practiceMailOptIn?: number
  /** When it was first asked about practice mails and answered (0080). */
  practiceMailPromptedAt?: string | null
}

export const TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60 // 30 days
const PBKDF2_ITERATIONS = 100_000
// Syntactically-valid PBKDF2 hash that never matches a real password. Used to
// keep login timing constant when the email is unknown, defeating user
// enumeration via response timing.
const DUMMY_PASSWORD_HASH = `pbkdf2$${PBKDF2_ITERATIONS}$${'A'.repeat(22)}$${'A'.repeat(43)}`
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_MIN_LENGTH = 8
const PREVIEW_EMAIL_UNAVAILABLE =
  'Email delivery is unavailable in this pull-request preview'

function authEmailDeliveryEnabled(env: Env): boolean {
  return env.PR_PREVIEW !== 'true'
}

// Length + letter + number only — no uppercase/special-char composition
// rules. Browser password generators must always pass (Firefox generates
// letters+digits with no specials), and NIST 800-63B favours length over
// composition anyway. Mirrored client-side in src/lib/password-policy.ts —
// keep the two in sync.
function isStrongPassword(password: string): { ok: boolean; reason?: string } {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      reason: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
    }
  }
  if (!/[A-Za-z]/.test(password)) {
    return { ok: false, reason: 'Password must contain at least one letter' }
  }
  if (!/[0-9]/.test(password)) {
    return { ok: false, reason: 'Password must contain at least one number' }
  }
  return { ok: true }
}

const encoder = new TextEncoder()

/** A JWT segment is base64url and nothing else. Same shape check the
 *  background-capability verifier already applies before decoding. */
const SEGMENT_RE = /^[A-Za-z0-9_-]+$/

// ── base64url helpers ────────────────────────────────────────────────

export function b64urlEncode(data: ArrayBuffer | Uint8Array): string {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4))
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

// ── JWT (HS256) ──────────────────────────────────────────────────────

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

export interface JwtPayload {
  sub: string
  provider: string
  iat: number
  exp: number
  v: number
  /** `authSessions.id` — absent on tokens issued before migration 0038. */
  sid?: string
}

/** Exported for the integration test that mints a pre-0038 token (no `sid`). */
export async function signJwt(
  payload: JwtPayload,
  secret: string,
): Promise<string> {
  const header = b64urlEncode(
    encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
  )
  const body = b64urlEncode(encoder.encode(JSON.stringify(payload)))
  const data = `${header}.${body}`
  const sig = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(secret),
    encoder.encode(data),
  )
  return `${data}.${b64urlEncode(sig)}`
}

async function verifyJwt(
  token: string,
  secret: string,
): Promise<JwtPayload | null> {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [header, body, sig] = parts
  // Every segment must decode before anything is verified. `b64urlDecode`
  // wraps `atob`, which THROWS on a segment that is not base64url or whose
  // length % 4 === 1 — and this call used to sit outside the try below, so a
  // malformed signature escaped as a DOMException instead of returning null.
  // `getAuth` runs on the common path for every request, so that exception
  // unwound to the top-level handler and answered 500 on EVERY endpoint,
  // including `/api/auth/me`. A client that stored such a token could never
  // recover on its own: 5xx is treated as a server hiccup and the token is
  // kept, so no 401 ever arrived to clear it. A malformed credential must be
  // indistinguishable from a wrong one — both are 401.
  if (
    !SEGMENT_RE.test(header) ||
    !SEGMENT_RE.test(body) ||
    !SEGMENT_RE.test(sig)
  )
    return null
  let valid: boolean
  try {
    valid = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret),
      b64urlDecode(sig),
      encoder.encode(`${header}.${body}`),
    )
  } catch {
    return null
  }
  if (!valid) return null
  try {
    const payload = JSON.parse(
      new TextDecoder().decode(b64urlDecode(body)),
    ) as JwtPayload
    if (typeof payload.sub !== 'string' || typeof payload.exp !== 'number')
      return null
    if (payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

/** Extract and verify the Bearer token. Returns null when absent/invalid. */
export async function getAuth(
  request: Request,
  env: Env,
): Promise<AuthUser | null> {
  if (!env.JWT_SECRET) return null
  const header = request.headers.get('Authorization')
  if (!header?.startsWith('Bearer ')) return null
  const payload = await verifyJwt(header.slice(7), env.JWT_SECRET)
  if (!payload) return null

  // Fail closed: the user must still exist, and a token whose version is below
  // the stored tokenVersion was revoked (logout, etc.). A missing `v` claim is
  // treated as version 0 so a single tokenVersion bump also revokes legacy
  // tokens.
  const user = await env.DB.prepare(
    'SELECT tokenVersion, lastActiveAt, suspendedAt, email FROM users WHERE id = ?',
  )
    .bind(payload.sub)
    .first<{
      tokenVersion: number
      lastActiveAt: string | null
      suspendedAt: string | null
      email: string | null
    }>()
  if (!user) return null
  // Check this before tokenVersion: suspension bumps that counter too, but the
  // client needs the distinct 403 to avoid silently minting a replacement
  // anonymous identity. Once restored, the old token falls through to the
  // ordinary version check and stays revoked.
  assertAccountActive(user)
  const testAccount = await managedStateForIdentity(
    env.DB,
    payload.sub,
    user.email,
  )
  assertManagedTestAccountActive(testAccount)
  if (user.tokenVersion > (payload.v ?? 0)) return null

  // Which device this is. A token minted before migration 0038 carries no
  // `sid`, and is deliberately still accepted — a hard cutover would sign
  // every singer out of an app they were using at the time. A token that DOES
  // name a session and finds no row was signed out on that device, so it fails
  // closed, exactly like a revoked tokenVersion.
  if (payload.sid !== undefined) {
    if (!(await sessionAlive(env.DB, payload.sid, payload.sub))) return null
    // Best-effort, and conditional in SQL: an idle-ish session costs one
    // write per SESSION_TOUCH_SECONDS rather than one per request, and a
    // failed touch must never fail the request that carried it.
    try {
      await touchSession(env.DB, payload.sid)
    } catch {
      // Ignore: "when we last saw this device" is best-effort.
    }
  }

  // Throttled last-active touch: at most one write per user per window (see
  // shouldTouchLastActive), so ongoing visits are tracked without multiplying
  // D1 writes. Awaited inside try/catch on purpose: a best-effort tracking
  // write must never fail auth, and — since getAuth has no ExecutionContext to
  // waitUntil() — must not be a dangling promise the runtime can cancel once
  // the response is returned.
  if (shouldTouchLastActive(user.lastActiveAt, Date.now())) {
    try {
      await env.DB.prepare('UPDATE users SET lastActiveAt = ? WHERE id = ?')
        .bind(new Date().toISOString(), payload.sub)
        .run()
    } catch {
      // Ignore: last-active tracking is best-effort.
    }
  }

  return {
    userId: payload.sub,
    provider: payload.provider,
    ...(payload.sid === undefined ? {} : { sessionId: payload.sid }),
    ...(typeof payload.iat === 'number'
      ? { issuedAt: payload.iat * 1000 }
      : {}),
    tokenVersion: payload.v ?? 0,
    isTestAccount: testAccount !== null,
    testAccountExpiresAt: testAccount?.expiresAt ?? null,
  }
}

/**
 * The SQL that lets a write happen only for a token version the account still
 * accepts, and the two values it binds: getAuth's own version check, in the
 * statement that writes.
 */
const STILL_SIGNED_IN =
  'EXISTS (SELECT 1 FROM users WHERE id = ? AND tokenVersion <= ?)'

function stillSignedIn(auth: AuthUser): [string, number] {
  return [auth.userId, auth.tokenVersion ?? 0]
}

/**
 * True only when the caller holds a session created directly (not via a
 * device-link handoff) within `windowMs`.
 */
export async function isFreshDirectSession(
  env: Env,
  auth: Pick<AuthUser, 'provider' | 'sessionId' | 'issuedAt'>,
  windowMs = 10 * 60_000,
): Promise<boolean> {
  if (auth.provider === 'device-link') return false
  if (auth.sessionId !== undefined) {
    const row = await env.DB.prepare(
      'SELECT createdAt, provider FROM authSessions WHERE id = ?',
    )
      .bind(auth.sessionId)
      .first<{ createdAt: string; provider: string | null }>()
    if (row === null || row.provider === 'device-link') return false
    const started = Date.parse(`${row.createdAt.replace(' ', 'T')}Z`)
    if (Number.isNaN(started)) return false
    return Date.now() - started < windowMs
  }
  if (auth.issuedAt === undefined || !Number.isFinite(auth.issuedAt)) {
    return false
  }
  const ageMs = Date.now() - auth.issuedAt
  return ageMs >= -30_000 && ageMs < windowMs
}

// ── Password hashing (PBKDF2-SHA256) ─────────────────────────────────

async function pbkdf2(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<ArrayBuffer> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  return crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    key,
    256,
  )
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const bits = await pbkdf2(password, salt, PBKDF2_ITERATIONS)
  return `pbkdf2$${PBKDF2_ITERATIONS}$${b64urlEncode(salt)}$${b64urlEncode(bits)}`
}

async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [scheme, iters, saltB64, hashB64] = stored.split('$')
  if (scheme !== 'pbkdf2') return false
  const bits = new Uint8Array(
    await pbkdf2(password, b64urlDecode(saltB64), Number(iters)),
  )
  const expected = b64urlDecode(hashB64)
  if (bits.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < bits.length; i++) diff |= bits[i] ^ expected[i]
  return diff === 0
}

/**
 * Constant-time string comparison for secrets (admin keys, tokens). Unlike
 * `===`, it never short-circuits on the first differing byte, so the time
 * taken does not leak how many leading bytes a guess got right. A length
 * mismatch is folded into the result rather than returned early.
 */
export function timingSafeEqual(a: string, b: string): boolean {
  const ab = encoder.encode(a)
  const bb = encoder.encode(b)
  let diff = ab.length ^ bb.length
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ (bb[i] ?? 0)
  return diff === 0
}

// ── Google ID-token verification ─────────────────────────────────────

interface GoogleClaims {
  aud: string
  sub: string
  email?: string
  email_verified?: string
  name?: string
  picture?: string
}

/**
 * Every client id we accept a token for, in order.
 *
 * One project, several clients: the web client, an iOS client and an Android
 * client each mint tokens with their OWN id in `aud`. GOOGLE_CLIENT_ID
 * remains the single value the redirect flow starts with, and the fallback
 * for an environment that has not been widened yet.
 */
export function googleClientIds(env: Env): string[] {
  const list = splitIds(env.GOOGLE_CLIENT_IDS)
  if (list.length > 0) return list
  return env.GOOGLE_CLIENT_ID ? [env.GOOGLE_CLIENT_ID] : []
}

function splitIds(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '')
}

async function verifyGoogleIdToken(
  idToken: string,
  clientIds: string[],
): Promise<GoogleClaims | null> {
  if (clientIds.length === 0) return null
  // Use the v3 tokeninfo endpoint (POST body, not query param — avoids
  // token leakage in intermediate proxy/server logs).
  const res = await fetch('https://www.googleapis.com/oauth2/v3/tokeninfo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ id_token: idToken }),
  })
  if (!res.ok) return null
  const claims = await res.json<GoogleClaims>()
  if (!clientIds.includes(claims.aud)) return null
  return claims
}

// ── User row helpers ─────────────────────────────────────────────────

function nowIso(): string {
  return new Date().toISOString()
}

async function findUserById(
  db: D1Database,
  id: string,
): Promise<UserRow | null> {
  return db
    .prepare('SELECT * FROM users WHERE id = ?')
    .bind(id)
    .first<UserRow>()
}

async function findUserByEmail(
  db: D1Database,
  email: string,
): Promise<UserRow | null> {
  return db
    .prepare('SELECT * FROM users WHERE email = ?')
    .bind(email)
    .first<UserRow>()
}

/** Marks the address proven, and keeps the day it first was. Binds the time
 *  once. An account proven before migration 0080 has no day: it keeps none,
 *  and the day it was made stands for it, or a new password would make an old
 *  account look like a new one. */
const CONFIRM_ADDRESS = `emailVerified = 1, emailVerifiedAt = CASE WHEN emailVerified = 1 THEN emailVerifiedAt ELSE COALESCE(emailVerifiedAt, ?) END`

/**
 * An inbox proved for the first time by a mailed code or a new password:
 * the account starts afresh. What goes with the statements below is every
 * session, passkey, second factor and recovery code, a television code still
 * waiting to be collected, and the Google Drive connected so far. The caller
 * writes `users` itself, in the same batch: the password differs between the
 * two, the tokenVersion bump does not.
 *
 * The confirm link doesn't come through here. Whoever finishes it is signed
 * in to the account, so there is nothing to start afresh
 * (handleConfirmVerifyEmail).
 */
async function startAfresh(
  env: Env,
  userId: string,
): Promise<D1PreparedStatement[]> {
  // Handed back to Google first, while we still hold what names it.
  await revokeAndForgetDriveToken(env, userId)
  return [
    'authSessions',
    'webauthnCredentials',
    'totpCredentials',
    'recoveryCodes',
    'deviceLinkCodes',
    'googleDriveTokens',
  ].map((table) =>
    env.DB.prepare(`DELETE FROM ${table} WHERE userId = ?`).bind(userId),
  )
}

async function createUser(
  db: D1Database,
  fields: {
    id: string
    authProvider: string
    providerId?: string
    email?: string
    emailVerified?: boolean
    passwordHash?: string
    deviceSecretHash?: string
  },
  ifAbsent = false,
): Promise<boolean> {
  const now = nowIso()
  const result = await db
    .prepare(
      `INSERT INTO users (id, createdAt, updatedAt, authProvider, providerId, email, emailVerified, passwordHash, lastLoginAt, tokenVersion, deviceSecretHash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)${ifAbsent ? ' ON CONFLICT(id) DO NOTHING' : ''}`,
    )
    .bind(
      fields.id,
      now,
      now,
      fields.authProvider,
      fields.providerId ?? null,
      fields.email ?? null,
      fields.emailVerified ? 1 : 0,
      fields.passwordHash ?? null,
      now,
      fields.deviceSecretHash ?? null,
    )
    .run()
  return (result.meta?.changes ?? 0) > 0
}

/** Create the default profile row (id == userId) if it doesn't exist. */
async function ensureProfile(
  db: D1Database,
  userId: string,
  displayName: string,
  avatarUrl?: string,
): Promise<void> {
  const now = nowIso()
  await db
    .prepare(
      `INSERT OR IGNORE INTO userProfiles (id, createdAt, updatedAt, displayName, avatarUrl, joinDate, lastPracticeDate, currentStreak)
       VALUES (?, ?, ?, ?, ?, ?, NULL, 0)`,
    )
    .bind(userId, now, now, displayName, avatarUrl ?? null, now)
    .run()
}

async function touchLogin(db: D1Database, userId: string): Promise<void> {
  await db
    .prepare('UPDATE users SET lastLoginAt = ?, updatedAt = ? WHERE id = ?')
    .bind(nowIso(), nowIso(), userId)
    .run()
}

function publicUser(
  row: UserRow,
  testAccount: ManagedTestAccountState | null = null,
): object {
  return {
    id: row.id,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    authProvider: row.authProvider,
    email: row.email,
    emailVerified: !!row.emailVerified,
    lastLoginAt: row.lastLoginAt,
    isTestAccount: testAccount !== null,
    testAccountExpiresAt: testAccount?.expiresAt ?? null,
    // Their own answer about themselves, so Settings has something to render
    // without a second request. A row read before migration 0047 applied
    // yields undefined rather than 0, hence the comparison rather than a cast.
    newsletterOptIn: row.newsletterOptIn === 1,
    practiceMailOptIn: row.practiceMailOptIn === 1,
    practiceMailPrompted:
      typeof row.practiceMailPromptedAt === 'string' &&
      row.practiceMailPromptedAt !== '',
  }
}

// ── Rate limiting ────────────────────────────────────────────────────
//
// Per-IP counters in D1 (auth_ratelimit table). Each auth endpoint has
// its own bucket. Counters auto-expire after the window passes.

const RATE_LIMITS: Record<string, { max: number; windowMs: number }> = {
  // A device mints once, ever, and then reuses the id. The per-minute cap
  // bounds a burst; the daily tier is what stops a rotating-UUID script from
  // adding 43k identity rows per IP per day, which is how the junk-user
  // population happened (analysis 2026-08-08).
  anonymous: { max: 30, windowMs: 60_000 }, // 30/min
  'anonymous-day': { max: 100, windowMs: 86_400_000 }, // 100/day
  register: { max: 5, windowMs: 300_000 }, // 5/5min
  login: { max: 10, windowMs: 300_000 }, // 10/5min
  // Per-ADDRESS, keyed by `email:<address>` rather than an IP (the limiter's
  // subject column already carries non-IP keys — see rateLimitSubject). The
  // per-IP cap above is a flood guard on a key that is not a person; this is
  // what stops a named account being guessed at from rotating addresses.
  'login-email': { max: 10, windowMs: 900_000 }, // 10/15min per address
  google: { max: 30, windowMs: 60_000 }, // 30/min
  // Sign in with Apple, budgeted like Google: one verified token per attempt,
  // and the verification itself is what stands in front of the account.
  apple: { max: 30, windowMs: 60_000 }, // 30/min
  // Apple's server-to-server notifications, and the one deliberately roomy
  // bucket here. Apple sends from a small pool of addresses, so a per-IP cap
  // is really a cap on their whole fleet, and a 429 does not drop the event
  // — it makes Apple redeliver it, which is strictly worse than answering.
  // Nothing is spent on a forgery either: the payload's signature is checked
  // before any account is touched, and an unsigned one costs a JWKS lookup
  // against a cache. The cap is here to bound a flood, not to gate.
  'apple/notifications': { max: 600, windowMs: 60_000 }, // 600/min
  // Trading a live session for a fresh token. Budgeted like login because it
  // is reached with the same kind of credential and does the same work —
  // though it proves a token first, so nothing unauthenticated gets this far.
  refresh: { max: 10, windowMs: 300_000 }, // 10/5min
  // The OAuth callback creates a user on first sign-in, so it needs its own
  // bucket: it is reached before the generic auth limiter and a real Google
  // code exchange is the only thing standing in front of it.
  'google-start': { max: 30, windowMs: 60_000 }, // 30/min per IP
  'google-callback': { max: 30, windowMs: 300_000 }, // 30/5min
  logout: { max: 30, windowMs: 60_000 }, // 30/min
  // Signing out everywhere is a deliberate, rare act; the cap only bounds a
  // loop. Listing and ending sessions is ordinary account-settings traffic.
  'logout-all': { max: 10, windowMs: 300_000 }, // 10/5min
  sessions: { max: 60, windowMs: 300_000 }, // 60/5min
  // A checkbox, not a credential: the cap only has to bound a loop. The
  // unsubscribe link is unauthenticated and reachable from anyone's inbox, so
  // it gets the tighter one — a forged token is cheap to try, and answering
  // the same way whatever happens is worth little if it can be tried a
  // million times an hour.
  'newsletter-preference': { max: 30, windowMs: 300_000 }, // 30/5min
  'newsletter-unsubscribe': { max: 20, windowMs: 300_000 }, // 20/5min
  'practice-mail-preference': { max: 30, windowMs: 300_000 }, // 30/5min
  // ONE budget shared by /2fa/verify, /2fa/enable and /2fa/disable, because
  // all three accept the same proof: attacking the weakest of them must not
  // hand out a fresh allowance. Ten is roomy for mistyping and useless
  // against a space of 10^6 codes.
  '2fa': { max: 10, windowMs: 900_000 }, // 10/15min per account
  // Starting setup writes a row and mints a secret; nobody does that often.
  '2fa-setup': { max: 20, windowMs: 3_600_000 }, // 20/h per account
  // Mailed sign-in codes. /request sends mail, so it is as tight as the other
  // mail-sending endpoints; /verify is a guess against a 10^6 space and gets
  // the roomier IP cap, because the row's own five-attempt burn is what
  // actually bounds guessing.
  'email-code/request': { max: 5, windowMs: 600_000 }, // 5/10min per IP
  'email-code-address': { max: 5, windowMs: 3_600_000 }, // 5/h per address
  // Codes that SET UP an account, per address, inside the budget above. The
  // address has no account, and an unclaimed address never becomes "taken",
  // so this is the one mail a stranger can have sent to anybody over and
  // over. A real new singer needs one code, two at most.
  'email-code-sign-up': { max: 2, windowMs: 3_600_000 }, // 2/h per address
  'email-code/verify': { max: 30, windowMs: 900_000 }, // 30/15min per IP
  // Passkeys. Adding and removing one is ordinary settings traffic; the
  // sign-in ceremony is not, and its two halves are budgeted apart. Conditional
  // UI fires one /login/options per sign-in screen LOAD, so an office behind a
  // single address burns those with nobody having clicked anything — which is
  // why it gets far more room than the verify that follows a real gesture.
  passkey: { max: 30, windowMs: 300_000 }, // 30/5min per account
  'passkey-sudo': { max: 10, windowMs: 900_000 }, // 10/15min per account
  'passkey-options': { max: 120, windowMs: 300_000 }, // 120/5min per IP
  'passkey-verify': { max: 20, windowMs: 300_000 }, // 20/5min per IP
  // Email-verification: the confirm link is a cheap GET; resend actually
  // sends mail, so it gets the tightest budget.
  'verify-email': { max: 30, windowMs: 60_000 }, // 30/min
  'resend-verification': { max: 3, windowMs: 600_000 }, // 3/10min per IP
  'resend-email': { max: 5, windowMs: 3_600_000 }, // 5/h per address
  // Account erasure is irreversible and needs a valid token anyway; the cap
  // just bounds a scripted sweep against harvested tokens.
  'delete-account': { max: 5, windowMs: 600_000 }, // 5/10min
  // Password reset: forgot-password sends mail (tight, like resend); the
  // per-ADDRESS cap (keyed by email, not IP — see handleForgotPassword)
  // stops inbox-bombing from rotating IPs. reset-password covers the cheap
  // GET probe + the POST that consumes the token.
  'forgot-password': { max: 3, windowMs: 600_000 }, // 3/10min per IP
  'forgot-email': { max: 3, windowMs: 3_600_000 }, // 3/h per address
  'reset-password': { max: 10, windowMs: 300_000 }, // 10/5min
  // Generic cap for CRUD mutations (POST/PATCH/DELETE), enforced by index.ts,
  // keyed per USER when the caller is authenticated and per IP otherwise —
  // see rateLimitSubject. Generous for normal use (session saves, settings,
  // follows) but bounds scripted spam / unbounded row creation. Tunable.
  'crud-write': { max: 120, windowMs: 60_000 }, // 120/min
  // Achievement persistence gets its own bucket so a grant burst cannot eat
  // the budget a session save needs. One flush writes every changed row in a
  // single request (POST /api/userAchievements/bulk), so 60/min is far more
  // than the client can legitimately produce — it is a runaway-loop backstop,
  // not a throttle anyone should ever meet.
  'achievement-write': { max: 60, windowMs: 60_000 },
  // Anonymous Voice Mirror funnel beacons: a full run emits ~10 events, so
  // 60/min per IP is roomy for humans and cheap to spam-bound. The lesson
  // pages' answers share the route but not this table: their limiter is the
  // LESSON_EVENT_LIMIT binding (handleMirrorEvent), so they keep no address.
  'mirror-event': { max: 60, windowMs: 60_000 },
  // A room host normally mints once when selecting premium art. Thirty per
  // minute leaves room for reconnects and development while bounding the
  // entitlement query + cross-Worker Durable Object proof behind each mint.
  'background-capability': { max: 30, windowMs: 60_000 },
  // Protected images are browser-cached, so normal clients make only a few
  // reads. Keep enough headroom for a 12-singer room behind one NAT while
  // bounding replay of a guest bearer token or a runaway supporter client.
  'background-read': { max: 120, windowMs: 60_000 },
  // The leaderboard is public and each read is a multi-table aggregate over
  // sessionRecords — the most expensive query an unauthenticated caller can
  // reach. A visitor flicking between five categories and two periods makes a
  // handful of reads; 60/min leaves room for that and for a shared address.
  leaderboard: { max: 60, windowMs: 60_000 },
  // Paid UVR dispatch: the client runs one song at a time, so three starts in
  // one minute leaves ample room for retries while stopping a loop or multiple
  // tabs from rapidly burning GPU spend. The sustained cap mirrors the
  // 15-song upload queue and bounds any one account to one full batch/hour.
  // Friend-code redemption: generous for a human typing a code, tight enough
  // that nobody scripts their way through the code space.
  'friend-redeem': { max: 20, windowMs: 300_000 },
  // Minting is one UPDATE the first time and a pure read after, but it IS a
  // write behind a GET — cap it so a scripted loop can't spam profile writes.
  'friend-code': { max: 10, windowMs: 300_000 },
  // A report mails the owner, so it is bounded per hour, not per minute; a
  // singer reporting a board's worth of names needs a handful, not a stream.
  'content-report': { max: 10, windowMs: 3_600_000 },
  // Blocking and unblocking, together: enough to tidy a board, not to churn
  // the friend graph (a block deletes follows).
  'user-block': { max: 30, windowMs: 3_600_000 },
  'uvr-process-burst': { max: 3, windowMs: 60_000 },
  'uvr-process-hour': { max: 15, windowMs: 3_600_000 },
  // Every checkout or portal open is an outbound Stripe API call that creates
  // a session object on their side, so an unbounded loop is a bill and a
  // dashboard full of abandoned sessions — not just load on us. A buyer who
  // changes their mind and comes back needs a handful; ten in five minutes is
  // past any real hesitation.
  'billing-checkout': { max: 10, windowMs: 300_000 },
  // Promo code redemptions: bound guessing loops per account.
  'promo-redeem': { max: 10, windowMs: 300_000 },
  // Withdrawal statements (withdrawal.ts): each one may ask Stripe for a
  // refund. A buyer sends one per pack; ten in five minutes is a loop.
  'billing-withdrawal': { max: 10, windowMs: 300_000 },
  // Play review access (review-access.ts). A reviewer types one code once;
  // an anonymous identity is free to mint, so the address has a cap of its
  // own as well as the account.
  'review-access': { max: 5, windowMs: 3_600_000 }, // 5/h per account
  'review-access-ip': { max: 20, windowMs: 3_600_000 }, // 20/h per address
  // Asking RevenueCat whether it holds a subscription this server has not
  // heard of (revenuecat-check.ts). The app asks once per purchase or
  // restore that is slow to arrive; each ask is a call on the project's own
  // budget at RevenueCat (480 a minute, shared by everybody).
  'store-check': { max: 6, windowMs: 600_000 }, // 6/10min per user
  // Device linking. The caps here bound load, not guessing: a poll must
  // present the poll token as well as the code, and 32^8 codes paired with a
  // 43-character secret is not a space anybody walks. Start mints a row, so
  // it is the tight one. Poll is the loose one by necessity — a five-minute
  // code polled every two seconds is 150 requests from one television, and a
  // living room with two of them behind one address must not 429 halfway
  // through somebody signing in.
  'device/start': { max: 10, windowMs: 300_000 }, // 10/5min
  'device/poll': { max: 400, windowMs: 300_000 }, // 400/5min
  'device/approve': { max: 20, windowMs: 300_000 }, // 20/5min
  'device-pending': { max: 60, windowMs: 300_000 }, // 60/5min
  // Refused admin request log writes (worker-diagnostics.ts): bound D1 growth
  // per client prefix and globally across 15-minute windows, with a dedicated
  // bucket for strict-mode static key refusals so noise cannot starve them.
  'admin-log-ip': { max: 10, windowMs: 900_000 }, // 10/15min per prefix
  'admin-log-global': { max: 100, windowMs: 900_000 }, // 100/15min global
  'admin-log-strict': { max: 20, windowMs: 900_000 }, // 20/15min per prefix
}

/** The longest window above. A row whose window started earlier than this
 *  is dead: its next hit resets it. The retention sweep never deletes a row
 *  younger than this (funnel-retention.ts). */
export const LONGEST_RATE_LIMIT_WINDOW_MS = Math.max(
  ...Object.values(RATE_LIMITS).map((limit) => limit.windowMs),
)

/**
 * Which bucket a request's writes count against.
 *
 * Keying purely by IP punishes shared connections, and our audience is full of
 * them: a choir rehearsal room, a school music lab, a household. At roughly
 * eleven writes per finished run, a 120/min cap is ten runs a minute for the
 * WHOLE building — thirty singers get four runs a minute between them, and the
 * 429s land on whoever happens to finish last. Meanwhile the one thing the cap
 * exists to stop, a scripted loop, just rotates IPs.
 *
 * An authenticated request carries a better identity than its network path, so
 * use it. The IP stays the key for anonymous callers, where it is the only
 * identity there is, and stays the key for the auth endpoints themselves —
 * you cannot bucket a login by the user it has not proven yet.
 */
export function rateLimitSubject(
  request: Request,
  auth: { userId: string } | null,
): string {
  if (auth) return `user:${auth.userId}`
  return ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
}

/**
 * The rate-limit key for a network path, bucketing IPv6 to its /64.
 *
 * A single IPv6 allocation is a whole /64 — a cloud VM, and often a home
 * connection, gets 2^64 addresses it can pick freely. Keying a limit on the
 * full address lets one such tenant mint a fresh budget per request by
 * walking its own range, which defeats every per-IP limit for anonymous
 * callers. Bucketing to the /64 ties the budget to the allocation instead.
 * IPv4 is returned unchanged (one address is one host). The result is a
 * limiter key and is never shown. It is stored: checkRateLimit keeps it in
 * auth_ratelimit, and the cron deletes those rows after
 * RETENTION_RATE_LIMIT_DAYS (funnel-retention.ts). A non-canonical form is
 * fine as long as it is stable.
 */
export function ipRateLimitKey(ip: string | null): string {
  if (ip === null || ip === '') return '127.0.0.1'
  // Strip any zone id, then only act on IPv6 (an IPv4 address has no colon).
  const addr = ip.split('%')[0]
  if (!addr.includes(':')) return addr
  // Expand a single "::" so the first four hextets are positional.
  const [headRaw, tailRaw] = addr.split('::')
  const head = headRaw === '' ? [] : headRaw.split(':')
  const tail = tailRaw === undefined || tailRaw === '' ? [] : tailRaw.split(':')
  const gap = 8 - head.length - tail.length
  const groups =
    gap > 0
      ? [...head, ...Array<string>(gap).fill('0'), ...tail]
      : [...head, ...tail]
  return `v6:${groups.slice(0, 4).join(':')}::/64`
}

export async function checkRateLimit(
  db: D1Database,
  ip: string,
  endpoint: string,
): Promise<{ allowed: boolean; retryAfter?: number }> {
  const limit = RATE_LIMITS[endpoint]
  if (!limit) return { allowed: true }

  const now = Date.now()
  // Atomic upsert: start a fresh window when the previous one has elapsed,
  // otherwise increment. Doing it in a single statement avoids the
  // read-then-write race where concurrent requests both pass the check.
  const row = await db
    .prepare(
      `INSERT INTO auth_ratelimit (ip, endpoint, count, windowStart) VALUES (?, ?, 1, ?)
       ON CONFLICT(ip, endpoint) DO UPDATE SET
         count = CASE WHEN ? - windowStart >= ? THEN 1 ELSE count + 1 END,
         windowStart = CASE WHEN ? - windowStart >= ? THEN ? ELSE windowStart END
       RETURNING count, windowStart`,
    )
    .bind(ip, endpoint, now, now, limit.windowMs, now, limit.windowMs, now)
    .first<{ count: number; windowStart: number }>()

  if (row && row.count > limit.max) {
    const retryAfter = Math.ceil(
      (limit.windowMs - (now - row.windowStart)) / 1000,
    )
    return { allowed: false, retryAfter }
  }
  return { allowed: true }
}

/**
 * Forget a bucket entirely. Call after a SUCCESSFUL sign-in.
 *
 * The limit exists to blunt credential guessing, and signing in correctly is
 * proof the credentials are right — counting it against the same budget locks
 * out the one person who cannot possibly be the attacker. `login` allows ten
 * per five minutes per IP, so one singer with a phone, a tablet and a laptop,
 * or one household behind a single address, could lock themselves out of their
 * own password. Failures still accumulate exactly as before, so a run of wrong
 * passwords is refused unchanged.
 *
 * Best-effort: a limiter that cannot forget must never break a sign-in that
 * has already succeeded.
 */
export async function clearRateLimit(
  db: D1Database,
  subject: string,
  endpoint: string,
): Promise<void> {
  try {
    await db
      .prepare('DELETE FROM auth_ratelimit WHERE ip = ? AND endpoint = ?')
      .bind(subject, endpoint)
      .run()
  } catch {
    // Ignore: the sign-in already succeeded.
  }
}

/** Undo the single request count charged to a shared bucket on a completed check. */
export async function refundRateLimitHit(
  db: D1Database,
  subject: string,
  endpoint: string,
): Promise<void> {
  try {
    await db
      .prepare(
        'UPDATE auth_ratelimit SET count = CASE WHEN count > 0 THEN count - 1 ELSE 0 END WHERE ip = ? AND endpoint = ?',
      )
      .bind(subject, endpoint)
      .run()
  } catch {
    // Ignore: the sign-in already succeeded.
  }
}

// ── Route handlers ───────────────────────────────────────────────────

type Respond = (body: object | null, init?: ResponseInit) => Response

/** What the request says about the device signing in, for the session row. */
export function sessionOrigin(request: Request): SessionOrigin {
  return {
    userAgent: request.headers.get('user-agent'),
    ip: request.headers.get('CF-Connecting-IP'),
  }
}

/**
 * Mint a token, and record the device it was minted for.
 *
 * `provider` is passed separately from `row.authProvider` because they can
 * legitimately differ: an account whose provider is 'password' may have just
 * signed in with a passkey or a mailed code, and the session list is more
 * useful when it says which.
 */
async function createSession(
  env: Env,
  row: UserRow,
  origin: SessionOrigin = {},
  provider = row.authProvider,
): Promise<string> {
  assertAccountActive(row)
  const testAccount = await managedStateForIdentity(env.DB, row.id, row.email)
  assertManagedTestAccountActive(testAccount)
  const sid = await createAuthSession(env.DB, row.id, provider, origin)
  const now = Math.floor(Date.now() / 1000)
  const token = await signJwt(
    {
      sub: row.id,
      provider,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
      v: row.tokenVersion ?? 1,
      sid,
    },
    env.JWT_SECRET as string,
  )
  await touchLogin(env.DB, row.id)
  return token
}

async function issueSession(
  env: Env,
  row: UserRow,
  respond: Respond,
  isNew = false,
  origin: SessionOrigin = {},
  provider = row.authProvider,
): Promise<Response> {
  const testAccount = await managedStateForIdentity(env.DB, row.id, row.email)
  assertManagedTestAccountActive(testAccount)
  const token = await createSession(env, row, origin, provider)
  return respond({
    token,
    userId: row.id,
    isNew,
    user: publicUser(row, testAccount),
  })
}

// ── The anonymous credential ─────────────────────────────────────────
//
// It used to be the deviceId, which is also `users.id`, which is published in
// `userProfiles` and in every leaderboard row. The public board was therefore
// a list of working credentials: replay one at /api/auth/anonymous for a
// session, or at /api/auth/register to own the row for good.
//
// The id stays public — everything references it — and a separate secret
// takes over the credential job. It arrives in a request body only, never in
// a URL or a query string, and only its SHA-256 is stored.

/** Non-empty, bounded, and shaped like something a CSPRNG produced. */
const DEVICE_SECRET_RE = /^[A-Za-z0-9_-]{22,128}$/

/**
 * SHA-256, hex. Not PBKDF2: this is 256 bits of CSPRNG output, so there is no
 * dictionary to slow an attacker down through, and the per-request cost of
 * password hashing would buy nothing.
 */
async function hashDeviceSecret(secret: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(secret))
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Decide whether `secret` may act for `row`, binding it when the account has
 * never had one.
 *
 * The NULL case is the grandfather clause. Every account created from now on
 * binds a secret at creation, so a NULL hash means the row predates this
 * change — and there is nothing to back-fill it with, since the secret only
 * ever existed on the client. Those accounts keep working from the id alone
 * exactly once, and that sign-in binds whatever secret the caller presents.
 *
 * That is trust-on-first-use, with the window it implies: an attacker who
 * replays a harvested id before its owner next opens the app binds their own
 * secret and keeps the account. The alternative was signing every existing
 * anonymous singer out of their own practice history on deploy day.
 */
export async function authorizeDeviceSecret(
  db: D1Database,
  row: Pick<UserRow, 'id' | 'deviceSecretHash'>,
  secret: string | undefined,
): Promise<boolean> {
  const presented =
    typeof secret === 'string' && DEVICE_SECRET_RE.test(secret)
      ? secret
      : undefined

  if (row.deviceSecretHash != null && row.deviceSecretHash !== '') {
    if (presented === undefined) return false
    return timingSafeEqual(
      await hashDeviceSecret(presented),
      row.deviceSecretHash,
    )
  }

  // Never bound. Take this one, if there is one — a caller that sends none is
  // an old client build, and refusing it would lock out the very accounts the
  // grandfather clause exists for.
  if (presented !== undefined) {
    await db
      .prepare(
        'UPDATE users SET deviceSecretHash = ?, updatedAt = ? WHERE id = ? AND deviceSecretHash IS NULL',
      )
      .bind(await hashDeviceSecret(presented), nowIso(), row.id)
      .run()
  }
  return true
}

/**
 * The anonymous account this caller has PROVED it may act for, or undefined.
 *
 * Every path that would absorb an anonymous account goes through here first,
 * so `resolveGoogleUser` and friends can take a deviceId at face value.
 * Undefined on a failed claim rather than an error, because both Google
 * entry points want the same recovery: sign in anyway, into a fresh account,
 * instead of absorbing a device the caller cannot show is theirs.
 */
export async function claimedDevice(
  env: Env,
  deviceId: string | undefined,
  deviceSecret: string | undefined,
): Promise<string | undefined> {
  if (deviceId === undefined || !UUID_RE.test(deviceId)) return undefined
  const anon = await findUserById(env.DB, deviceId)
  if (anon?.authProvider !== 'anonymous') return undefined
  return (await authorizeDeviceSecret(env.DB, anon, deviceSecret))
    ? deviceId
    : undefined
}

interface AuthBody {
  deviceId?: string
  /**
   * This browser's anonymous credential. Required to act on an anonymous
   * account that has bound one; see authorizeDeviceSecret.
   */
  deviceSecret?: string
  email?: string
  password?: string
  displayName?: string
  idToken?: string
  /** Password-reset token from the emailed link (reset-password). */
  token?: string
  /** The short code shown on a TV (device/poll, device/approve), or the six
   *  digits mailed for a code sign-in (email-code/verify). */
  code?: string
  /** The signed blob naming what is still owed (email-code/verify). */
  ceremony?: string
  /**
   * Asks email-code/request for a code that SETS UP an account when the
   * address has none. Only `true` counts. The native sheet sends it; the
   * web's pane does not, and keeps its old answer for an unknown address.
   */
  signUp?: boolean
  /** The secret only the device that asked for that code holds (device/poll). */
  pollToken?: string
  /** What the TV calls itself, shown to whoever approves (device/start). */
  deviceLabel?: string
  /** Where to land after the Google redirect (POST /api/auth/google/start). */
  returnTo?: string
  /** The app's nonce for that redirect, validated by parseReturnNonce. */
  nonce?: unknown
  /** Cloudflare Turnstile CAPTCHA response token (register, login, forgot-password). */
  cfTurnstileToken?: string
  /**
   * Ticked the product-updates box on the register form. Only `true` counts:
   * a missing field, a string or a number is a client that did not ask the
   * question, and consent is not somewhere to guess a default.
   */
  newsletterOptIn?: boolean
  /** The practice-week box on the register form, and the words beside it
   *  (recordSignUpPracticeMails says what counts as a yes). */
  practiceMailOptIn?: boolean
  practiceMailWords?: string
  /**
   * The newest voiceprint this sign-up will adopt, so the first mail can name
   * the singer's twin. Validated by parseVoiceprintHint, used for that one
   * mail and stored nowhere (register, email-code/verify, google, google/start).
   */
  voiceprintHint?: unknown
  /** Where the sign-up started. Only 'karaoke' counts; see parseSignupSource. */
  signupSource?: unknown
}

async function parseBody(request: Request): Promise<AuthBody | null> {
  try {
    return await request.json<AuthBody>()
  } catch {
    return null
  }
}

function defaultDisplayName(userId: string): string {
  return `Singer-${userId.slice(0, 4)}`
}

/**
 * The handle joining a board mints (src/features/challenges/board-consent.ts)
 * and the boards fall back to: six characters of the id where
 * `defaultDisplayName` takes four. Also a name nobody chose.
 */
function boardDisplayName(userId: string): string {
  return `Singer-${userId.slice(0, 6)}`
}

/**
 * Replace a default handle with a provider's name, and nothing else: either
 * the `defaultDisplayName` the profile was created with or the
 * `boardDisplayName` a board gave it. A name the singer chose is theirs,
 * including one chosen while still anonymous.
 */
async function replaceDefaultHandle(
  db: D1Database,
  userId: string,
  name: string | null | undefined,
): Promise<void> {
  // A provider's name the filter refuses leaves the default handle in place.
  const fit = providerName(name)
  if (fit === null) return
  await db
    .prepare(
      'UPDATE userProfiles SET displayName = ?, updatedAt = ? WHERE id = ? AND displayName IN (?, ?)',
    )
    .bind(
      fit,
      nowIso(),
      userId,
      defaultDisplayName(userId),
      boardDisplayName(userId),
    )
    .run()
}

/**
 * `replaceDefaultHandle` for an existing account, and only with Apple's name.
 * Apple sends the name once, at the first authorization and with the singer's
 * consent in its own sheet, so a sign-in that carries one may be the only
 * chance to keep it. Not Google: its name comes with every sign-in, and a
 * Google singer who kept the default handle has not asked to be renamed.
 */
async function fillDefaultDisplayName(
  db: D1Database,
  userId: string,
  identity: FederatedIdentity,
): Promise<void> {
  if (identity.provider !== 'apple') return
  await replaceDefaultHandle(db, userId, identity.name)
}

/**
 * Record Apple's `sub` on the account an Apple sign-in reached, in the column
 * Apple's notifications look it up by (apple-routes.ts) and step 1 of
 * `resolveFederatedUser` matches. `providerId` is not enough: it keeps
 * whichever provider linked the account first, so an account Google linked
 * first holds Google's id there.
 *
 * OR IGNORE is a guard no sign-in should need: step 1 matches appleSub, so
 * each write goes either to the account step 1 found or to one chosen after
 * step 1 found none holding the id. Should two accounts still meet on the
 * UNIQUE index, the one holding the id keeps it and the sign-in succeeds
 * rather than failing with a 500.
 */
async function recordAppleSub(
  db: D1Database,
  userId: string,
  identity: FederatedIdentity,
): Promise<void> {
  if (identity.provider !== 'apple') return
  await db
    .prepare('UPDATE OR IGNORE users SET appleSub = ? WHERE id = ?')
    .bind(identity.sub, userId)
    .run()
}

/**
 * What a new account's first mail may say, gathered where the sign-up
 * arrived: the app it came from, and what the sign-up's hint claimed (see
 * signup-hint.ts). Exported for apple-routes.ts.
 */
export interface SignupMail {
  /** The app the sign-up came from. The mail's links go back there. */
  appOrigin: string
  voiceprint: SignupVoiceprint | null
  signupSource: SignupSource | null
}

/** The first mail's context, from a sign-up request and its body. */
export function signupMail(
  request: Request,
  env: Env,
  body: { voiceprintHint?: unknown; signupSource?: unknown },
): SignupMail {
  return {
    appOrigin: requestAppOrigin(request, env),
    voiceprint: parseVoiceprintHint(body.voiceprintHint),
    signupSource: parseSignupSource(body.signupSource),
  }
}

/**
 * The app a request came from when it is one of ours, otherwise this
 * environment's own: a dev sign-up's mail links back to dev, and an origin off
 * the allowlist never ends up in a mailed link.
 */
function requestAppOrigin(request: Request, env: Env): string {
  const origin = request.headers.get('Origin') ?? ''
  return isAllowedReturnTo(origin, env)
    ? new URL(origin).origin
    : fallbackAppOrigin(env)
}

/**
 * Links follow the app; pictures need a host the reader's mail app can reach.
 * A sign-up made on localhost gets this environment's deployed pictures. The
 * sender in the footer is this environment's PUBLIC_COMPANY_* vars. Every
 * branded mail takes its origins from here; the owner's plain alerts read the
 * same sender themselves (sendOwnerAlert in email.ts).
 */
export function mailOrigins(appOrigin: string, env: Env): MailOrigins {
  const { hostname, protocol } = new URL(appOrigin)
  const local =
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]'
  return {
    appOrigin,
    assetOrigin:
      protocol === 'https:' && !local ? appOrigin : fallbackAppOrigin(env),
    sender: mailSender(env),
  }
}

// Fire the account welcome email — best-effort, never blocks or fails signup.
// Skipped in PR previews, when Resend is unconfigured or when the account has
// no email (anonymous).
async function sendWelcomeEmail(
  env: Env,
  to: string | null | undefined,
  mail: SignupMail,
): Promise<void> {
  if (!authEmailDeliveryEnabled(env) || !env.RESEND_API_KEY || !to) return
  try {
    await sendWelcomeMail(
      { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
      to,
      {
        ...mailOrigins(mail.appOrigin, env),
        voiceprint: mail.voiceprint,
        signupSource: mail.signupSource,
      },
    )
  } catch (err) {
    console.error(`[auth] welcome email failed (non-fatal): ${String(err)}`)
  }
}

// ── Email verification (password signups) ────────────────────────────
//
// Password accounts start with emailVerified = 0; the confirm link flips it.
// Soft gate by design: the account works immediately, the app just shows a
// "confirm your email" banner until the link is clicked. (Google accounts
// arrive with Google's own email_verified claim instead.)

const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours

async function sha256b64url(s: string): Promise<string> {
  return b64urlEncode(await crypto.subtle.digest('SHA-256', encoder.encode(s)))
}

/**
 * Mint a single-use verification token and store only its SHA-256. Returns
 * the raw token for the link and the hash it is stored under. Any older link
 * for the user keeps working: superseding it is the caller's decision.
 * Exported for confirm-reminders.ts, which supersedes only once the provider
 * has accepted the mail, so a refused send leaves the account as it was.
 */
export async function mintEmailVerification(
  db: D1Database,
  userId: string,
  email: string,
  ttlMs: number,
): Promise<{ token: string; tokenHash: string }> {
  const token = b64urlEncode(crypto.getRandomValues(new Uint8Array(32)))
  const tokenHash = await sha256b64url(token)
  await db
    .prepare(
      'INSERT INTO emailVerifications (tokenHash, userId, email, createdAt, expiresAt) VALUES (?, ?, ?, ?, ?)',
    )
    .bind(
      tokenHash,
      userId,
      email,
      nowIso(),
      new Date(Date.now() + ttlMs).toISOString(),
    )
    .run()
  return { token, tokenHash }
}

/** Mint a single-use verification token (superseding any older ones for the
 *  user) and store only its SHA-256. Returns the raw token for the link. */
async function createEmailVerification(
  db: D1Database,
  userId: string,
  email: string,
): Promise<string> {
  await db
    .prepare('DELETE FROM emailVerifications WHERE userId = ?')
    .bind(userId)
    .run()
  const { token } = await mintEmailVerification(
    db,
    userId,
    email,
    VERIFY_TOKEN_TTL_MS,
  )
  return token
}

// Fire the confirm-your-email message (doubles as the welcome for password
// signups) — best-effort, never blocks or fails signup. PR previews skip both
// token minting and delivery. Elsewhere, the link routes through this worker
// and bounces back to the app origin the signup came from (validated against
// the allowed origins; prod app as fallback).
async function sendVerificationEmail(
  request: Request,
  env: Env,
  userId: string,
  email: string,
  mail: SignupMail,
): Promise<void> {
  if (!authEmailDeliveryEnabled(env) || !env.RESEND_API_KEY) return
  try {
    const token = await createEmailVerification(env.DB, userId, email)
    const verifyUrl =
      `${new URL(request.url).origin}/api/auth/verify-email` +
      `?token=${encodeURIComponent(token)}&returnTo=${encodeURIComponent(mail.appOrigin)}`
    await sendConfirmMail(
      { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
      email,
      {
        ...mailOrigins(mail.appOrigin, env),
        verifyUrl,
        voiceprint: mail.voiceprint,
        ttlHours: VERIFY_TOKEN_TTL_MS / (60 * 60 * 1000),
      },
    )
  } catch (err) {
    console.error(
      `[auth] verification email failed (non-fatal): ${String(err)}`,
    )
  }
}

// ── Password reset (forgot-password flow) ────────────────────────────
//
// Mirrors the email-verification token lifecycle: 256-bit token, only its
// SHA-256 stored, one outstanding link per user, single-use, expiry checked
// at consume time. The link opens the app's #/reset-password form (unlike
// verify-email there's nothing to confirm by GET alone — the user must type
// a new password), and completing it revokes every existing session.

const RESET_TOKEN_TTL_MS = 2 * 60 * 60 * 1000 // 2 hours

// One message for every dead-token case (unknown, already used, expired,
// email since changed) — distinguishing them would let an attacker probe
// token state.
const RESET_LINK_DEAD = 'This reset link is invalid or has expired'

/** Mint a single-use reset token (superseding any older ones for the user)
 *  and store only its SHA-256. Returns the raw token for the link. */
async function createPasswordReset(
  db: D1Database,
  userId: string,
  email: string,
): Promise<string> {
  const token = b64urlEncode(crypto.getRandomValues(new Uint8Array(32)))
  const tokenHash = await sha256b64url(token)
  await db
    .prepare('DELETE FROM passwordResets WHERE userId = ?')
    .bind(userId)
    .run()
  await db
    .prepare(
      'INSERT INTO passwordResets (tokenHash, userId, email, createdAt, expiresAt) VALUES (?, ?, ?, ?, ?)',
    )
    .bind(
      tokenHash,
      userId,
      email,
      nowIso(),
      new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString(),
    )
    .run()
  return token
}

// Mint a token and email the reset link — best-effort, callers never let a
// mail failure change the (deliberately uniform) forgot-password response.
// The link points at the app origin the request came from (validated, prod
// fallback), so dev resets stay on dev. PR previews skip token minting and
// delivery. With Resend unconfigured (local wrangler) the link is logged
// instead so the flow stays testable.
async function sendPasswordResetEmail(
  request: Request,
  env: Env,
  user: UserRow,
): Promise<void> {
  if (!authEmailDeliveryEnabled(env) || !user.email) return
  try {
    const token = await createPasswordReset(env.DB, user.id, user.email)
    const requestOrigin = request.headers.get('Origin') ?? ''
    const returnTo = isAllowedReturnTo(requestOrigin, env)
      ? requestOrigin
      : fallbackAppOrigin(env)
    const resetUrl = `${returnTo}/#/reset-password?token=${encodeURIComponent(token)}`
    if (!env.RESEND_API_KEY) {
      console.log(
        `[auth] reset link (email skipped, no RESEND_API_KEY): ${resetUrl}`,
      )
      return
    }
    const profile = await env.DB.prepare(
      'SELECT displayName FROM userProfiles WHERE id = ?',
    )
      .bind(user.id)
      .first<{ displayName: string | null }>()
    await sendPasswordReset(
      { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
      user.email,
      {
        ...mailOrigins(returnTo, env),
        displayName: profile?.displayName,
        resetUrl,
        ttlHours: RESET_TOKEN_TTL_MS / 3_600_000,
      },
    )
  } catch (err) {
    console.error(
      `[auth] password-reset email failed (non-fatal): ${String(err)}`,
    )
  }
}

/** POST /api/auth/forgot-password { email } — always { ok: true } in an
 *  email-capable environment (except malformed input), so the response never
 *  reveals whether the address has an account. PR previews uniformly return
 *  503 because external email delivery is deliberately unavailable. */
async function handleForgotPassword(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
  ctx?: ExecutionContext,
): Promise<Response> {
  const email = body.email?.trim().toLowerCase()
  if (!email || !EMAIL_RE.test(email)) {
    return respond({ error: 'Valid email required' }, { status: 400 })
  }
  if (isManagedTestEmail(email)) {
    return respond({ error: 'Email address is reserved' }, { status: 400 })
  }
  // PR previews intentionally use Cloudflare's public always-pass Turnstile
  // credentials. Answer uniformly before looking up the address, minting a
  // token or touching Resend: the preview remains useful for registration
  // and login without becoming a public email relay or an account oracle.
  if (!authEmailDeliveryEnabled(env)) {
    return respond({ error: PREVIEW_EMAIL_UNAVAILABLE }, { status: 503 })
  }
  // Per-address cap on top of the per-IP one (rotating IPs must not be able
  // to bomb one inbox). Applied silently — a visible 429 here would reveal
  // that the address exists.
  const emailRl = await checkRateLimit(env.DB, email, 'forgot-email')
  if (emailRl.allowed) {
    const user = await findUserByEmail(env.DB, email)
    if (user) {
      // Mint + send AFTER the response: run inline, the Resend round-trip
      // makes a known address answer hundreds of ms slower than an unknown
      // one — a timing oracle that defeats the uniform { ok: true } body.
      const work = sendPasswordResetEmail(request, env, user)
      if (typeof ctx?.waitUntil === 'function') ctx.waitUntil(work)
      else await work // tests / non-CF runtimes
    }
  }
  return respond({ ok: true })
}

/** GET /api/auth/reset-password?token= — non-consuming validity probe, so
 *  the reset form can show "link expired" before the user types anything. */
async function handleResetPasswordCheck(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const token = new URL(request.url).searchParams.get('token') ?? ''
  if (token === '') return respond({ valid: false })
  const tokenHash = await sha256b64url(token)
  const row = await env.DB.prepare(
    'SELECT userId, email, expiresAt FROM passwordResets WHERE tokenHash = ?',
  )
    .bind(tokenHash)
    .first<{ userId: string; email: string; expiresAt: string }>()
  if (!row || Date.parse(row.expiresAt) < Date.now()) {
    return respond({ valid: false })
  }
  const user = await findUserById(env.DB, row.userId)
  const valid =
    user != null && user.email?.toLowerCase() === row.email.toLowerCase()
  return respond({ valid })
}

/** POST /api/auth/reset-password { token, password } — consume the token and
 *  set the new password. No auto-login: the tokenVersion bump revokes every
 *  session, and the user signs in fresh with the password they just chose. */
async function handleResetPassword(
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  if (!body.token || !body.password) {
    return respond({ error: 'Token and password required' }, { status: 400 })
  }
  const pwdCheck = isStrongPassword(body.password)
  if (!pwdCheck.ok) {
    return respond({ error: pwdCheck.reason }, { status: 400 })
  }
  const tokenHash = await sha256b64url(body.token)
  // Consume atomically: the DELETE both fetches and burns the row, so two
  // concurrent requests bearing the same token cannot both pass a separate
  // SELECT before either deletes. Input validation above never touches the
  // row, so a weak password does not cost the user their link.
  const row = await env.DB.prepare(
    'DELETE FROM passwordResets WHERE tokenHash = ? RETURNING userId, email, expiresAt',
  )
    .bind(tokenHash)
    .first<{ userId: string; email: string; expiresAt: string }>()
  if (!row) return respond({ error: RESET_LINK_DEAD }, { status: 400 })
  if (Date.parse(row.expiresAt) < Date.now()) {
    return respond({ error: RESET_LINK_DEAD }, { status: 400 })
  }
  const user = await findUserById(env.DB, row.userId)
  // The address must still be the one the token was minted for.
  if (!user || user.email?.toLowerCase() !== row.email.toLowerCase()) {
    return respond({ error: RESET_LINK_DEAD }, { status: 400 })
  }
  const passwordHash = await hashPassword(body.password)
  // Set the password, mark the address verified (they just proved control of
  // it), and bump tokenVersion + clear authSessions so every previously issued
  // session is revoked. An address proved here for the first time starts the
  // account afresh (startAfresh).
  const now = nowIso()
  const ended =
    user.emailVerified !== 1
      ? await startAfresh(env, user.id)
      : // A television code approved with the old password goes with the
        // sessions.
        ['authSessions', 'deviceLinkCodes'].map((table) =>
          env.DB.prepare(`DELETE FROM ${table} WHERE userId = ?`).bind(user.id),
        )
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET passwordHash = ?, ${CONFIRM_ADDRESS}, tokenVersion = tokenVersion + 1, updatedAt = ? WHERE id = ?`,
    ).bind(passwordHash, now, now, user.id),
    ...ended,
  ])
  if (user.emailVerified !== 1) await claimLaunchGift(env, user.id)
  return respond({ ok: true })
}

async function handleAnonymous(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  // The deviceId IS the idempotency key: the same device must resolve to the
  // same identity forever. Inventing one server-side when the caller sends
  // none looks harmless and is the opposite — every such call mints a row
  // nothing can ever sign back into, which is exactly the junk population
  // (analysis 2026-08-08). Our client always sends getUserId(); a caller that
  // does not gets told to, not given a throwaway account.
  const id = body.deviceId
  if (!id || !UUID_RE.test(id)) {
    return respond({ error: 'A deviceId (UUID) is required' }, { status: 400 })
  }
  let existing = await findUserById(env.DB, id)
  let created = false
  if (!existing) {
    created = await createUser(
      env.DB,
      {
        id,
        authProvider: 'anonymous',
        // A new account always binds one, which is what makes a NULL hash mean
        // "predates this change" rather than "chose not to".
        deviceSecretHash: DEVICE_SECRET_RE.test(body.deviceSecret ?? '')
          ? await hashDeviceSecret(body.deviceSecret as string)
          : undefined,
      },
      true,
    )
    if (created) await ensureProfile(env.DB, id, defaultDisplayName(id))
    // Either creator can race an upgrade or erasure before this reread, so
    // both must pass the same current-account checks as a returning call.
    existing = await findUserById(env.DB, id)
  }
  if (existing === null) {
    return respond(answer('login_required'), { status: 403 })
  }
  assertAccountActive(existing)
  // Upgraded accounts must log in with their real method instead.
  if (existing.authProvider !== 'anonymous') {
    return respond(answer('login_required'), { status: 403 })
  }
  // The id alone is not a credential — it is printed on the leaderboard.
  if (!(await authorizeDeviceSecret(env.DB, existing, body.deviceSecret))) {
    return respond(answer('login_required'), { status: 403 })
  }
  return issueSession(env, existing, respond, created, sessionOrigin(request))
}

/**
 * Turn this device's anonymous account into a password account, in place.
 *
 * In place, rather than a fresh row plus a data migration, so every
 * sessionRecord, share and follow stays attached to the same userId — which is
 * also exactly why it needs proof: the id it keys on is published, and before
 * `authorizeDeviceSecret` this branch handed a stranger's whole history to
 * whoever asked, with the owner locked out afterwards.
 *
 * Returns null when there is nothing to upgrade, so the caller falls through
 * to creating a brand-new account.
 */
async function upgradeAnonymousToPassword(
  request: Request,
  body: AuthBody,
  email: string,
  passwordHash: string,
  env: Env,
  respond: Respond,
): Promise<Response | null> {
  if (!body.deviceId || !UUID_RE.test(body.deviceId)) return null
  const anon = await findUserById(env.DB, body.deviceId)
  if (!anon || anon.authProvider !== 'anonymous') return null

  assertAccountActive(anon)
  if (!(await authorizeDeviceSecret(env.DB, anon, body.deviceSecret))) {
    return respond(
      { error: 'That device belongs to another account' },
      { status: 403 },
    )
  }

  // Guarded like accountForSignUpCode: a concurrent sign-up (a double tap)
  // may have upgraded this row since the read above.
  let changes: number
  try {
    const upgraded = await env.DB.prepare(
      `UPDATE users SET authProvider = 'password', email = ?, passwordHash = ?, tokenVersion = tokenVersion + 1, updatedAt = ? WHERE id = ? AND authProvider = 'anonymous'`,
    )
      .bind(email, passwordHash, nowIso(), anon.id)
      .run()
    changes = upgraded.meta.changes ?? 0
  } catch (err) {
    // users.email is UNIQUE; another sign-up took the address since the check.
    if ((await findUserByEmail(env.DB, email)) !== null) {
      return respond({ error: 'Email already registered' }, { status: 409 })
    }
    throw err
  }
  if (changes !== 1) return null
  // The anonymous user's profile already exists with a default "Singer-XXXX"
  // name, so ensureProfile's INSERT OR IGNORE won't apply the chosen name —
  // update it explicitly when one was provided.
  const chosenName = body.displayName?.trim()
  if (chosenName) {
    await env.DB.prepare(
      `UPDATE userProfiles SET displayName = ?, updatedAt = ? WHERE id = ?`,
    )
      .bind(chosenName, nowIso(), anon.id)
      .run()
  }
  if (body.newsletterOptIn === true) {
    await setNewsletterConsent(env.DB, anon.id, true, 'signup')
  }
  await recordSignUpPracticeMails(env.DB, anon.id, body)
  const row = (await findUserById(env.DB, anon.id)) as UserRow
  await sendVerificationEmail(
    request,
    env,
    anon.id,
    email,
    signupMail(request, env, body),
  )
  // Upgrading an anonymous device to a password account creates a real
  // account: report isNew so the client's signup funnel event fires.
  return issueSession(env, row, respond, true, sessionOrigin(request))
}

async function handleRegister(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const email = body.email?.trim().toLowerCase()
  if (!email || !EMAIL_RE.test(email)) {
    return respond({ error: 'Valid email required' }, { status: 400 })
  }
  if (isManagedTestEmail(email)) {
    return respond({ error: 'Email address is reserved' }, { status: 400 })
  }
  if (!body.password) {
    return respond({ error: 'Password required' }, { status: 400 })
  }
  const pwdCheck = isStrongPassword(body.password)
  if (!pwdCheck.ok) {
    return respond({ error: pwdCheck.reason }, { status: 400 })
  }
  // The name the singer typed on our own form, so it is refused here rather
  // than replaced: they can choose another (name-filter.ts).
  const typedName = body.displayName?.trim()
  if (typedName && nameProblem(typedName, { max: DISPLAY_NAME_MAX }) !== null) {
    return respond(
      { error: 'Choose another display name', code: 'display_name_refused' },
      { status: 400 },
    )
  }
  if (await findUserByEmail(env.DB, email)) {
    return respond({ error: 'Email already registered' }, { status: 409 })
  }

  const passwordHash = await hashPassword(body.password)

  const upgraded = await upgradeAnonymousToPassword(
    request,
    body,
    email,
    passwordHash,
    env,
    respond,
  )
  if (upgraded) return upgraded

  const id = crypto.randomUUID()
  try {
    await createUser(env.DB, {
      id,
      authProvider: 'password',
      email,
      passwordHash,
    })
  } catch (err) {
    // users.email is UNIQUE: a sign-up that took the address between the
    // check above and the write (a double tap) lands here.
    if ((await findUserByEmail(env.DB, email)) !== null) {
      return respond({ error: 'Email already registered' }, { status: 409 })
    }
    throw err
  }
  await ensureProfile(
    env.DB,
    id,
    body.displayName?.trim() || defaultDisplayName(id),
  )
  if (body.newsletterOptIn === true) {
    await setNewsletterConsent(env.DB, id, true, 'signup')
  }
  await recordSignUpPracticeMails(env.DB, id, body)
  const row = (await findUserById(env.DB, id)) as UserRow
  await sendVerificationEmail(
    request,
    env,
    id,
    email,
    signupMail(request, env, body),
  )
  return issueSession(env, row, respond, true, sessionOrigin(request))
}

async function handleLogin(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const email = body.email?.trim().toLowerCase()
  if (!email || !body.password) {
    return respond({ error: 'Email and password required' }, { status: 400 })
  }
  // Per-account throttle, on top of the per-IP one the router already applied.
  // An IP is not a person — a household, a school music lab and an entire
  // mobile carrier behind CGNAT all share one — so the IP cap is a flood guard
  // and this is the limit that actually stops guessing at a named account from
  // rotating addresses.
  const emailSubject = `email:${email}`
  const emailRl = await checkRateLimit(env.DB, emailSubject, 'login-email')
  if (!emailRl.allowed) return tooMany(respond, emailRl)

  const row = await findUserByEmail(env.DB, email)
  // Always run a PBKDF2 verification — even when the user/hash is absent — so
  // the response time doesn't reveal whether the email is registered.
  const ok = await verifyPassword(
    body.password,
    row?.passwordHash ?? DUMMY_PASSWORD_HASH,
  )
  if (!row?.passwordHash || !ok) {
    return respond(answer('credentials_invalid'), { status: 401 })
  }
  // Refund the single request count on the shared address counter and clear
  // the account's own email counter.
  const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
  await Promise.all([
    refundRateLimitHit(env.DB, ip, 'login'),
    clearRateLimit(env.DB, emailSubject, 'login-email'),
  ])
  const challenge = await twofaChallenge(env, row.id, 'password')
  if (challenge !== null) return respond(challenge)
  return issueSession(env, row, respond, false, sessionOrigin(request))
}

// ── Sign in with a mailed code ───────────────────────────────────────
//
// The password-free path. Two requests: /request mails six digits and hands
// back a ceremony token naming the row it wrote; /verify trades that token
// plus the digits for a session.
//
// The uniform response is the whole design. A stranger who fires /request at
// somebody else's address gets the same `{ ok: true, ceremony }` as the owner
// would — a token addressing a code they will never read, on a row they cannot
// reach through any other endpoint. Nothing about the answer says whether the
// address has an account.

/** Mail the code. Best-effort, and the code itself is never logged. */
async function sendLoginCodeEmail(
  env: Env,
  user: UserRow,
  code: string,
  appOrigin: string,
): Promise<void> {
  if (!user.email) return
  try {
    if (!env.RESEND_API_KEY) {
      // Local wrangler has no Resend key, and a flow nobody can complete is a
      // flow nobody tests. The code is already only good for ten minutes on
      // one row, and this branch cannot run in an environment that mails.
      console.log(
        `[auth] sign-in code (email skipped, no RESEND_API_KEY): ${code}`,
      )
      return
    }
    const profile = await env.DB.prepare(
      'SELECT displayName FROM userProfiles WHERE id = ?',
    )
      .bind(user.id)
      .first<{ displayName: string | null }>()
    await sendLoginCode(
      { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
      user.email,
      {
        ...mailOrigins(appOrigin, env),
        displayName: profile?.displayName,
        code,
        ttlMinutes: LOGIN_CODE_TTL_MS / 60_000,
      },
    )
  } catch (err) {
    console.error(
      `[auth] sign-in code email failed (non-fatal): ${String(err)}`,
    )
  }
}

/**
 * Mail a sign-up code to an address with no account. Best-effort, and the
 * same local affordance as sendLoginCodeEmail: with no Resend key the code is
 * logged, so the flow can be walked through end to end on a laptop.
 */
async function sendSignUpCodeEmail(
  env: Env,
  email: string,
  code: string,
  appOrigin: string,
): Promise<void> {
  try {
    if (!env.RESEND_API_KEY) {
      console.log(
        `[auth] sign-up code (email skipped, no RESEND_API_KEY): ${code}`,
      )
      return
    }
    await sendSignUpCode(
      { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
      email,
      {
        ...mailOrigins(appOrigin, env),
        code,
        ttlMinutes: LOGIN_CODE_TTL_MS / 60_000,
      },
    )
  } catch (err) {
    console.error(
      `[auth] sign-up code email failed (non-fatal): ${String(err)}`,
    )
  }
}

/**
 * POST /api/auth/email-code/request { email, signUp? } → { ok: true, ceremony }
 *
 * Answers identically whether or not the address has an account. The unknown
 * branch still generates a code and still hashes it, so the two paths differ by
 * one INSERT rather than by any measurable work; the ceremony it signs names
 * row 0, which AUTOINCREMENT can never produce.
 *
 * With `signUp: true` (the native sheet) an address with no account gets a
 * real code instead of the decoy: one that sets the account up when it is
 * typed back (finishSignUpCode). The answer is the same one again.
 *
 * The mail goes through waitUntil rather than being awaited: an awaited Resend
 * round-trip is a few hundred milliseconds that only a KNOWN address pays,
 * which is a timing oracle that would undo the uniform body above it.
 */
async function handleEmailCodeRequest(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
  ctx?: ExecutionContext,
): Promise<Response> {
  const email = body.email?.trim().toLowerCase()
  if (!email || !EMAIL_RE.test(email)) {
    return respond(answer('email_invalid'), { status: 400 })
  }
  if (isManagedTestEmail(email)) {
    return respond(answer('email_reserved'), { status: 400 })
  }
  if (!authEmailDeliveryEnabled(env)) {
    return respond({ error: PREVIEW_EMAIL_UNAVAILABLE }, { status: 503 })
  }

  // Per-address cap on top of the per-IP one: rotating IPs must not be able to
  // bomb one inbox. Silently, because a visible 429 would say the address is
  // real — and because a stranger hitting this cap has nothing to gain either
  // way, while the owner still gets an answer they can act on.
  const addressRl = await checkRateLimit(
    env.DB,
    `email:${email}`,
    'email-code-address',
  )
  // The sign-up budget is spent by every request that asks for one, known
  // address or not, before the lookup. Spending it only for an unknown
  // address would be one more query on exactly that path, and a known address
  // is never gated by it: it gets a sign-in code within the budget above.
  const signUpRl =
    body.signUp === true && addressRl.allowed
      ? await checkRateLimit(env.DB, `email:${email}`, 'email-code-sign-up')
      : null
  const user = addressRl.allowed ? await findUserByEmail(env.DB, email) : null
  // A code that sets an account up: only when the client asked for one, and
  // only within both of the address's budgets. Asked that way, a known and an
  // unknown address both get a row and a mail, so the two answers stay alike
  // in work as well as in shape. Past the sign-up budget it is the decoy, as
  // silent as the per-address cap above and for the same reason.
  const signUp = signUpRl?.allowed === true && user === null

  let codeId = 0
  let work: Promise<void> | null = null
  // The mail's links follow the app that asked, as the sign-up mails' do.
  // The native shells' origins (capacitor://localhost, https://localhost)
  // are no app a mail may link to, so they get this environment's own.
  const appOrigin = requestAppOrigin(request, env)
  if (user?.email) {
    const minted = await mintLoginCode(env.DB, user.id, email, Date.now())
    codeId = minted.id
    work = sendLoginCodeEmail(env, user, minted.code, appOrigin)
  } else if (signUp) {
    const minted = await mintLoginCode(
      env.DB,
      NO_ACCOUNT_YET,
      email,
      Date.now(),
    )
    codeId = minted.id
    work = sendSignUpCodeEmail(env, email, minted.code, appOrigin)
  } else {
    // The decoy. Same hashing cost, no row, and a ceremony that can never
    // match anything.
    await hashLoginCode(generateLoginCode())
  }
  if (work !== null) {
    // Checked as a function rather than "is there a ctx": a runtime that hands
    // over a context without waitUntil (a test harness, a non-CF host) must
    // still send the mail, not throw halfway through minting a code.
    if (typeof ctx?.waitUntil === 'function') ctx.waitUntil(work)
    else await work
  }

  const ceremony = await issueCeremony(env.JWT_SECRET as string, {
    purpose: 'logincode',
    codeId,
    email,
  })
  return respond({ ok: true, ceremony })
}

/** One answer for every code that buys nothing: wrong, spent, expired, dead. */
const DEAD_CODE = answer('email_code_invalid')

/**
 * POST /api/auth/email-code/verify { ceremony, code, deviceId?, deviceSecret? }
 *
 * The device fields matter only to a sign-up code, which takes over the
 * phone's anonymous account when the caller proves it holds it.
 *
 * Typing a mailed code is proof of inbox control — the same proof the
 * "confirm your address" link asks for — so a success also resolves any
 * pending verification. It is still only ONE factor: an account with a
 * confirmed TOTP credential gets the 2FA challenge here exactly as it would
 * after a password.
 */
async function handleEmailCodeVerify(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const claims = await readCeremony(
    env.JWT_SECRET as string,
    body.ceremony,
    'logincode',
  )
  const code = body.code?.trim() ?? ''
  if (claims === null || code === '') return respond(DEAD_CODE, { status: 401 })

  const outcome = await claimLoginCode(
    env.DB,
    claims.codeId ?? 0,
    code,
    Date.now(),
  )
  if (!outcome.ok) return respond(DEAD_CODE, { status: 401 })
  // No account held the address when this code was mailed: it sets one up.
  if (outcome.claim.userId === NO_ACCOUNT_YET) {
    return finishSignUpCode(request, body, env, respond, outcome.claim)
  }

  let row = await findUserById(env.DB, outcome.claim.userId)
  // The address is re-checked against the row rather than trusted from the
  // ceremony: if the account's email changed while the code was in flight, the
  // code was mailed to an address that no longer speaks for this account.
  if (
    row === null ||
    (row.email ?? '').toLowerCase() !== outcome.claim.email.toLowerCase()
  ) {
    return respond(DEAD_CODE, { status: 401 })
  }
  assertAccountActive(row)

  // Reading the code proved the inbox. That is the same thing the verification
  // link proves, so a pending "confirm your address" is resolved here.
  if (row.emailVerified !== 1) {
    // The first proof of this address starts the account afresh
    // (startAfresh), password included. An account whose address IS proven
    // never comes through here, so it keeps its second factor and still owes
    // its code below. A password can be set again with the reset link.
    const now = nowIso()
    const afresh = await startAfresh(env, row.id)
    await env.DB.batch([
      env.DB.prepare(
        'UPDATE users SET emailVerified = 1, emailVerifiedAt = COALESCE(emailVerifiedAt, ?), passwordHash = NULL, tokenVersion = tokenVersion + 1, updatedAt = ? WHERE id = ?',
      ).bind(now, now, row.id),
      ...afresh,
    ])
    // As it is now: the session below carries its token version.
    row = await findUserById(env.DB, row.id)
    if (row === null) return respond(DEAD_CODE, { status: 401 })
    await claimLaunchGift(env, row.id)
  }

  const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
  await Promise.all([
    refundRateLimitHit(env.DB, ip, 'email-code/verify'),
    clearRateLimit(
      env.DB,
      `email:${outcome.claim.email}`,
      'email-code-address',
    ),
    clearRateLimit(
      env.DB,
      `email:${outcome.claim.email}`,
      'email-code-sign-up',
    ),
  ])

  const challenge = await twofaChallenge(env, row.id, 'emailcode')
  if (challenge !== null) return respond(challenge)
  return issueSession(env, row, respond, false, sessionOrigin(request))
}

/**
 * A sign-up code typed back: create the account it was mailed for.
 *
 * Reading the code proved the inbox, so the account starts confirmed. When
 * the caller proves it holds this device's anonymous account (claimedDevice,
 * the proof the Apple, Google and password routes ask for too), that account
 * is upgraded in place, so what the phone practiced stays attached to the
 * same id; without that proof the account is a new one. It has no password:
 * it signs in with a code, and can set one through the reset link.
 *
 * The address is checked again rather than trusted from when the code was
 * mailed. If somebody took it in between, this code creates nothing and is
 * answered exactly like a wrong one.
 */
async function finishSignUpCode(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
  claim: LoginCodeClaim,
): Promise<Response> {
  const email = claim.email.toLowerCase()
  if ((await findUserByEmail(env.DB, email)) !== null) {
    return respond(DEAD_CODE, { status: 401 })
  }
  const deviceId = await claimedDevice(env, body.deviceId, body.deviceSecret)

  let userId: string
  try {
    userId = await accountForSignUpCode(env, email, deviceId)
  } catch (err) {
    // users.email is UNIQUE, so an account that took the address between the
    // check above and the write lands here. That one case is a dead code;
    // anything else is a real failure and goes on up.
    if ((await findUserByEmail(env.DB, email)) !== null) {
      return respond(DEAD_CODE, { status: 401 })
    }
    throw err
  }
  await adoptSignUpCodes(env.DB, email, userId, Date.now())
  await claimLaunchGift(env, userId, { signUpFrom: signUpFrom(request) })

  const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
  await Promise.all([
    refundRateLimitHit(env.DB, ip, 'email-code/verify'),
    clearRateLimit(env.DB, `email:${email}`, 'email-code-address'),
    clearRateLimit(env.DB, `email:${email}`, 'email-code-sign-up'),
  ])
  await sendWelcomeEmail(env, email, signupMail(request, env, body))

  const challenge = await twofaChallenge(env, userId, 'emailcode')
  if (challenge !== null) return respond(challenge)
  const row = (await findUserById(env.DB, userId)) as UserRow
  return issueSession(env, row, respond, true, sessionOrigin(request))
}

/**
 * The account a sign-up code becomes: the proven anonymous device, upgraded
 * in place, or a new account. Returns its id.
 */
async function accountForSignUpCode(
  env: Env,
  email: string,
  deviceId: string | undefined,
): Promise<string> {
  if (deviceId !== undefined) {
    const anon = await findUserById(env.DB, deviceId)
    if (anon?.authProvider === 'anonymous') {
      assertAccountActive(anon)
      const now = nowIso()
      const upgraded = await env.DB.prepare(
        `UPDATE users SET authProvider = 'password', email = ?, emailVerified = 1, emailVerifiedAt = COALESCE(emailVerifiedAt, ?), tokenVersion = tokenVersion + 1, updatedAt = ? WHERE id = ? AND authProvider = 'anonymous'`,
      )
        .bind(email, now, now, anon.id)
        .run()
      if ((upgraded.meta.changes ?? 0) === 1) return anon.id
    }
  }
  const id = crypto.randomUUID()
  await createUser(env.DB, {
    id,
    authProvider: 'password',
    email,
    emailVerified: true,
  })
  await ensureProfile(env.DB, id, defaultDisplayName(id))
  return id
}

/**
 * The second-factor fork, shared by every path that proves a FIRST factor.
 *
 * Returns the body to answer with when this account has a confirmed TOTP
 * credential — a short-lived ceremony token and no session — or null when
 * there is no second factor to demand and the caller should issue one.
 *
 * A password, a Google identity and a mailed code are each one factor. A
 * passkey is the exception and does not come through here: a user-verified
 * passkey is possession and inherence in a single gesture, so demanding a
 * TOTP code after one would be asking for a third factor, not a second.
 */
export async function twofaChallenge(
  env: Env,
  userId: string,
  provider: string,
): Promise<{ twofaRequired: true; ceremony: string } | null> {
  if ((await getTotpForLogin(env, userId)) === null) return null
  const ceremony = await issueCeremony(env.JWT_SECRET as string, {
    purpose: '2fa',
    userId,
    provider,
  })
  return { twofaRequired: true, ceremony }
}

/**
 * Re-check an account's own password.
 *
 * Exported for the passkey routes, which need sudo mode: adding a passkey from
 * a session that last proved something hours ago must cost one fresh proof, and
 * for most accounts the password IS the only proof they have — they have no
 * second factor to present.
 *
 * Returns false, never throws, for an account with no password at all (a Google
 * identity). The caller has to tell that case apart before asking, because
 * asking for a password that cannot exist is a dead end.
 */
export async function verifyAccountPassword(
  env: Env,
  userId: string,
  password: string,
): Promise<boolean> {
  if (password === '') return false
  const row = await env.DB.prepare(
    'SELECT passwordHash FROM users WHERE id = ?',
  )
    .bind(userId)
    .first<{ passwordHash: string | null }>()
  if (!row?.passwordHash) return false
  return verifyPassword(password, row.passwordHash)
}

/**
 * Issue a session for an already-proved identity.
 *
 * Exported for twofa-routes.ts, which finishes a sign-in this file started:
 * the routes module imports downward into this one, so the dispatch for those
 * routes lives in index.ts rather than in handleAuth, and there is no cycle.
 */
export async function issueSessionFor(
  env: Env,
  userId: string,
  provider: string,
  respond: Respond,
  origin: SessionOrigin = {},
  isNew = false,
): Promise<Response> {
  const row = await findUserById(env.DB, userId)
  if (row === null) return respond(answer('signed_out'), { status: 401 })
  return issueSession(env, row, respond, isNew, origin, provider)
}

/**
 * Every token this account holds, gone — and one fresh session for the
 * caller. For enrolling 2FA from a token minted before migration 0038: such
 * a token names no session, so ending sessions cannot reach it, nor any other
 * legacy token the account still holds. Only the version can, and bumping it
 * revokes the enroller's own token too, so they get a new one back.
 */
export async function reissueLegacySession(
  env: Env,
  userId: string,
  origin: SessionOrigin,
): Promise<{
  token: string
  userId: string
  isNew: boolean
  user: ReturnType<typeof publicUser>
} | null> {
  await env.DB.prepare(
    'UPDATE users SET tokenVersion = tokenVersion + 1 WHERE id = ?',
  )
    .bind(userId)
    .run()
  const row = await findUserById(env.DB, userId)
  if (row === null) return null
  const testAccount = await managedStateForIdentity(env.DB, row.id, row.email)
  const token = await createSession(env, row, origin)
  return {
    token,
    userId: row.id,
    isNew: false,
    user: publicUser(row, testAccount),
  }
}

/**
 * A verified identity from an external provider, normalised.
 *
 * `provider` is a literal from our own code — it is interpolated into SQL
 * below, because keeping the value inline is what lets the statement text
 * stay legible in logs and in the fakes that match on it. It must never
 * become a value a caller can choose.
 */
export interface FederatedIdentity {
  provider: 'google' | 'apple'
  /**
   * The provider's stable subject id: what `users.providerId` holds for the
   * provider that linked the account first, and `users.appleSub` for Apple.
   */
  sub: string
  email?: string | null
  emailVerified: boolean
  /**
   * Whether an existing local account may be adopted on the strength of this
   * address alone. False for an Apple private-relay address: the relay is
   * per-app and per-Apple-ID, so it proves nothing about who owns a mailbox
   * somebody signed up with, and adopting on it would hand over an account.
   */
  linkableByEmail: boolean
  name?: string | null
  picture?: string | null
}

/**
 * Step 1 of `resolveFederatedUser`: the account a returning user of THIS
 * provider already holds.
 *
 * The provider filter matters: the unique index is (authProvider,
 * providerId), so a bare `providerId = ?` asks a different question from the
 * one the schema answers, and the day a second provider mints a `sub` that
 * collides with a first provider's, it hands over somebody else's account. An
 * account that adopted a provider through step 2 keeps its own authProvider,
 * so the pair does not find it: step 2 does, by the address.
 *
 * Apple's also matches appleSub. That column holds nothing but subs Apple
 * verified (recordAppleSub writes it for Apple alone), so it asks no other
 * provider's question, and it finds the account that adopted this identity
 * even once the address no longer leads there: Hide My Email chosen on a
 * later authorization, or an Apple ID that moved to another address.
 */
function findLinkedAccount(
  db: D1Database,
  identity: FederatedIdentity,
): Promise<UserRow | null> {
  if (identity.provider === 'apple') {
    return db
      .prepare(
        "SELECT * FROM users WHERE (authProvider = 'apple' AND providerId = ?) OR appleSub = ?",
      )
      .bind(identity.sub, identity.sub)
      .first<UserRow>()
  }
  return db
    .prepare('SELECT * FROM users WHERE authProvider = ? AND providerId = ?')
    .bind(identity.provider, identity.sub)
    .first<UserRow>()
}

/**
 * Find-or-create the user for a verified federated identity (Google's POST
 * endpoint, Google's redirect code flow, and Sign in with Apple).
 *
 * `deviceId`, when given, MUST already have been through `claimedDevice` —
 * step 3 hands that account's entire history to this identity for good, and
 * the id itself is public.
 *
 * Exported for apple-routes.ts, which is dispatched from index.ts so the
 * import runs one way. Every provider resolves through this one function on
 * purpose: a second copy of these four steps is how two providers end up
 * with subtly different ideas of which account a person owns.
 */
export async function resolveFederatedUser(
  identity: FederatedIdentity,
  deviceId: string | undefined,
  env: Env,
  /** For the welcome, sent only when this creates an account. */
  mail: SignupMail,
  /** Where the request came from: an account made in the app gets the
   *  app's launch gift (launch-offer.ts). */
  from: SignUpFrom = 'web',
): Promise<{ row: UserRow; isNew: boolean }> {
  const provider = identity.provider
  // 1. Returning user of THIS provider: findLinkedAccount says what that
  // means, and why Apple's also matches appleSub.
  const linked = await findLinkedAccount(env.DB, identity)
  if (linked) {
    assertAccountActive(linked)
    // Fills the column in on an Apple account from before migration 0050, so
    // the notification route's providerId fallback has less to find each time.
    await recordAppleSub(env.DB, linked.id, identity)
    await fillDefaultDisplayName(env.DB, linked.id, identity)
    return { row: linked, isNew: false }
  }

  const email = identity.email?.toLowerCase() || undefined
  const emailVerified = identity.emailVerified
  // The account already holding this address, if any. `users.email` is
  // UNIQUE, so this one row answers both questions below: whether step 2 may
  // adopt it, and whether a created account may carry the address.
  const holder =
    email === undefined ? null : await findUserByEmail(env.DB, email)

  // 2. Auto-link to an existing account with the same address — only when
  // both sides have proven it. The provider's word covers this identity; the
  // account's own emailVerified covers the account, because registering with
  // a password proves nothing about the mailbox.
  const linkable = Boolean(email) && emailVerified && identity.linkableByEmail
  if (linkable && holder !== null && holder.emailVerified === 1) {
    assertAccountActive(holder)
    // COALESCE keeps an id the account already holds. `providerId` has room
    // for one, so a second provider adopting the same account overwrote the
    // first's, and after that the two flipped it on every sign-in. The second
    // needs no id stored to sign in: it reaches the account here, by the
    // address. Apple's is recorded all the same, in appleSub: its
    // notifications name the account by that id alone, and step 1 finds the
    // account by it once the address no longer leads here.
    await env.DB.prepare(
      'UPDATE users SET providerId = COALESCE(providerId, ?), emailVerified = 1, updatedAt = ? WHERE id = ?',
    )
      .bind(identity.sub, nowIso(), holder.id)
      .run()
    await recordAppleSub(env.DB, holder.id, identity)
    await fillDefaultDisplayName(env.DB, holder.id, identity)
    return {
      row: (await findUserById(env.DB, holder.id)) as UserRow,
      isNew: false,
    }
  }

  // Everything below CREATES, and `users.email` is UNIQUE. The address can
  // already belong to somebody else here — an Apple private-relay address a
  // password account was registered under, an account that never confirmed
  // it, or any address we declined to link on — and carrying it into the
  // INSERT or the UPDATE turns a sign-in into a 500 that nothing the person
  // does will clear. The identity still gets its account; only the address is
  // dropped, and the account holding it is left exactly as it was.
  const emailFree = holder === null
  if (!emailFree) {
    console.info(
      `[auth] a ${provider} identity arrived with an address another account already holds; storing it without one`,
    )
  }
  // An address the provider itself hasn't verified isn't stored either: the
  // identity is the way in, and the address stays free.
  const storedEmail = emailFree && emailVerified ? email : undefined
  const storedEmailVerified = storedEmail !== undefined

  // 3. Upgrade the claimed anonymous user in place. No shape check here:
  // claimedDevice already validated and resolved this id, and a second
  // half-check would read as though this function vets its own input.
  if (deviceId !== undefined) {
    const anon = await findUserById(env.DB, deviceId)
    if (anon && anon.authProvider === 'anonymous') {
      assertAccountActive(anon)
      await env.DB.prepare(
        `UPDATE users SET authProvider = '${provider}', providerId = ?1, email = ?2, emailVerified = ?3, emailVerifiedAt = CASE WHEN ?3 = 1 THEN COALESCE(emailVerifiedAt, ?4) ELSE emailVerifiedAt END, tokenVersion = tokenVersion + 1, updatedAt = ?4 WHERE id = ?5`,
      )
        .bind(
          identity.sub,
          storedEmail ?? null,
          storedEmailVerified ? 1 : 0,
          nowIso(),
          anon.id,
        )
        .run()
      await recordAppleSub(env.DB, anon.id, identity)
      // The anonymous profile already exists, so ensureProfile's INSERT OR
      // IGNORE would never apply this name: write it, for either provider, but
      // only over a default handle. A name the singer chose while anonymous (on
      // a board, or in the profile) stays. The password upgrade writes outright
      // because there the singer types the name on our own sign-up form.
      await replaceDefaultHandle(env.DB, anon.id, identity.name)
      await claimLaunchGift(env, anon.id, { signUpFrom: from })
      await sendWelcomeEmail(env, storedEmail, mail)
      return {
        row: (await findUserById(env.DB, anon.id)) as UserRow,
        // First-time federated sign-in over an anonymous device is account
        // creation.
        isNew: true,
      }
    }
  }

  // 4. Brand-new account for this identity
  const id = crypto.randomUUID()
  await createUser(env.DB, {
    id,
    authProvider: provider,
    providerId: identity.sub,
    email: storedEmail,
    emailVerified: storedEmailVerified,
  })
  await recordAppleSub(env.DB, id, identity)
  await ensureProfile(
    env.DB,
    id,
    providerName(identity.name) ?? defaultDisplayName(id),
    identity.picture ?? undefined,
  )
  await claimLaunchGift(env, id, { signUpFrom: from })
  await sendWelcomeEmail(env, storedEmail, mail)
  return { row: (await findUserById(env.DB, id)) as UserRow, isNew: true }
}

/** Find-or-create the user behind verified Google claims. */
async function resolveGoogleUser(
  claims: GoogleClaims,
  deviceId: string | undefined,
  env: Env,
  mail: SignupMail,
  from: SignUpFrom = 'web',
): Promise<{ row: UserRow; isNew: boolean }> {
  return resolveFederatedUser(
    {
      provider: 'google',
      sub: claims.sub,
      email: claims.email,
      emailVerified: claims.email_verified === 'true',
      linkableByEmail: true,
      name: claims.name,
      picture: claims.picture,
    },
    deviceId,
    env,
    mail,
    from,
  )
}

async function handleGoogle(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const clientIds = googleClientIds(env)
  if (clientIds.length === 0) {
    return respond(answer('google_unavailable'), { status: 501 })
  }
  if (!body.idToken) {
    return respond({ error: 'idToken required' }, { status: 400 })
  }
  const claims = await verifyGoogleIdToken(body.idToken, clientIds)
  if (!claims) {
    return respond(answer('google_token_invalid'), { status: 401 })
  }
  const deviceId = await claimedDevice(env, body.deviceId, body.deviceSecret)
  const { row, isNew } = await resolveGoogleUser(
    claims,
    deviceId,
    env,
    signupMail(request, env, body),
    signUpFrom(request),
  )
  // A Google identity is one factor, exactly like a password.
  const challenge = await twofaChallenge(env, row.id, 'google')
  if (challenge !== null) return respond(challenge)
  return issueSession(env, row, respond, isNew, sessionOrigin(request))
}

// ── Google OAuth redirect (code) flow ───────────────────────────
//
// The app sets Cross-Origin-Opener-Policy: same-origin (required for
// SharedArrayBuffer / multithreaded ONNX), which severs window.opener
// for ALL popups — Google's popup flow throws "Cannot read properties
// of null (reading 'postMessage')". So Google sign-in is a full-page
// redirect through this worker instead:
//
//   app → POST /api/auth/google/start {deviceId, deviceSecret, returnTo, nonce}
//       → { url } (state = HMAC-signed {deviceId,returnTo,nonce}) — the app
//         navigates
//   (GET ?deviceId=&returnTo= still 302s directly, for older client builds;
//    it cannot carry the secret, so it only keeps a deviceId whose account has
//    never bound one)
//       → 302 GET /api/auth/google/callback?code=&state=
//       → code exchange (GOOGLE_CLIENT_SECRET) → id_token → user
//       → 302 {returnTo}#gauth=<our JWT>&gauth_nonce=<nonce>   (the app stores
//         the JWT only when the nonce is the one it kept; OAuthState.nonce)

const STATE_TTL_MS = 10 * 60 * 1000

/** Matches EXPIRED_STATE_CODE in src/lib/google-return-nonce.ts, the one
 *  sign-in error the app honours without a nonce: a state this worker cannot
 *  read has none to echo. auth-service turns it into the sentence. */
const EXPIRED_STATE_CODE = 'expired_state'

const DEFAULT_APP_ORIGINS = [
  'https://mercurypitch.com',
  'https://dev.mercurypitch.com',
  'https://localhost:3000',
  'http://localhost:3000',
]

/** The environment's own app origin, for links minted without a usable
 *  request Origin. Reflecting arbitrary origins (say, *.workers.dev) into
 *  emailed links would hand tokens to whoever controls that origin, so
 *  anything off the allowlist falls back HERE - and on the dev worker that
 *  is the dev domain, never production. */
export function fallbackAppOrigin(env: Env): string {
  const configured = (env.APP_FALLBACK_ORIGIN ?? '').trim()
  return configured !== '' ? configured : 'https://mercurypitch.com'
}

export function isAllowedReturnTo(returnTo: string, env: Env): boolean {
  let parsed: URL
  try {
    parsed = new URL(returnTo)
  } catch {
    return false
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return false
  }
  const origin = parsed.origin
  const host = parsed.hostname
  const extra = (env.APP_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '')
  const allowedRules = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '')
  const allowsLocalhost = allowedRules.includes('localhost')
  const hasExplicitEnv =
    (env.APP_FALLBACK_ORIGIN ?? '').trim() !== '' || extra.length > 0

  // Android Capacitor uses https://localhost (no port), which is not a browser
  // return address for emailed links; local web servers use http: or a port.
  if (
    allowsLocalhost &&
    (host === 'localhost' || host === '127.0.0.1') &&
    (parsed.protocol === 'http:' || parsed.port !== '')
  ) {
    return true
  }
  if (!hasExplicitEnv) {
    return DEFAULT_APP_ORIGINS.includes(origin)
  }
  try {
    if (new URL(fallbackAppOrigin(env)).origin === origin) return true
  } catch {
    /* ignore malformed fallback */
  }
  return extra.includes(origin)
}

interface OAuthState {
  deviceId?: string
  returnTo: string
  ts: number
  /** True when this pass through Google is asking for Drive access. */
  drive?: boolean
  /**
   * The account that asked for Drive, on a Drive pass.
   *
   * Present ONLY when the start was authenticated, and it is what the
   * grant is stored against — never the Google identity the consent
   * screen happened to return. Connecting a Drive must not be able to
   * change who you are signed in as, and people routinely keep their
   * songs in a different Google account from the one they signed up
   * with, which is a thing to support rather than a mistake to correct.
   */
  uid?: string
  /**
   * A sign-in pass's voiceprint hint, packed (see packVoiceprintHint). It
   * rides here because the callback is Google's redirect, which carries no
   * body; the signature keeps it from being edited on the way.
   */
  vp?: PackedVoiceprintHint
  /** A sign-in pass's sign-up source, when it was Karaoke Night. */
  src?: SignupSource
  /**
   * The nonce the browser that started this sign-in kept for it
   * (src/lib/google-return-nonce.ts). Every redirect back carries it as
   * `gauth_nonce`, and the app honours a session, ceremony or error only
   * when it matches. The session rides in a URL fragment, and a fragment is
   * a link anyone can write: without this, a link holding the sender's own
   * session signed whoever opened it in to the sender's account.
   */
  nonce?: string
}

/** A nonce as the app mints it (32 random bytes, base64url), or null. A start
 *  without one is an older app, which checks nothing, so it simply gets none
 *  back. */
function parseReturnNonce(value: unknown): string | null {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{16,128}$/.test(value)
    ? value
    : null
}

/** The fragment parameter that ties a redirect to the sign-in its browser
 *  started, or nothing for a state minted without a nonce. */
function nonceParam(state: OAuthState): string {
  return typeof state.nonce === 'string'
    ? `&gauth_nonce=${encodeURIComponent(state.nonce)}`
    : ''
}

async function signState(state: OAuthState, secret: string): Promise<string> {
  const body = b64urlEncode(encoder.encode(JSON.stringify(state)))
  const sig = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(secret),
    encoder.encode(body),
  )
  return `${body}.${b64urlEncode(sig)}`
}

async function verifyState(
  raw: string,
  secret: string,
): Promise<OAuthState | null> {
  const [body, sig] = raw.split('.')
  if (!body || !sig) return null
  // Inside the try: a truncated or mangled `state` fails b64urlDecode by
  // throwing, and an unverifiable state is a 400 the caller can recover
  // from, not a 500 that reads to the singer as "the site is broken".
  try {
    const valid = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret),
      b64urlDecode(sig),
      encoder.encode(body),
    )
    if (!valid) return null
    const state = JSON.parse(
      new TextDecoder().decode(b64urlDecode(body)),
    ) as OAuthState
    if (typeof state.returnTo !== 'string' || typeof state.ts !== 'number')
      return null
    if (Date.now() - state.ts > STATE_TTL_MS) return null
    return state
  } catch {
    return null
  }
}

function redirect(location: string): Response {
  return new Response(null, { status: 302, headers: { Location: location } })
}

function redirectWithError(
  returnTo: string,
  message: string,
  bind = '',
): Response {
  return redirect(
    `${returnTo}#gauth_error=${encodeURIComponent(message)}${bind}`,
  )
}

async function handleGoogleStart(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return respond(
      { error: 'Google login not configured (client id/secret missing)' },
      { status: 501 },
    )
  }
  const url = new URL(request.url)
  // POST carries the device secret in a body; GET cannot, and a secret has no
  // business in a URL that lands in history, logs and Referer headers. So the
  // app posts, gets the consent URL back, and navigates to it itself.
  const posted = request.method === 'POST' ? await parseBody(request) : null
  const returnTo = posted?.returnTo ?? url.searchParams.get('returnTo') ?? ''
  if (!isAllowedReturnTo(returnTo, env)) {
    return respond({ error: 'returnTo origin not allowed' }, { status: 400 })
  }
  const claimed =
    posted?.deviceId ?? url.searchParams.get('deviceId') ?? undefined

  // A deviceId inside the signed state is treated downstream as proof that
  // this caller may take that anonymous account over permanently, so it is
  // cleared HERE or not carried at all. Dropping it is the safe failure: the
  // sign-in still completes, it just creates a fresh account instead of
  // absorbing somebody else's.
  const deviceId = await claimedDevice(env, claimed, posted?.deviceSecret)

  // Only the POST can carry a hint; validated now so only a hint that would
  // be believed takes up room in the URL.
  const voiceprint = parseVoiceprintHint(posted?.voiceprintHint)
  const src = parseSignupSource(posted?.signupSource)
  const nonce = parseReturnNonce(posted?.nonce)
  const state = await signState(
    {
      deviceId,
      returnTo,
      ts: Date.now(),
      ...(voiceprint === null ? {} : { vp: packVoiceprintHint(voiceprint) }),
      ...(src === null ? {} : { src }),
      ...(nonce === null ? {} : { nonce }),
    },
    env.JWT_SECRET as string,
  )
  const consentUrl = googleAuthUrl(env, url, state, false)
  return posted !== null ? respond({ url: consentUrl }) : redirect(consentUrl)
}

/** The Google consent URL for a sign-in or a Drive pass. */
function googleAuthUrl(
  env: Env,
  url: URL,
  state: string,
  wantsDrive: boolean,
): string {
  const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  auth.searchParams.set('client_id', env.GOOGLE_CLIENT_ID as string)
  auth.searchParams.set(
    'redirect_uri',
    `${url.origin}/api/auth/google/callback`,
  )
  auth.searchParams.set('response_type', 'code')
  if (wantsDrive) {
    auth.searchParams.set('scope', `openid email profile ${DRIVE_SCOPE}`)
    // offline + consent is the only combination that reliably returns a
    // refresh token; include_granted_scopes keeps this additive rather
    // than replacing what sign-in already granted.
    auth.searchParams.set('access_type', 'offline')
    auth.searchParams.set('prompt', 'consent select_account')
    auth.searchParams.set('include_granted_scopes', 'true')
  } else {
    auth.searchParams.set('scope', 'openid email profile')
    auth.searchParams.set('prompt', 'select_account')
  }
  auth.searchParams.set('state', state)
  return auth.toString()
}

/**
 * POST /api/auth/drive/start — begin a connect-Drive pass.
 *
 * Authenticated, and returns a URL rather than redirecting, because the
 * account has to be known BEFORE the browser leaves for Google: a
 * top-level navigation carries no Authorization header, so an
 * unauthenticated GET could only find out who the user is by trusting
 * whichever Google identity came back — which is how connecting a Drive
 * would end up silently signing somebody into a different account.
 *
 * Incremental authorization (device-sync.md, Phase 4): the Drive scope
 * is asked for only here, never at plain sign-in, so a pending Google
 * verification of the scope cannot break logging in.
 */
async function handleDriveStart(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return respond({ error: 'Google login not configured' }, { status: 501 })
  }
  const url = new URL(request.url)
  const body = (await request.json().catch(() => ({}))) as {
    returnTo?: string
  }
  const returnTo = body.returnTo ?? ''
  if (!isAllowedReturnTo(returnTo, env)) {
    return respond({ error: 'returnTo origin not allowed' }, { status: 400 })
  }
  const state = await signState(
    { returnTo, ts: Date.now(), drive: true, uid: auth.userId },
    env.JWT_SECRET as string,
  )
  return respond({ url: googleAuthUrl(env, url, state, true) })
}

/**
 * POST /api/auth/drive/finish (Bearer) — commit a sealed Drive grant.
 *
 * The connect callback stores nothing; it hands back a grant sealed to the
 * account that started it (pendingDriveGrant). This is where the refresh
 * token is finally stored, and it is stored ONLY for a caller whose own
 * session matches the account the grant was started for. The browser that
 * completed Google's consent may belong to someone else — their session will
 * not match, so they cannot attach their Drive to the starter's account, and
 * a grant for another account that reaches the wrong browser is refused here
 * rather than stored.
 */
async function handleDriveFinish(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as { pending?: unknown }
  const sealed = typeof body.pending === 'string' ? body.pending : ''
  if (sealed === '') {
    return respond({ error: 'Missing grant' }, { status: 400 })
  }

  const DEAD_GRANT = { error: 'This Drive grant is invalid or has expired' }
  const opened = await openDriveToken(env.JWT_SECRET as string, sealed)
  if (opened === null) return respond(DEAD_GRANT, { status: 400 })
  let payload: PendingDriveGrant
  try {
    payload = JSON.parse(opened) as PendingDriveGrant
  } catch {
    return respond(DEAD_GRANT, { status: 400 })
  }
  if (
    payload.v !== 1 ||
    typeof payload.uid !== 'string' ||
    typeof payload.refresh !== 'string' ||
    typeof payload.exp !== 'number' ||
    payload.exp < Date.now()
  ) {
    return respond(DEAD_GRANT, { status: 400 })
  }
  // The binding. A grant started by one account can be committed only by that
  // account — proven by the bearer token on THIS request, not by anything the
  // redirect carried. Connecting a Drive still cannot move the token onto a
  // different account than the one that asked for it.
  if (payload.uid !== auth.userId) {
    return respond(
      { error: 'This Drive grant was started by a different account' },
      { status: 403 },
    )
  }

  let stored: boolean
  try {
    stored = await storeDriveToken(
      env,
      auth,
      payload.refresh,
      payload.scope || DRIVE_SCOPE,
      payload.email ?? null,
    )
  } catch (error) {
    console.error('[drive/finish] store failed:', error)
    return respond(
      { error: 'Could not store the Drive grant' },
      { status: 500 },
    )
  }
  if (!stored) return respond({ error: 'Unauthorized' }, { status: 401 })
  return respond({ ok: true })
}

async function handleGoogleCallback(
  request: Request,
  env: Env,
): Promise<Response> {
  const url = new URL(request.url)
  const state = await verifyState(
    url.searchParams.get('state') ?? '',
    env.JWT_SECRET as string,
  )
  if (!state || !isAllowedReturnTo(state.returnTo, env)) {
    // Every other failure in this handler redirects the singer back into the
    // app, where it surfaces as a toast. This one used to render
    // `{"error":"Invalid or expired state"}` as a page on the API origin,
    // with no way back (owner report, 2026-08-17) — because `state` is what
    // carries the return address, and an unusable state leaves the handler
    // without one. The environment's own app origin is that missing address;
    // handleVerifyEmail has answered the identical question this way since
    // it shipped. The state's ten-minute TTL makes this the ordinary
    // consequence of walking away mid-consent, not an exotic error.
    // Trailing slash so the singer lands on the app's home route, the
    // same shape handleVerifyEmail uses — an origin alone leaves the URL
    // without a path.
    return redirectWithError(`${fallbackAppOrigin(env)}/`, EXPIRED_STATE_CODE)
  }
  // From here every redirect names the sign-in it answers (OAuthState.nonce).
  const bind = nonceParam(state)

  const oauthError = url.searchParams.get('error')
  if (oauthError) {
    // A Drive pass isn't a sign-in: the app waits for a word about Drive.
    if (state.drive === true) {
      const why = oauthError === 'access_denied' ? 'declined' : 'refused'
      return redirect(`${state.returnTo}#gdrive_error=${why}`)
    }
    return redirectWithError(state.returnTo, oauthError, bind)
  }
  const code = url.searchParams.get('code')
  if (!code) {
    return redirectWithError(state.returnTo, 'Missing authorization code', bind)
  }

  // Exchange the code for an id_token
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID as string,
      client_secret: env.GOOGLE_CLIENT_SECRET as string,
      redirect_uri: `${url.origin}/api/auth/google/callback`,
      grant_type: 'authorization_code',
    }),
  })
  if (!tokenRes.ok) {
    // Google's error body ({"error":"invalid_client", …}) names the
    // misconfiguration (bad secret, redirect_uri mismatch, …) — log it,
    // with any address in it masked, and surface the code so the failure
    // is diagnosable from the UI.
    const detail = await tokenRes.text().catch(() => '')
    console.error(
      '[google-callback] code exchange failed:',
      tokenRes.status,
      maskAddresses(detail),
    )
    let code = ''
    try {
      code = (JSON.parse(detail) as { error?: string }).error ?? ''
    } catch {
      /* not JSON */
    }
    return redirectWithError(
      state.returnTo,
      `Google code exchange failed${code !== '' ? ` (${code})` : ` (${tokenRes.status})`}`,
      bind,
    )
  }
  const tokenData = await tokenRes.json<{
    id_token?: string
    access_token?: string
    refresh_token?: string
    scope?: string
  }>()
  if (!tokenData.id_token) {
    return redirectWithError(state.returnTo, 'No id_token from Google', bind)
  }

  const claims = await verifyGoogleIdToken(tokenData.id_token, [
    // The redirect flow exchanged its code under the WEB client, so the id
    // token that comes back can only carry that audience.
    env.GOOGLE_CLIENT_ID as string,
  ])
  if (!claims) {
    return redirectWithError(state.returnTo, 'Invalid Google token', bind)
  }

  // A connect-Drive pass is NOT a sign-in, and returns before anything
  // can resolve an account from the Google identity. The person picking
  // a Drive is frequently picking a different Google account from the one
  // they signed up with -- that is the point -- so resolving a user here
  // would create an empty account, mint its session, and quietly move
  // them into it, taking their library and credits out from under them.
  if (state.drive === true && typeof state.uid === 'string') {
    const pending = await pendingDriveGrant(
      env,
      state.uid,
      tokenData,
      claims.email ?? null,
    )
    return redirect(`${state.returnTo}#${pending}`)
  }

  let resolved: { row: UserRow; isNew: boolean }
  let token: string
  let pendingTwofa: string | null = null
  try {
    // The state is HMAC-signed by this worker, and handleGoogleStart puts a
    // deviceId in it only after claimedDevice cleared that id — so this one is
    // already proved and cannot have been forged in transit.
    resolved = await resolveGoogleUser(claims, state.deviceId, env, {
      // Checked by isAllowedReturnTo above, like every redirect from here.
      appOrigin: new URL(state.returnTo).origin,
      voiceprint: unpackVoiceprintHint(state.vp),
      signupSource: parseSignupSource(state.src),
    })
    const challenge = await twofaChallenge(env, resolved.row.id, 'google')
    if (challenge !== null) {
      // No session yet: the browser gets the ceremony token and the client
      // opens the code pane. Minting the session here and hoping the client
      // asks for a code would make 2FA advisory.
      pendingTwofa = challenge.ceremony
      token = ''
    } else {
      token = await createSession(env, resolved.row, sessionOrigin(request))
    }
  } catch (error) {
    if (error instanceof AccountSuspendedError) {
      return redirectWithError(state.returnTo, error.code, bind)
    }
    throw error
  }
  const { isNew } = resolved

  if (pendingTwofa !== null) {
    return redirect(
      `${state.returnTo}#gauth_2fa=${encodeURIComponent(pendingTwofa)}${bind}`,
    )
  }
  // gauth_new lets the client count first-time signups (funnel) — the token
  // alone can't distinguish a signup from a returning login.
  return redirect(
    `${state.returnTo}#gauth=${encodeURIComponent(token)}${isNew ? '&gauth_new=1' : ''}${bind}`,
  )
}

/**
 * Keep the refresh token from a Drive pass, or say why there is none.
 *
 * Returns the fragment the app reads on the way back. Every outcome is
 * named: silently landing on "connected" with no usable key is the one
 * result that would look fine and then fail on the first backup.
 */
/** How long a sealed Drive grant stays claimable after consent. Short on
 *  purpose: it rides back in a URL fragment for the initiating browser to
 *  finish, and even before the uid check below a leaked blob is worthless
 *  once this elapses. */
const DRIVE_PENDING_TTL_MS = 5 * 60 * 1000

interface PendingDriveGrant {
  v: 1
  /** The account that STARTED the connect — the only one allowed to finish. */
  uid: string
  refresh: string
  scope: string
  email: string | null
  exp: number
}

/**
 * Turn a completed Drive consent into a sealed, short-lived grant the
 * INITIATING account finishes with its own session — nothing is stored here.
 *
 * This callback runs in whichever browser completed Google's consent, which
 * need not be the one that started the connect: a signed-in user can hand the
 * consent URL to someone else, and storing the returned refresh token against
 * `state.uid` here would attach that someone's Drive to the starter's account
 * (they would then read the app's files in a Drive that is not theirs). So the
 * token is never stored on this path. It is sealed (AES-GCM) together with the
 * account the connect was started for and handed back in the fragment; POST
 * /drive/finish stores it only for a caller whose own bearer token proves it
 * IS that account.
 */
async function pendingDriveGrant(
  env: Env,
  uid: string,
  tokenData: { refresh_token?: string; scope?: string },
  email: string | null,
): Promise<string> {
  // The consent screen lets the user untick individual scopes.
  if (!(tokenData.scope ?? '').includes(DRIVE_SCOPE)) {
    return 'gdrive_error=declined'
  }
  if (!tokenData.refresh_token) {
    // prompt=consent makes Google reissue one; not getting one is worth
    // naming rather than silently ending up "connected" with no key.
    return 'gdrive_error=no_refresh_token'
  }
  try {
    const payload: PendingDriveGrant = {
      v: 1,
      uid,
      refresh: tokenData.refresh_token,
      scope: tokenData.scope ?? DRIVE_SCOPE,
      email,
      exp: Date.now() + DRIVE_PENDING_TTL_MS,
    }
    const sealed = await sealDriveToken(
      env.JWT_SECRET as string,
      JSON.stringify(payload),
    )
    return `gdrive_pending=${encodeURIComponent(sealed)}`
  } catch (error) {
    console.error('[google-callback] drive grant seal failed:', error)
    return 'gdrive_error=store_failed'
  }
}

// ── Google Drive tokens ──────────────────────────────────────────────
//
// Drive is a sync transport (docs/plans/device-sync.md, Phase 4): song
// bundles move browser <-> Drive directly and the audio never touches
// this worker. What lives here is only the OAuth refresh token — the key
// to the user's own app-created files (`drive.file` reaches nothing
// else) — sealed with AES-GCM before it is written, so a database copy
// alone is not a key. The browser asks POST /drive/token for short-lived
// access tokens and talks to googleapis.com itself.

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'

/**
 * The sealing key, derived rather than provisioned: HKDF from JWT_SECRET
 * with a fixed info string. No new secret to manage, and the derived key
 * is useless for anything but this column.
 */
async function driveTokenKey(secret: string): Promise<CryptoKey> {
  const raw = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    'HKDF',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: new Uint8Array(16),
      info: encoder.encode('mp-drive-refresh-token'),
    },
    raw,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

async function sealDriveToken(secret: string, plain: string): Promise<string> {
  const key = await driveTokenKey(secret)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plain),
  )
  const joined = new Uint8Array(iv.byteLength + ct.byteLength)
  joined.set(iv, 0)
  joined.set(new Uint8Array(ct), iv.byteLength)
  return b64urlEncode(joined)
}

async function openDriveToken(
  secret: string,
  sealed: string,
): Promise<string | null> {
  try {
    const joined = b64urlDecode(sealed)
    const iv = joined.slice(0, 12)
    const ct = joined.slice(12)
    const key = await driveTokenKey(secret)
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct)
    return new TextDecoder().decode(plain)
  } catch {
    // A row sealed under a different JWT_SECRET (rotated) cannot be
    // opened; treated as disconnected rather than as a server error.
    return null
  }
}

/** Whether the grant was kept: not once the session asking was revoked. */
async function storeDriveToken(
  env: Env,
  auth: AuthUser,
  refreshToken: string,
  scope: string,
  email: string | null,
): Promise<boolean> {
  const sealed = await sealDriveToken(env.JWT_SECRET as string, refreshToken)
  const now = nowIso()
  const kept = await env.DB.prepare(
    `INSERT INTO googleDriveTokens (userId, refreshToken, scope, email, createdAt, updatedAt)
     SELECT ?, ?, ?, ?, ?, ? WHERE ${STILL_SIGNED_IN}
     ON CONFLICT(userId) DO UPDATE SET
       refreshToken = excluded.refreshToken,
       scope = excluded.scope,
       email = excluded.email,
       updatedAt = excluded.updatedAt`,
  )
    .bind(auth.userId, sealed, scope, email, now, now, ...stillSignedIn(auth))
    .run()
  return (kept.meta.changes ?? 0) > 0
}

async function deleteDriveToken(env: Env, userId: string): Promise<void> {
  await env.DB.prepare('DELETE FROM googleDriveTokens WHERE userId = ?')
    .bind(userId)
    .run()
}

/**
 * Hand the grant back to Google, then forget our copy.
 *
 * Dropping the row is not the same as withdrawing consent. Google keeps the
 * grant until it is revoked, so a user who deletes their account would still
 * find this app listed under their Google permissions -- and with our row
 * gone there would be nothing left to revoke it from. The token has to be
 * spent on its own revocation on the way out.
 *
 * Best effort, and deliberately so: a network failure at Google must not
 * keep the row alive or fail the deletion. The user can also revoke from
 * their own Google account page, which is why this can afford to be
 * best-effort at all.
 *
 * Shared by "disconnect Drive" and "delete my account" so the two cannot
 * drift -- they are the same withdrawal, reached from different doors.
 */
async function revokeAndForgetDriveToken(
  env: Env,
  userId: string,
): Promise<void> {
  const row = await findDriveToken(env, userId)
  if (row === null) return
  const refreshToken = await openDriveToken(
    env.JWT_SECRET as string,
    row.refreshToken,
  )
  if (refreshToken !== null) {
    // Within the deadline every outside call of a deletion has: Google not
    // answering counts as not revoked (deadline.ts).
    await withinDeadline(OUTBOUND_DEADLINE_MS, undefined, (signal) =>
      fetch('https://oauth2.googleapis.com/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ token: refreshToken }),
        signal,
      }).then(
        () => undefined,
        () => undefined,
      ),
    )
  }
  await deleteDriveToken(env, userId)
}

interface DriveTokenRow {
  userId: string
  refreshToken: string
  scope: string
  email: string | null
}

async function findDriveToken(
  env: Env,
  userId: string,
): Promise<DriveTokenRow | null> {
  return env.DB.prepare('SELECT * FROM googleDriveTokens WHERE userId = ?')
    .bind(userId)
    .first<DriveTokenRow>()
}

/** GET /api/auth/drive/status — is a Drive connected, and whose. */
async function handleDriveStatus(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
  const row = await findDriveToken(env, auth.userId)
  if (!row) return respond({ connected: false })
  return respond({ connected: true, email: row.email ?? undefined })
}

/**
 * POST /api/auth/drive/token — mint a short-lived Drive access token.
 *
 * The refresh token never leaves this worker; the browser gets only the
 * ~1h access token it needs to talk to googleapis.com. `invalid_grant`
 * means the user revoked access on Google's side — the stored key is
 * dead, so the row is dropped and the caller told to reconnect (410).
 */
async function handleDriveToken(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return respond({ error: 'Google not configured' }, { status: 501 })
  }
  const row = await findDriveToken(env, auth.userId)
  const refreshToken =
    row === null
      ? null
      : await openDriveToken(env.JWT_SECRET as string, row.refreshToken)
  if (refreshToken === null) {
    if (row !== null) await deleteDriveToken(env, auth.userId)
    return respond({ error: 'drive_disconnected' }, { status: 410 })
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })
  if (!tokenRes.ok) {
    const detail = await tokenRes.text().catch(() => '')
    let code = ''
    try {
      code = (JSON.parse(detail) as { error?: string }).error ?? ''
    } catch {
      /* not JSON */
    }
    if (code === 'invalid_grant') {
      await deleteDriveToken(env, auth.userId)
      return respond({ error: 'drive_disconnected' }, { status: 410 })
    }
    console.error(
      '[drive-token] refresh failed:',
      tokenRes.status,
      maskAddresses(detail),
    )
    return respond({ error: 'drive_token_failed' }, { status: 502 })
  }
  const data = await tokenRes.json<{
    access_token?: string
    expires_in?: number
  }>()
  if (!data.access_token) {
    return respond({ error: 'drive_token_failed' }, { status: 502 })
  }
  return respond({
    accessToken: data.access_token,
    expiresIn: data.expires_in ?? 3600,
  })
}

/** DELETE /api/auth/drive — disconnect. Revokes best-effort, then forgets. */
async function handleDriveDisconnect(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
  await revokeAndForgetDriveToken(env, auth.userId)
  return respond({ ok: true })
}

// ── Device linking (sign a TV in by scanning it) ─────────────────────
//
// The standard device-authorization shape, and it is standard because a
// television has no keyboard: the TV asks for a code, shows it as text
// and as a QR, and polls; the phone -- already signed in, with a real
// keyboard -- confirms; the TV collects a session.
//
// The security of this rests on one distinction. The CODE is public the
// moment it is on screen: anyone in the room, or anyone who can see the
// television through a window, can read it. The POLL TOKEN is known only
// to the device that asked. Approval is granted against the code, but the
// session is only ever handed to whoever holds the poll token -- so
// reading a code off somebody's TV gets an attacker nothing, and a
// malicious page cannot mint itself a session from a code it saw.
//
// The other half is that the phone must be shown what it is approving and
// must say yes explicitly. A link that signs a device in merely by being
// opened is a link that can be sent to somebody.

/** How long a shown code is good for. Long enough to find your phone. */
const DEVICE_LINK_TTL_MS = 5 * 60_000

/** Codes avoid 0/O/1/I so nobody mistypes one read off a screen. */
const DEVICE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const DEVICE_CODE_LENGTH = 8

interface DeviceLinkRow {
  code: string
  pollTokenHash: string
  deviceLabel: string | null
  userId: string | null
  approvedAt: string | null
  claimedAt: string | null
  createdAt: string
  expiresAt: string
}

function randomFromAlphabet(length: number, alphabet: string): string {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  let out = ''
  for (const byte of bytes) out += alphabet[byte % alphabet.length]
  return out
}

/**
 * POST /api/auth/device/start — a TV asks to be signed in.
 *
 * Unauthenticated by necessity: the whole point is that this device has
 * no session yet. Rate limited per IP, because it is the one endpoint
 * here that anybody can reach.
 */
async function handleDeviceLinkStart(
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  // Cheap sweep on the way past, so expired rows do not accumulate for the
  // life of the table. Indexed on expiresAt; there is no cron here.
  await env.DB.prepare('DELETE FROM deviceLinkCodes WHERE expiresAt <= ?')
    .bind(nowIso())
    .run()

  // 32 bytes of the same alphabet: this one is never read by a human, it
  // is the secret that separates "saw the code" from "asked for it".
  const pollToken = randomFromAlphabet(43, DEVICE_CODE_ALPHABET)
  const pollTokenHash = await sha256b64url(pollToken)
  const now = Date.now()
  const label = (body.deviceLabel ?? '').slice(0, 60) || null

  // Codes are claimed, not merely hoped to be distinct. 32^8 makes a
  // clash astronomically unlikely among the handful live in any
  // five-minute window -- but `code` is the primary key, so the one time
  // it happened the INSERT would throw and a television would say it
  // could not reach us. Insert-or-retry costs nothing and removes the
  // case entirely, and the WHERE NOT EXISTS is what makes the claim
  // atomic rather than a check somebody else can win a race against.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = randomFromAlphabet(DEVICE_CODE_LENGTH, DEVICE_CODE_ALPHABET)
    const claimed = await env.DB.prepare(
      `INSERT INTO deviceLinkCodes
         (code, pollTokenHash, deviceLabel, createdAt, expiresAt)
       SELECT ?, ?, ?, ?, ?
        WHERE NOT EXISTS (SELECT 1 FROM deviceLinkCodes WHERE code = ?)`,
    )
      .bind(
        code,
        pollTokenHash,
        // Shown to the person approving, so it is truncated rather than
        // rejected: a long label is a cosmetic problem, not a refusal.
        label,
        new Date(now).toISOString(),
        new Date(now + DEVICE_LINK_TTL_MS).toISOString(),
        code,
      )
      .run()
    if ((claimed.meta.changes ?? 0) === 1) {
      return respond({
        code,
        pollToken,
        expiresInSeconds: Math.floor(DEVICE_LINK_TTL_MS / 1000),
      })
    }
  }
  // Five collisions in a row is not luck; something is wrong with the
  // table or the random source, and inventing a sixth code will not fix
  // either. Fail loudly rather than looping.
  return respond({ error: 'code_unavailable' }, { status: 503 })
}

async function findDeviceLink(
  env: Env,
  code: string,
): Promise<DeviceLinkRow | null> {
  return env.DB.prepare('SELECT * FROM deviceLinkCodes WHERE code = ?')
    .bind(code)
    .first<DeviceLinkRow>()
}

/** Whether a row is still within its window. */
function deviceLinkExpired(row: DeviceLinkRow): boolean {
  return Date.parse(row.expiresAt) <= Date.now()
}

/**
 * GET /api/auth/device/pending?code= — what the phone is being asked.
 *
 * Authenticated: only somebody signed in can be shown a confirmation, and
 * this returns nothing but the device's own label and whether the code is
 * still live. Nothing here approves anything.
 */
async function handleDeviceLinkPending(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth || auth.provider === 'anonymous') {
    return respond({ error: 'Unauthorized' }, { status: 401 })
  }
  const code = new URL(request.url).searchParams.get('code') ?? ''
  const row = await findDeviceLink(env, code.toUpperCase())
  if (!row || deviceLinkExpired(row)) {
    return respond({ status: 'expired' })
  }
  if (row.claimedAt !== null || row.approvedAt !== null) {
    return respond({ status: 'used' })
  }
  return respond({
    status: 'pending',
    deviceLabel: row.deviceLabel ?? undefined,
  })
}

/**
 * POST /api/auth/device/approve — the phone says yes.
 *
 * Records WHICH account approved; it does not return a session. The
 * session goes to whoever holds the poll token, which is only ever the
 * device that asked.
 */
async function handleDeviceLinkApprove(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  // An anonymous identity belongs to one device by construction — it was
  // minted for this browser's storage and cannot be recovered anywhere
  // else. Linking a TV to one would not share a library so much as fork
  // it, and would leave the TV in a session nobody can ever sign back
  // into. The phone is told to sign in first, which is the honest answer.
  if (!auth || auth.provider === 'anonymous') {
    return respond({ error: 'Unauthorized' }, { status: 401 })
  }
  const code = (body.code ?? '').toUpperCase()
  const row = await findDeviceLink(env, code)
  if (!row || deviceLinkExpired(row)) {
    return respond({ error: 'link_expired' }, { status: 410 })
  }
  if (row.approvedAt !== null || row.claimedAt !== null) {
    // Single use. A code somebody photographed must not be approvable a
    // second time from a screenshot.
    return respond({ error: 'link_used' }, { status: 409 })
  }
  const changed = await env.DB.prepare(
    `UPDATE deviceLinkCodes
        SET userId = ?, approvedAt = ?
      WHERE code = ? AND approvedAt IS NULL AND claimedAt IS NULL
        AND ${STILL_SIGNED_IN}`,
  )
    .bind(auth.userId, new Date().toISOString(), code, ...stillSignedIn(auth))
    .run()
  if ((changed.meta.changes ?? 0) === 0) {
    return respond({ error: 'link_used' }, { status: 409 })
  }
  return respond({ ok: true })
}

/**
 * POST /api/auth/device/poll — the TV asks whether it may come in yet.
 *
 * The poll token is the whole access-control story: it is compared as a
 * hash against the row, so the code alone -- which is on a television --
 * never yields a session. Claiming is a one-way transition, enforced in
 * the UPDATE rather than checked and then written, so two polls racing
 * cannot both collect one.
 */
async function handleDeviceLinkPoll(
  request: Request,
  body: AuthBody,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const code = (body.code ?? '').toUpperCase()
  const pollToken = body.pollToken ?? ''
  if (code === '' || pollToken === '') {
    return respond({ error: 'bad_request' }, { status: 400 })
  }
  const row = await findDeviceLink(env, code)
  if (!row || deviceLinkExpired(row)) {
    return respond({ status: 'expired' })
  }
  // In constant time, like every other secret here: `!==` stops at the first
  // byte that differs, and how long it took was the one answer this branch
  // must not give.
  if (!timingSafeEqual(await sha256b64url(pollToken), row.pollTokenHash)) {
    // Someone polling with a code they read off a screen. Answered the
    // same way an expired code is, so the response cannot be used to
    // discover that a code is real.
    return respond({ status: 'expired' })
  }
  if (row.userId === null || row.approvedAt === null) {
    return respond({ status: 'pending' })
  }
  // Read before the code is claimed: the session below carries the token
  // version of that moment.
  const user = await findUserById(env.DB, row.userId)
  const claimed = await env.DB.prepare(
    `UPDATE deviceLinkCodes SET claimedAt = ?
      WHERE code = ? AND claimedAt IS NULL`,
  )
    .bind(new Date().toISOString(), code)
    .run()
  if ((claimed.meta.changes ?? 0) === 0) {
    return respond({ status: 'expired' })
  }
  if (!user) return respond({ status: 'expired' })
  const token = await createSession(
    env,
    user,
    sessionOrigin(request),
    'device-link',
  )
  return respond({
    status: 'linked',
    token,
    user: publicUser(user),
  })
}

function escapeHtmlAttr(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function safeCspHttpOrigin(raw: string): string | null {
  try {
    const origin = new URL(raw).origin
    return /^https?:\/\/(?:[a-z0-9.-]+|\[[0-9a-f:]+\])(?::\d+)?$/i.test(origin)
      ? origin
      : null
  } catch {
    return null
  }
}

function renderVerifyEmailConfirmationPage(
  token: string,
  returnTo: string,
  fallbackOrigin: string,
): Response {
  const safeToken = escapeHtmlAttr(token)
  const safeReturnTo = escapeHtmlAttr(returnTo)
  const formActionSources = ["'self'"]
  for (const candidate of [returnTo, fallbackOrigin]) {
    const origin = safeCspHttpOrigin(candidate)
    if (origin !== null && !formActionSources.includes(origin)) {
      formActionSources.push(origin)
    }
  }
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Confirm your email | MercuryPitch</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: #0b0d13;
        color: #f4f6fb;
        font-family: system-ui, -apple-system, sans-serif;
        padding: 24px;
      }
      main {
        max-width: 400px;
        width: 100%;
        background: #141824;
        border: 1px solid #262d40;
        border-radius: 16px;
        padding: 28px 24px;
        box-sizing: border-box;
      }
      h1 {
        margin: 0 0 10px;
        font-size: 20px;
        line-height: 1.3;
      }
      p {
        margin: 0 0 22px;
        color: #a9b2c7;
        font-size: 15px;
        line-height: 1.5;
      }
      button {
        width: 100%;
        border: 0;
        border-radius: 10px;
        padding: 12px 16px;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        background: #e8b85c;
        color: #10131c;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Confirm your email address</h1>
      <p>Press below to confirm it in MercuryPitch.</p>
      <form method="POST" action="/api/auth/verify-email">
        <input type="hidden" name="token" value="${safeToken}" />
        <input type="hidden" name="returnTo" value="${safeReturnTo}" />
        <button type="submit">Confirm email</button>
      </form>
    </main>
  </body>
</html>`
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'same-origin',
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; form-action ${formActionSources.join(' ')}; frame-ancestors 'none'`,
    },
  })
}

/** GET /api/auth/verify-email?token=&returnTo= — renders the confirmation step
 *  so link previews do not consume the single-use token before submission. */
async function handleVerifyEmail(
  request: Request,
  env: Env,
): Promise<Response> {
  const url = new URL(request.url)
  const fallbackOrigin = fallbackAppOrigin(env)
  const returnToRaw = url.searchParams.get('returnTo') ?? ''
  const returnTo = isAllowedReturnTo(returnToRaw, env)
    ? returnToRaw
    : fallbackOrigin
  const fail = (reason: string): Response =>
    redirect(`${returnTo}/#everified_error=${encodeURIComponent(reason)}`)

  const token = url.searchParams.get('token') ?? ''
  if (token === '') return fail('missing_token')
  const tokenHash = await sha256b64url(token)
  const user = await accountForConfirmLink(env, tokenHash)
  if (user === 'expired') {
    await env.DB.prepare('DELETE FROM emailVerifications WHERE tokenHash = ?')
      .bind(tokenHash)
      .run()
  }
  if (typeof user === 'string') return fail(user)
  return renderVerifyEmailConfirmationPage(token, returnTo, fallbackOrigin)
}

const MAX_VERIFY_EMAIL_BODY_BYTES = 8192

async function readVerifyEmailForm(
  request: Request,
): Promise<{ token: string; returnToRaw: string }> {
  const contentLength = Number(request.headers.get('Content-Length'))
  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_VERIFY_EMAIL_BODY_BYTES
  ) {
    return { token: '', returnToRaw: '' }
  }
  const contentType = (request.headers.get('Content-Type') ?? '').toLowerCase()
  const raw = await request.text().catch(() => '')
  if (raw.length > MAX_VERIFY_EMAIL_BODY_BYTES) {
    return { token: '', returnToRaw: '' }
  }
  if (contentType.includes('application/json')) {
    try {
      const body = JSON.parse(raw) as Record<string, unknown>
      return {
        token: typeof body?.token === 'string' ? body.token : '',
        returnToRaw: typeof body?.returnTo === 'string' ? body.returnTo : '',
      }
    } catch {
      return { token: '', returnToRaw: '' }
    }
  }
  const params = new URLSearchParams(raw)
  return {
    token: params.get('token') ?? '',
    returnToRaw: params.get('returnTo') ?? '',
  }
}

interface VerificationRow {
  userId: string
  email: string
  expiresAt: string
}

/** The account a confirm link is for, or why the link is no good. Reading it
 *  doesn't use it up. */
async function accountForConfirmLink(
  env: Env,
  tokenHash: string,
): Promise<UserRow | 'invalid_or_used' | 'expired'> {
  const row = await env.DB.prepare(
    'SELECT userId, email, expiresAt FROM emailVerifications WHERE tokenHash = ?',
  )
    .bind(tokenHash)
    .first<VerificationRow>()
  if (!row) return 'invalid_or_used'
  if (Date.parse(row.expiresAt) < Date.now()) return 'expired'
  const user = await findUserById(env.DB, row.userId)
  // The address must still be the one the token was minted for.
  if (!user || user.email?.toLowerCase() !== row.email.toLowerCase()) {
    return 'invalid_or_used'
  }
  return user
}

/**
 * POST /api/auth/verify-email — the two steps behind the mailed link.
 *
 * The button on the confirm page is a plain form. It hands the link to the
 * app, unused, in the fragment (#everify=): only the app knows whether this
 * browser is signed in, because the session lives in the app's own storage.
 *
 * The app then asks here as JSON, with the session it holds. Signed in to the
 * link's account, the address is confirmed and the account stays exactly as
 * it is: the password and every device. Signed in to nothing, or to something
 * else, the answer is 409 `sign_in_first` and the link stays good. It names
 * the address, and whether the account has a password to ask for. A sign-in
 * with a mailed code confirms the address by itself (handleEmailCodeVerify).
 */
async function handleConfirmVerifyEmail(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const fromApp = (request.headers.get('Content-Type') ?? '')
    .toLowerCase()
    .includes('application/json')
  const { token, returnToRaw } = await readVerifyEmailForm(request)
  const returnTo = isAllowedReturnTo(returnToRaw, env)
    ? returnToRaw
    : fallbackAppOrigin(env)
  const land = (fragment: string): Response =>
    new Response(null, {
      status: 303,
      headers: { Location: `${returnTo}/#${fragment}` },
    })
  const fail = (reason: string): Response =>
    fromApp
      ? respond({ error: reason }, { status: 410 })
      : land(`everified_error=${encodeURIComponent(reason)}`)

  if (token === '') return fail('missing_token')
  const tokenHash = await sha256b64url(token)
  const user = await accountForConfirmLink(env, tokenHash)
  if (typeof user === 'string') return fail(user)

  if (user.emailVerified !== 1) {
    if (!fromApp) return land(`everify=${encodeURIComponent(token)}`)
    const auth = await getAuth(request, env)
    if (auth?.userId !== user.id) {
      return respond(
        {
          error: 'sign_in_first',
          email: user.email,
          password: user.passwordHash !== null,
        },
        { status: 409 },
      )
    }
  }

  // Used up atomically: of two requests with the same link, one confirms.
  const used = await env.DB.prepare(
    'DELETE FROM emailVerifications WHERE tokenHash = ? RETURNING userId',
  )
    .bind(tokenHash)
    .first<{ userId: string }>()
  if (!used) return fail('invalid_or_used')
  await confirmAddress(env, user)
  return fromApp ? respond({ ok: true }) : land('everified=1')
}

/** Write down that the confirm link did its work for `user`. */
async function confirmAddress(env: Env, user: UserRow): Promise<void> {
  // The link has just proved the inbox, which is all the launch gift asks
  // (launch-offer.ts), so it is claimed on that proof, ahead of the flag.
  await claimLaunchGift(env, user.id, { provenEmail: user.email ?? undefined })
  const verifiedNow = nowIso()
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE users SET ${CONFIRM_ADDRESS}, updatedAt = ? WHERE id = ?`,
    ).bind(verifiedNow, verifiedNow, user.id),
    // Neither can be set up before an address is confirmed.
    ...(user.emailVerified !== 1
      ? ['webauthnCredentials', 'totpCredentials', 'recoveryCodes'].map(
          (table) =>
            env.DB.prepare(`DELETE FROM ${table} WHERE userId = ?`).bind(
              user.id,
            ),
        )
      : []),
  ])
  // A fresh confirm link (confirm-reminders.ts) worked if its account
  // confirms afterwards, whichever link did it. Only that account's row, and
  // only once. A measurement, so a failure here must never cost anybody
  // their confirmation.
  try {
    await env.DB.prepare(
      'UPDATE confirmReminderSends SET confirmedAt = ? WHERE userId = ? AND confirmedAt IS NULL',
    )
      .bind(nowIso(), user.id)
      .run()
  } catch (err) {
    console.error(`[auth] fresh-link confirm not recorded: ${String(err)}`)
  }
}

/** POST /api/auth/resend-verification (Bearer) — re-send the confirm link. */
async function handleResendVerification(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond(answer('signed_out'), { status: 401 })
  const row = await findUserById(env.DB, auth.userId)
  if (!row) return respond(answer('account_missing'), { status: 404 })
  if (!row.email) {
    return respond(answer('email_missing'), { status: 400 })
  }
  if (row.emailVerified) {
    return respond({ ok: true, alreadyVerified: true })
  }
  if (!authEmailDeliveryEnabled(env)) {
    return respond({ error: PREVIEW_EMAIL_UNAVAILABLE }, { status: 503 })
  }
  if (!env.RESEND_API_KEY) {
    return respond(answer('email_unavailable'), { status: 501 })
  }
  // Per-address cap on top of the per-IP one, same reasoning as
  // forgot-password: the IP bucket does nothing against a caller who rotates
  // addresses, and this route sends real mail to a real inbox. Unlike
  // forgot-password the 429 can be visible — the caller already proved they
  // own the account, so there is no address-existence oracle to protect.
  const addressRl = await checkRateLimit(env.DB, row.email, 'resend-email')
  if (!addressRl.allowed) return tooMany(respond, addressRl)
  // Sent after sign-up, so the account is the source: its own newest twin,
  // not a hint. Where the sign-up started no longer matters here.
  const voiceprint = await readAccountVoiceprint(env.DB, row.id).catch(
    () => null,
  )
  await sendVerificationEmail(request, env, row.id, row.email, {
    appOrigin: requestAppOrigin(request, env),
    voiceprint,
    signupSource: null,
  })
  return respond({ ok: true })
}

async function handleMe(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond(answer('signed_out'), { status: 401 })
  const row = await findUserById(env.DB, auth.userId)
  if (!row) return respond(answer('account_missing'), { status: 404 })
  const profile = await env.DB.prepare(
    'SELECT * FROM userProfiles WHERE id = ?',
  )
    .bind(auth.userId)
    .first<Record<string, unknown>>()
  // Raw D1 rows carry SQLite's 0/1 for booleans. The generic CRUD layer
  // converts via tables.ts boolCols, but this endpoint bypasses it - and the
  // account UI checks `leaderboardOptIn === true`, so an unconverted 1 read
  // as "not opted in", the checkbox always rendered unchecked, and clicking
  // it could only ever re-opt-in: opting OUT from the UI was impossible.
  const normalized =
    profile == null
      ? profile
      : {
          ...profile,
          leaderboardOptIn:
            profile.leaderboardOptIn === 1 || profile.leaderboardOptIn === true,
        }
  const testAccount = await managedStateForIdentity(env.DB, row.id, row.email)
  assertManagedTestAccountActive(testAccount)
  return respond({ user: publicUser(row, testAccount), profile: normalized })
}

/**
 * POST /api/auth/logout — sign out THIS device, and only this one.
 *
 * This used to bump `tokenVersion`, which revoked every token the account had
 * ever been issued: signing out on a phone signed out the laptop and the
 * television with it. That behaviour still exists, honestly named, at
 * /api/auth/logout-all.
 *
 * A token minted before migration 0038 carries no `sid`, so there is no row to
 * delete and no way to end it selectively. Those fall back to the old
 * behaviour rather than returning a cheerful `ok` that signs nobody out — the
 * one thing a sign-out must never do.
 */
/**
 * POST /api/auth/refresh — a fresh token for a session that is still live.
 *
 * A token lasts 30 days and nothing renewed it, so a phone left alone for a
 * month landed on a sign-in screen with no anonymous fallback: on a device
 * with no passkey that is a churn event, on exactly the people the native
 * app exists to keep. Foregrounding the app trades the token it holds for
 * one dated from now.
 *
 * The session id is carried through unchanged. Minting a NEW session here
 * would add a row per foreground and fill the account's device list with
 * entries that all describe the same phone.
 *
 * Renewal is not unlimited: past `SESSION_MAX_AGE_DAYS` the session ends here
 * rather than being handed another thirty days, so the sliding window has an
 * outer edge. The client treats this 401 the same as any other dead session
 * and asks for a sign-in.
 */
async function handleRefresh(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  // `getAuth` has already proved the signature, the token version, that the
  // account is active, and — when the token names a session — that the row is
  // still there. A token with no `sid` predates migration 0038 and names no
  // session at all, so there is nothing live behind it to extend.
  if (auth === null || auth.sessionId === undefined) {
    return respond(answer('signed_out'), { status: 401 })
  }
  const row = await findUserById(env.DB, auth.userId)
  if (row === null) return respond(answer('signed_out'), { status: 401 })
  // Renewal must be durable even when getAuth's activity touch failed. A
  // failed write reaches the worker's 500 boundary without issuing a token;
  // the client keeps its old token and can retry.
  if (!(await renewSession(env.DB, auth.sessionId, auth.userId))) {
    // Ended, not merely refused: leaving the row would keep the token it was
    // called with working for the rest of its thirty days, which turns a
    // six-month cap into a seven-month one.
    await endSession(env.DB, auth.sessionId, auth.userId)
    return respond(answer('signed_out'), { status: 401 })
  }
  const now = Math.floor(Date.now() / 1000)
  const exp = now + TOKEN_TTL_SECONDS
  const token = await signJwt(
    {
      sub: row.id,
      provider: auth.provider,
      iat: now,
      exp,
      v: row.tokenVersion ?? 1,
      sid: auth.sessionId,
    },
    env.JWT_SECRET as string,
  )
  return respond({ token, expiresAt: new Date(exp * 1000).toISOString() })
}

async function handleLogout(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond(answer('signed_out'), { status: 401 })
  if (auth.sessionId === undefined) {
    return revokeEveryToken(env, auth.userId, respond)
  }
  await endSession(env.DB, auth.sessionId, auth.userId)
  return respond({ ok: true, scope: 'device' })
}

/** The blunt instrument: every token this account holds stops verifying. */
async function revokeEveryToken(
  env: Env,
  userId: string,
  respond: Respond,
): Promise<Response> {
  await env.DB.batch([
    env.DB.prepare(
      'UPDATE users SET tokenVersion = tokenVersion + 1, updatedAt = ? WHERE id = ?',
    ).bind(nowIso(), userId),
    env.DB.prepare('DELETE FROM authSessions WHERE userId = ?').bind(userId),
  ])
  return respond({ ok: true, scope: 'all' })
}

/** POST /api/auth/logout-all — sign out everywhere, including here. */
async function handleLogoutAll(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
  return revokeEveryToken(env, auth.userId, respond)
}

/** GET /api/auth/sessions — where this account is signed in. */
async function handleListSessions(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond(answer('signed_out'), { status: 401 })
  return respond({
    sessions: await listSessions(env.DB, auth.userId, auth.sessionId ?? null),
  })
}

/**
 * DELETE /api/auth/sessions/:id — end one device from the list.
 *
 * Scoped to the caller's own rows by the DELETE itself, so naming somebody
 * else's session id finds nothing and answers 404 — it cannot be used to
 * probe which ids exist.
 */
async function handleRevokeSession(
  request: Request,
  env: Env,
  sessionId: string,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond(answer('signed_out'), { status: 401 })
  const ended = await endSession(env.DB, sessionId, auth.userId)
  if (!ended) return respond(answer('session_missing'), { status: 404 })
  return respond({ ok: true })
}

/**
 * Every table holding rows owned by a user, in deletion order (children
 * before the users row). `follows` is matched on BOTH sides so a deleted
 * account doesn't linger in other people's follow lists.
 *
 * Deliberately absent:
 *   - billingEvents — Stripe and RevenueCat event ids for webhook
 *     idempotency, and the store transactions whose period was paid
 *     (store-periods.ts), no userId column: a paid period stays paid when
 *     the account goes.
 *   - reviewAccessGrants, revenuecatSandboxGrants — counts that bound what a
 *     grant may give, with no userId column: a deleted account's grant must
 *     go on counting (review-access.ts, revenuecat-sandbox.ts).
 *   - freeSongEmailClaims — a keyed code of the email that had the month's
 *     free song, with no email and no userId column: the month's song stays
 *     taken when the account goes (free-song-email.ts). The cron deletes a
 *     row once its month is over.
 *   - mirrorEvents — keyed by an unrelated random clientId that is never
 *     linked to an account, so it isn't reachable from here (it has its own
 *     retention story).
 */
const USER_OWNED_TABLES: { table: string; column: string }[] = [
  { table: 'sessionRecords', column: 'userId' },
  // Reset tokens carry the account's email; they die with the account.
  { table: 'passwordResets', column: 'userId' },
  // So do sign-in codes: the row names the address they were mailed to.
  { table: 'loginCodes', column: 'userId' },
  // Public keys, but they name the account's devices; nothing about a deleted
  // account should survive as a list of what it signed in from.
  { table: 'webauthnCredentials', column: 'userId' },
  { table: 'challengeProgress', column: 'userId' },
  { table: 'userBadges', column: 'userId' },
  { table: 'userAchievements', column: 'userId' },
  { table: 'leaderboardEntries', column: 'userId' },
  { table: 'sharedMelodies', column: 'userId' },
  { table: 'sharedSessions', column: 'userId' },
  { table: 'userSettings', column: 'userId' },
  { table: 'userSurveyResponses', column: 'userId' },
  // Voiceprints are the account's measured voice history - personal data
  // that must not outlive the account.
  { table: 'voiceprints', column: 'userId' },
  // What someone did is as personal as what they sang.
  { table: 'userActivity', column: 'userId' },
  // The library listing that lets a second device show what its owner has:
  // song titles, durations, which stems exist and how big they are. No audio
  // (that never reaches this worker), but a list of someone's music is
  // personal data all the same, and `songManifests` declares no foreign key,
  // so nothing cascades it away. Without this line a deleted account's whole
  // library stayed in D1 forever under an id no longer belonging to anyone.
  { table: 'songManifests', column: 'userId' },
  // Private Party Games custom collections authored by the account holder.
  { table: 'partyCollections', column: 'userId' },
  // The sealed key to somebody's Drive folder. `googleDriveTokens` is
  // deliberately worker-internal (absent from tables.ts, like sessions and
  // passwordResets), which is correct for an OAuth secret but also means it
  // is invisible to every registry-driven check — so the only thing that
  // erases it is this line. Without it, deleting an account left a Google
  // refresh token in D1 keyed to a user id that no longer exists. Sealed
  // with AES-GCM, so a stolen database alone cannot use it, but an account
  // that asked to be forgotten must not keep a credential at all.
  //
  // This line drops OUR copy and nothing more. Withdrawing the grant at
  // Google is a separate act that needs the token this delete destroys,
  // so `handleDeleteMe` revokes first and this remains the guarantee that
  // the row goes even when Google cannot be reached.
  { table: 'googleDriveTokens', column: 'userId' },
  { table: 'emailVerifications', column: 'userId' },
  // League rows are per-user too: leaving them would keep a ghost entry in
  // this week's standings (rendered as Singer-<id>) and a point history for
  // an account that asked to be erased. Safe to reference unconditionally:
  // deploy-db.yml applies migrations before deploying the worker, so this
  // code never runs against a database missing migration 0005's tables.
  { table: 'leagueMembership', column: 'userId' },
  { table: 'leaguePointEvents', column: 'userId' },
  { table: 'userModerationEvents', column: 'userId' },
  // Credits and entitlements go with the account. Stripe remains the
  // authoritative financial record (and keeps its own retention), so this
  // erases our copy without destroying the accounting trail.
  { table: 'creditLedger', column: 'userId' },
  { table: 'entitlements', column: 'userId' },
  // A promo redemption names the account that claimed it. The foreign key
  // cascades, but erasure is a contract, not a side effect of one.
  { table: 'promoRedemptions', column: 'userId' },
  // That the account earned the launch offer's reward (launch-finisher.ts).
  { table: 'offerUnlocks', column: 'userId' },
  // The withdrawal consent of each pack and the withdrawal statements
  // (migration 0060). Like the ledger they go with the account: Stripe keeps
  // the Checkout Session, with its consent, and the refunds.
  { table: 'checkoutConsents', column: 'userId' },
  { table: 'withdrawals', column: 'userId' },
  // Which newsletter issues went to this account. No address is stored, but
  // a list of what somebody was sent is still a record of them, and an
  // erased account must not leave one. Same reasoning as promoRedemptions:
  // the foreign key cascades, and this line is the promise that it does.
  { table: 'newsletterSends', column: 'userId' },
  // Which account notices went to this account. The same reasoning, with
  // one difference worth writing down: the notice itself (`accountNotices`,
  // no user id) is kept, because that a breach notice went out is a record
  // we owe a regulator. Who it went to is a record of them, and goes.
  { table: 'accountNoticeSends', column: 'userId' },
  // Which fresh confirm link went to this account, and whether it confirmed.
  // The same reasoning again: a record of somebody, so it goes with them.
  { table: 'confirmReminderSends', column: 'userId' },
  { table: 'practiceMailSends', column: 'userId' },
  // An approved-but-uncollected device link names the account it would sign
  // a television into. Rows are short-lived, but the sweep only runs when
  // the NEXT device asks for a code — so with nobody linking anything, an
  // erased account's id can sit here indefinitely. Polling such a row
  // already yields nothing (the user lookup fails), but "cannot be used" is
  // not the same as "erased".
  { table: 'deviceLinkCodes', column: 'userId' },
  // Every device this account is signed in on. Leaving these behind would
  // keep a row naming a user id that no longer belongs to anyone — and, if
  // that id were ever reissued, would hand the new owner a live session.
  { table: 'authSessions', column: 'userId' },
  // The second factor and its backup codes. An encrypted TOTP secret is still
  // a credential, and an account that asked to be forgotten must not keep one.
  { table: 'totpCredentials', column: 'userId' },
  { table: 'recoveryCodes', column: 'userId' },
  // A singer's answered reports (an open one is kept unsigned, in
  // handleDeleteMe), and every report about them (0072_reports_and_blocks):
  // a note can quote the reported singer's name, and once their posts are
  // gone there is nothing left to moderate.
  { table: 'contentReports', column: 'reporterId' },
  { table: 'contentReports', column: 'targetUserId' },
  // Blocks go from both sides: a row names the blocker and the blocked.
  { table: 'userBlocks', column: 'blockerId' },
  { table: 'userBlocks', column: 'blockedId' },
]

/**
 * Hard-delete the caller's account and everything owned by it (GDPR Art. 17).
 * Irreversible, and deliberately so: a soft delete would leave exactly the
 * personal data the request is asking us to remove.
 *
 * Unspent credits are forfeited — the client confirms that before calling.
 *
 * Stripe is left alone: its checkout is `mode: 'payment'` (one-off credit
 * packs, see billing.ts), so no Stripe subscription bills a deleted account.
 * The Stripe customer object survives at Stripe under its own
 * financial-records retention; dropping `users.stripeCustomerId` with the row
 * severs our link to it.
 *
 * A store subscription is another matter. Apple or Google bills Mercury Pitch
 * Cloud until the person cancels it with them, and nothing here can; the app
 * and delete-account.html say to cancel first. Once the account is erased,
 * its customer at RevenueCat is deleted too (revenuecat-customer.ts).
 *
 * A second call with the same token 401s — `getAuth` can no longer resolve the
 * user — so this is naturally idempotent from the client's point of view.
 */
async function handleDeleteMe(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  const auth = await getAuth(request, env)
  if (!auth) return respond(answer('signed_out'), { status: 401 })
  const { userId } = auth

  // A withdrawal that still owes its refund or its acknowledgement keeps
  // the account for now: deleting it would erase the statement it is owed
  // on (withdrawal-hold.ts). The batch below checks again, atomically.
  try {
    const held = await deletionHeld(env, userId)
    if (held !== null) return respond(answer(held), { status: 409 })
  } catch {
    return respond(answer('deletion_unavailable'), { status: 503 })
  }

  // Read the email before the user row disappears. Both the shared legacy
  // grant ledger and main-DB Premium Studio membership are keyed by it.
  const userRow = await env.DB.prepare(
    'SELECT email, emailVerified FROM users WHERE id = ?',
  )
    .bind(userId)
    .first<{ email: string | null; emailVerified: number }>()
  const verifiedEmail =
    userRow?.emailVerified === 1 && userRow.email !== null
      ? userRow.email.trim().toLowerCase()
      : null

  // Purge the shared, email-keyed row first on production so an unreachable
  // shared perks binding stays retryable (503) before the user row is erased,
  // while non-production environments leave shared grants untouched.
  const purgeSharedPerks = shouldPurgeSharedPerks(env)
  let purgedPerksSnapshot: PerkGrantSnapshotRow[] = []
  if (purgeSharedPerks) {
    try {
      purgedPerksSnapshot = await purgePerksByEmail(env, verifiedEmail)
    } catch {
      return respond(answer('deletion_unavailable'), { status: 503 })
    }
  }

  // Before the batch below erases the row: revoking needs the token it is
  // about to delete, so this is the only order that can withdraw the grant
  // at all. Best effort inside, so Google being unreachable cannot block
  // somebody's deletion -- and USER_OWNED_TABLES still lists the table, so
  // the row goes even if this whole step fails.
  try {
    await revokeAndForgetDriveToken(env, userId)
  } catch {
    // The registry deletion below is the guarantee; this was the courtesy.
  }

  // Same shape, different obligation: App Store 5.1.1(v) requires an app
  // offering Sign in with Apple to call Apple's revoke endpoint when the
  // account is deleted, and the refresh token that does it lives on the row
  // this handler is about to erase. Apple's own guidance is that deletion
  // completes whether or not the call succeeds, so it stays best-effort.
  try {
    await revokeAndForgetAppleGrant(env, userId)
  } catch {
    // Deleting the row below removes our copy regardless.
  }

  // Every statement changes nothing while a withdrawal of the account
  // still owes its buyer (unlessOwed): one written since the check above
  // keeps all of the account, never half of it.
  const statements = [
    // A report still open when its reporter leaves stays in the owner's
    // queue, unsigned: it is about somebody else, and still owed an answer.
    // Before the registry's DELETE below, which takes the rest of theirs.
    env.DB.prepare(
      unlessOwed(
        `UPDATE contentReports SET reporterId = 'erased:' || id WHERE reporterId = ? AND status = 'open'`,
        '?1',
      ),
    ).bind(userId),
    ...USER_OWNED_TABLES.map(({ table, column }) =>
      env.DB.prepare(
        unlessOwed(`DELETE FROM "${table}" WHERE "${column}" = ?`, '?1'),
      ).bind(userId),
    ),
    // Capability-mint audit rows identify the account and its private Jam
    // room. They have no useful anonymous lifecycle context once the issuing
    // account and capability rows are erased.
    env.DB.prepare(
      unlessOwed(
        `DELETE FROM premiumPerkAudit
        WHERE actorType = 'user' AND actorId = ?1`,
        '?1',
      ),
    ).bind(userId),
    // Preserve non-user lifecycle audit while removing the deleted account
    // as an actor (for example, an authenticated Premium Studio operator).
    env.DB.prepare(
      unlessOwed(
        `UPDATE premiumPerkAudit SET actorId = NULL WHERE actorId = ?1`,
        '?1',
      ),
    ).bind(userId),
    ...(verifiedEmail === null
      ? []
      : [
          // Membership is an email-keyed entitlement, not historical
          // account state. Hard-delete active and revoked rows alike so a
          // later account registering the same address cannot inherit it.
          env.DB.prepare(
            unlessOwed(
              `DELETE FROM premiumSupporterGroupMembers
              WHERE email = ?1 COLLATE NOCASE`,
              '?2',
            ),
          ).bind(verifiedEmail, userId),
          // Premium Studio audit remains useful after erasure, but it must
          // not retain the member's address in either its actor, entity key,
          // or structured details. Preserve the group and action context.
          env.DB.prepare(
            unlessOwed(
              `UPDATE premiumPerkAudit
                SET actorId = CASE
                      WHEN actorId = ?1 COLLATE NOCASE THEN NULL
                      ELSE actorId
                    END,
                    entityId = CASE
                      WHEN entityType = 'supporter-group-member'
                       AND json_extract(detailsJson, '$.email') = ?1 COLLATE NOCASE
                      THEN COALESCE(
                        json_extract(detailsJson, '$.groupId') || ':[erased]',
                        'supporter-group-member:[erased]'
                      )
                      ELSE entityId
                    END,
                    detailsJson = CASE
                      WHEN entityType = 'supporter-group-member'
                       AND json_extract(detailsJson, '$.email') = ?1 COLLATE NOCASE
                      THEN json_remove(detailsJson, '$.email')
                      ELSE detailsJson
                    END
              WHERE actorId = ?1 COLLATE NOCASE
                 OR (
                   entityType = 'supporter-group-member'
                   AND json_extract(detailsJson, '$.email') = ?1 COLLATE NOCASE
                 )`,
              '?2',
            ),
          ).bind(verifiedEmail, userId),
        ]),
    env.DB.prepare(
      unlessOwed(
        'DELETE FROM follows WHERE userId = ? OR followedUserId = ?',
        '?1',
      ),
    ).bind(userId, userId),
    env.DB.prepare(
      unlessOwed('DELETE FROM userProfiles WHERE id = ?', '?1'),
    ).bind(userId),
    env.DB.prepare(unlessOwed('DELETE FROM users WHERE id = ?', '?1')).bind(
      userId,
    ),
  ]

  // One batch so a mid-way failure can't strand a user row without its data
  // (or, worse, orphaned data without its user). Restore snapshotted shared
  // perks only when the user row remains in place after a hold or error.
  const restorePerksIfUserRemains = async (
    assumeRemainsOnError: boolean,
  ): Promise<void> => {
    if (purgedPerksSnapshot.length === 0) return
    const remaining = await findUserById(env.DB, userId).catch(() =>
      assumeRemainsOnError ? ({ id: userId } as UserRow) : null,
    )
    if (remaining !== null) {
      await restorePerksSnapshot(env, purgedPerksSnapshot).catch(
        (restoreErr) => {
          console.error(
            `[perks] failed to restore shared perk grants (${purgedPerksSnapshot.length}): ${String(restoreErr)}`,
          )
        },
      )
    }
  }

  let results: D1Result[]
  try {
    results = await env.DB.batch(statements)
  } catch (err) {
    await restorePerksIfUserRemains(true)
    throw err
  }
  if (results.at(-1)?.meta.changes === 0) {
    await restorePerksIfUserRemains(false)
    return deletionRefusedLate(env, userId, respond)
  }

  // Only now: a deletion held or refused above keeps the account, and its
  // purchase history at RevenueCat with it. Bounded, and best effort: no
  // answer from RevenueCat changes this one.
  try {
    await forgetRevenueCatCustomer(env, userId)
  } catch {
    // It never throws by design; should it, the account is erased all the same.
  }

  return respond({ ok: true, deleted: userId })
}

/**
 * The deletion batch changed nothing: a withdrawal written while it ran
 * still owes its buyer (withdrawal-hold.ts), so the account stays whole,
 * and the buyer reads what the check before it would have said. An account
 * deleted meanwhile by another request is deleted.
 */
async function deletionRefusedLate(
  env: Env,
  userId: string,
  respond: Respond,
): Promise<Response> {
  const unavailable = () =>
    respond(answer('deletion_unavailable'), { status: 503 })
  try {
    const held = await deletionHeld(env, userId)
    if (held !== null) return respond(answer(held), { status: 409 })
    const user = await env.DB.prepare('SELECT id FROM users WHERE id = ?')
      .bind(userId)
      .first<{ id: string }>()
    return user === null
      ? respond({ ok: true, deleted: userId })
      : unavailable()
  } catch {
    return unavailable()
  }
}

/** Route /api/auth/* requests. Returns null when the path doesn't match. */
export async function handleAuth(
  request: Request,
  env: Env,
  pathname: string,
  respond: Respond,
  ctx?: ExecutionContext,
): Promise<Response | null> {
  if (!pathname.startsWith('/api/auth/')) return null
  if (!env.JWT_SECRET) {
    return respond({ error: 'JWT_SECRET not configured' }, { status: 500 })
  }

  const route = pathname.slice('/api/auth/'.length)

  if (route === 'me' && request.method === 'GET') {
    return handleMe(request, env, respond)
  }
  if (route === 'me' && request.method === 'DELETE') {
    const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
    const rl = await checkRateLimit(env.DB, ip, 'delete-account')
    if (!rl.allowed) return tooMany(respond, rl)
    return handleDeleteMe(request, env, respond)
  }
  if (route === 'logout' && request.method === 'POST') {
    return handleLogout(request, env, respond)
  }
  if (route === 'sessions' && request.method === 'GET') {
    const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
    const rl = await checkRateLimit(env.DB, ip, 'sessions')
    if (!rl.allowed) return tooMany(respond, rl)
    return handleListSessions(request, env, respond)
  }
  if (route.startsWith('sessions/') && request.method === 'DELETE') {
    const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
    const rl = await checkRateLimit(env.DB, ip, 'sessions')
    if (!rl.allowed) return tooMany(respond, rl)
    return handleRevokeSession(
      request,
      env,
      decodePathSegment(route.slice('sessions/'.length)),
      respond,
    )
  }
  if (
    route === 'google/start' &&
    (request.method === 'GET' || request.method === 'POST')
  ) {
    const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
    const rl = await checkRateLimit(env.DB, ip, 'google-start')
    if (!rl.allowed) return tooMany(respond, rl)
    return handleGoogleStart(request, env, respond)
  }
  if (route === 'google/callback' && request.method === 'GET') {
    // Reached before the POST-only gate below, so it needs its own bucket:
    // `resolveGoogleUser` can create a user, which makes this the one
    // user-creating route that would otherwise have no cap at all. A real
    // code exchange is required, so the limit only has to bound a loop.
    const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
    const rl = await checkRateLimit(env.DB, ip, 'google-callback')
    if (!rl.allowed) return tooMany(respond, rl)
    return handleGoogleCallback(request, env)
  }
  if (route === 'drive/status' && request.method === 'GET') {
    return handleDriveStatus(request, env, respond)
  }
  if (route === 'drive' && request.method === 'DELETE') {
    return handleDriveDisconnect(request, env, respond)
  }
  if (route === 'device/pending' && request.method === 'GET') {
    const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
    const rl = await checkRateLimit(env.DB, ip, 'device-pending')
    if (!rl.allowed) return tooMany(respond, rl)
    return handleDeviceLinkPending(request, env, respond)
  }
  if (route === 'verify-email' && request.method === 'GET') {
    const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
    const rl = await checkRateLimit(env.DB, ip, 'verify-email')
    if (!rl.allowed) return tooMany(respond, rl)
    return handleVerifyEmail(request, env)
  }
  if (route === 'reset-password' && request.method === 'GET') {
    const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
    const rl = await checkRateLimit(env.DB, ip, 'reset-password')
    if (!rl.allowed) return tooMany(respond, rl)
    return handleResetPasswordCheck(request, env, respond)
  }
  if (request.method !== 'POST') {
    return respond({ error: 'Method not allowed' }, { status: 405 })
  }

  // Rate limiting on auth POST endpoints
  const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
  const rl = await checkRateLimit(env.DB, ip, route)
  if (!rl.allowed) return tooMany(respond, rl)

  // Anonymous provisioning also carries a daily tier. The per-minute cap
  // bounds a burst but says nothing about a slow script: 30/min sustained is
  // 43k identities a day from one address, which is what the junk-user
  // population looked like.
  if (route === 'anonymous') {
    const daily = await checkRateLimit(env.DB, ip, 'anonymous-day')
    if (!daily.allowed) return tooMany(respond, daily)
  }

  // These don't need a body
  if (route === 'logout') {
    return handleLogout(request, env, respond)
  }
  if (route === 'logout-all') {
    return handleLogoutAll(request, env, respond)
  }
  // Listed here, with the bodyless routes, so a client that sends no body at
  // all is answered rather than 400'd on a JSON parse it never needed.
  if (route === 'refresh') {
    return handleRefresh(request, env, respond)
  }
  if (route === 'resend-verification') {
    return handleResendVerification(request, env, respond)
  }
  if (route === 'drive/start') {
    return handleDriveStart(request, env, respond)
  }
  if (route === 'drive/token') {
    return handleDriveToken(request, env, respond)
  }
  if (route === 'drive/finish') {
    return handleDriveFinish(request, env, respond)
  }
  if (route === 'verify-email') {
    return handleConfirmVerifyEmail(request, env, respond)
  }

  const body = await parseBody(request)
  if (!body) return respond({ error: 'Invalid JSON body' }, { status: 400 })

  if (
    route === 'register' ||
    route === 'login' ||
    route === 'forgot-password' ||
    route === 'email-code/request'
  ) {
    const turnstile = await verifyTurnstile(
      request,
      env,
      body.cfTurnstileToken as string | undefined,
    )
    if (!turnstile.ok) {
      return respond(captchaFailureBody(request, turnstile), { status: 400 })
    }
  }

  switch (route) {
    case 'anonymous':
      return handleAnonymous(request, body, env, respond)
    case 'register':
      return handleRegister(request, body, env, respond)
    case 'login':
      return handleLogin(request, body, env, respond)
    case 'google':
      return handleGoogle(request, body, env, respond)
    case 'forgot-password':
      return handleForgotPassword(request, body, env, respond, ctx)
    case 'email-code/request':
      return handleEmailCodeRequest(request, body, env, respond, ctx)
    case 'email-code/verify':
      return handleEmailCodeVerify(request, body, env, respond)
    case 'reset-password':
      return handleResetPassword(body, env, respond)
    case 'device/start':
      return handleDeviceLinkStart(body, env, respond)
    case 'device/poll':
      return handleDeviceLinkPoll(request, body, env, respond)
    case 'device/approve':
      return handleDeviceLinkApprove(request, body, env, respond)
    default:
      return respond({ error: 'Not found' }, { status: 404 })
  }
}
