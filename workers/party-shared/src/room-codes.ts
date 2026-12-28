// ============================================================
// Party room codes & request guards — shared by karaoke and games workers
// ============================================================

/** Unambiguous alphabet: no 0/O/1/I, so a code read off a TV across the room
 * survives being typed. Length 32 divides 256 evenly for bias-free sampling. */
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const CODE_LENGTH = 8
export const TOKEN_LENGTH = 20

export function randomCode(length: number): string {
  const bytes = new Uint8Array(length)
  // eslint-disable-next-line no-restricted-globals -- the Workers runtime's Web Crypto global
  crypto.getRandomValues(bytes)
  let out = ''
  for (const byte of bytes) out += CODE_ALPHABET[byte % CODE_ALPHABET.length]
  return out
}

export function normalizeCode(raw: string): string | null {
  const code = raw.toUpperCase().replace(/-/g, '')
  if (code.length !== CODE_LENGTH) return null
  for (const ch of code) if (!CODE_ALPHABET.includes(ch)) return null
  return code
}

/** Constant-time token check so host and TV secrets do not leak by timing. */
export function sameToken(given: string, expected: string): boolean {
  if (given.length !== expected.length || expected === '') return false
  let diff = 0
  for (let i = 0; i < given.length; i += 1) {
    diff |= given.charCodeAt(i) ^ expected.charCodeAt(i)
  }
  return diff === 0
}

/** A browser call must come from this worker's own host. A missing Origin
 * passes for room creation, which some TV browsers omit. */
export function originMismatch(request: Request): boolean {
  const origin = request.headers.get('Origin')
  if (origin === null) return false
  try {
    return new URL(origin).host !== new URL(request.url).host
  } catch {
    return true
  }
}

export function cleanName(
  raw: string,
  maxLength = 24,
  fallback = 'Guest',
): string {
  const name = raw
    .replace(/\p{Cc}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
    .trim()
  return name === '' ? fallback : name
}
