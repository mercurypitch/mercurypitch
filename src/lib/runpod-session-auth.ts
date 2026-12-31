// ============================================================
// RunPod session capabilities & log redaction
// ============================================================
// Encodes, signs, and verifies stateless RunPod session capability ids
// (`rp_<tier>_<jobId>.<ownerTag>.<mac>`), and scrubs capability suffixes,
// audio filenames, and admin-path email addresses before Worker log output.

/** Prefix marking a session id as RunPod-backed. */
export const RUNPOD_SESSION_PREFIX = 'rp_'

/** Server-side separation tiers, each backed by its own RunPod endpoint. */
export type RunpodTier = 'gpu' | 'cpu'

const LOGGED_STEM_KEYS = new Set([
  'vocal',
  'instrumental',
  'drums',
  'bass',
  'guitar',
  'piano',
  'other',
])

export function isRunpodSessionId(sessionId: string): boolean {
  return sessionId.startsWith(RUNPOD_SESSION_PREFIX)
}

export function toSessionId(tier: RunpodTier, jobId: string): string {
  return `${RUNPOD_SESSION_PREFIX}${tier}_${jobId}`
}

/** Recover {tier, jobId} (and optional signed capability parts) from a session id, or null if it isn't ours. */
export function parseSession(sessionId: string): {
  tier: RunpodTier
  jobId: string
  ownerTag?: string
  mac?: string
  hasTag?: boolean
} | null {
  const m = sessionId.match(
    /^rp_(gpu|cpu)_([A-Za-z0-9_-]{1,80})(?:\.([A-Za-z0-9_-]{1,64})(?:\.([A-Za-z0-9_-]{1,64}))?)?$/,
  )
  if (!m) return null
  if (m[3] === undefined) {
    return { tier: m[1] as RunpodTier, jobId: m[2]! }
  }
  return {
    tier: m[1] as RunpodTier,
    jobId: m[2]!,
    ownerTag: m[3],
    mac: m[4],
    hasTag: true,
  }
}

const SESSION_MAC_DOMAIN = 'mp-uvr-session-v1'
const SESSION_OWNER_DOMAIN = 'mp-uvr-owner-v1'

function b64urlEncodeBytes(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return globalThis
    .btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

function b64urlDecodeBytes(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4))
  try {
    const bin = globalThis.atob(
      input.replace(/-/g, '+').replace(/_/g, '/') + pad,
    )
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    return null
  }
}

async function importSessionMacKey(secret: string): Promise<CryptoKey> {
  return globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

async function computeOwnerTag(userId: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${SESSION_OWNER_DOMAIN}:${userId}`),
  )
  return b64urlEncodeBytes(new Uint8Array(digest)).slice(0, 12)
}

/** Mint a signed session capability (`rp_<tier>_<jobId>.<ownerTag>.<mac>`). */
export async function signRunpodSessionId(
  tier: RunpodTier,
  jobId: string,
  userId: string,
  secret: string,
): Promise<string> {
  const ownerTag = await computeOwnerTag(userId)
  const key = await importSessionMacKey(secret)
  const payload = new TextEncoder().encode(
    `${SESSION_MAC_DOMAIN}:${tier}:${ownerTag}:${jobId}`,
  )
  const sig = await globalThis.crypto.subtle.sign('HMAC', key, payload)
  return `${toSessionId(tier, jobId)}.${ownerTag}.${b64urlEncodeBytes(new Uint8Array(sig))}`
}

export interface RunpodSessionAuth {
  userId?: string
  secret?: string
  requireSigned?: boolean
  /** Epoch ms when the one-time rollout window for unsigned reads closes. */
  unsignedReadSunsetMs?: number
}

async function verifySessionCapabilityMac(
  tier: RunpodTier,
  jobId: string,
  ownerTag: string,
  mac: string,
  secret: string,
): Promise<boolean> {
  if (ownerTag.length !== 12 || mac.length !== 43 || secret === '') return false
  const sigBytes = b64urlDecodeBytes(mac)
  if (sigBytes === null) return false
  const sigBuffer = new ArrayBuffer(sigBytes.byteLength)
  new Uint8Array(sigBuffer).set(sigBytes)
  const key = await importSessionMacKey(secret)
  const payload = new TextEncoder().encode(
    `${SESSION_MAC_DOMAIN}:${tier}:${ownerTag}:${jobId}`,
  )
  return globalThis.crypto.subtle.verify('HMAC', key, sigBuffer, payload)
}

export async function issueRunpodSessionId(
  tier: RunpodTier,
  jobId: string,
  auth?: RunpodSessionAuth,
): Promise<string> {
  return auth?.userId !== undefined &&
    auth.userId !== '' &&
    auth.secret !== undefined &&
    auth.secret !== ''
    ? signRunpodSessionId(tier, jobId, auth.userId, auth.secret)
    : toSessionId(tier, jobId)
}

/** One-time rollout grace window after signed session ids first handle UVR traffic
 *  on an environment, covering R2's 24 h stem retention for pre-deploy jobs. */
export const UNSIGNED_READ_ROLLOUT_GRACE_MS = 36 * 60 * 60 * 1000

/** KV key storing the epoch-ms timestamp when signed UVR session ids rolled out. */
export const UNSIGNED_READ_ROLLOUT_KV_KEY = 'uvr:signed-rollout-at'

const SIGNED_CAPABILITY_RE =
  /\b(rp_(?:gpu|cpu)_[A-Za-z0-9_-]{1,128})\.[A-Za-z0-9_-]{12}\.[A-Za-z0-9_-]{43}\b/g

function maskSegmentEmails(segment: string): string {
  if (segment.length > 256) return '[redacted]'
  let decoded = segment
  try {
    decoded = decodeURIComponent(segment)
  } catch {
    /* keep raw segment on malformed percent encoding */
  }
  if (!decoded.includes('@')) return segment
  return decoded.replace(
    /([A-Za-z0-9._%+-])([A-Za-z0-9._%+-]{0,128})@([A-Za-z0-9.-]{1,128}\.[A-Za-z]{2,24})/g,
    (_whole, first: string, _rest: string, domain: string) =>
      `${first}***@${domain}`,
  )
}

function extractLoggedStemLabel(rawRest: string): string {
  if (rawRest === '' || rawRest === '/') return ''
  const trimmed = rawRest.startsWith('/') ? rawRest.slice(1) : rawRest
  let decoded = trimmed
  try {
    decoded = decodeURIComponent(trimmed)
  } catch {
    return '/[stem]'
  }
  const nestedMatch = decoded.match(/^\/?api\/uvr\/output\/[^/]+\/(.+)$/)
  const candidate = (nestedMatch ? nestedMatch[1]! : decoded).toLowerCase()
  return LOGGED_STEM_KEYS.has(candidate) ? `/${candidate}` : '/[stem]'
}

/** Strip signed capability suffixes, double-prefixed download filenames, and
 *  admin-path email addresses from Worker request paths before logging. */
export function redactUvrPathname(pathname: string): string {
  const m = pathname.match(
    /^(\/api\/uvr\/(status|output|session)\/)([^/]+)(.*)$/,
  )
  if (m) {
    const parsed = parseSession(m[3]!)
    if (parsed !== null) {
      const base = `${m[1]}${toSessionId(parsed.tier, parsed.jobId)}`
      if (m[2] === 'output') {
        return `${base}${extractLoggedStemLabel(m[4] ?? '')}`
      }
      return `${base}${(m[4] ?? '').replace(SIGNED_CAPABILITY_RE, '$1')}`
    }
  }
  let out = pathname.replace(SIGNED_CAPABILITY_RE, '$1')
  if (
    out.startsWith('/api/admin/') ||
    out.startsWith('/api/admin-proxy/') ||
    out.includes('%40') ||
    out.includes('@')
  ) {
    out = out.split('/').map(maskSegmentEmails).join('/')
  }
  return out
}

/** Scrub local input paths, audio filenames, and signed capability ids from RunPod error logs. */
export function sanitizeRunpodErrorForLog(text: string): string {
  return text
    .replace(SIGNED_CAPABILITY_RE, '$1')
    .replace(/\/tmp\/[^\s)'":]+/g, '/tmp/[audio]')
    .replace(
      /[A-Za-z0-9 ._()[\]&+',-]*\.(?:mp3|wav|flac|m4a|ogg|aac|opus|webm|mp4|aiff|wma)\b/gi,
      '[audio]',
    )
}

/** Evaluate access to a RunPod session across `read`, `cancel`, and `reuse`. */
export async function canAccessRunpodSession(
  sessionId: string,
  mode: 'read' | 'cancel' | 'reuse',
  auth?: RunpodSessionAuth,
): Promise<boolean> {
  if (auth === undefined || auth.secret === undefined || auth.secret === '') {
    return true
  }
  const parsed = parseSession(sessionId)
  if (parsed === null) return false
  if (parsed.hasTag !== true) {
    if (mode !== 'read') return false
    if (auth.requireSigned === true) return false
    return (
      auth.unsignedReadSunsetMs !== undefined &&
      Date.now() < auth.unsignedReadSunsetMs
    )
  }
  if (
    parsed.ownerTag === undefined ||
    parsed.mac === undefined ||
    !(await verifySessionCapabilityMac(
      parsed.tier,
      parsed.jobId,
      parsed.ownerTag,
      parsed.mac,
      auth.secret,
    ))
  ) {
    return false
  }
  if (mode === 'read') return true
  return (
    auth.userId !== undefined &&
    auth.userId !== '' &&
    parsed.ownerTag === (await computeOwnerTag(auth.userId))
  )
}
