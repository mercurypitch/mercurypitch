// ============================================================
// Login Return — safe same-origin return path after #/login
// ============================================================

const LOGIN_RETURN_KEY = 'mp:loginReturn'
const SAFE_RETURN_RE = /^\/(?!\/)[^\r\n\\]*$/
const MAX_RETURN_LEN = 200

/** Accepts only same-origin relative paths (e.g. /P/ABCD2345), never //host or schemes. */
export function safeLoginReturn(raw: string | null): string | null {
  if (raw === null || raw === '' || raw.length > MAX_RETURN_LEN) return null
  return SAFE_RETURN_RE.test(raw) ? raw : null
}

export function stashLoginReturn(path: string | null): void {
  try {
    const safe = safeLoginReturn(path)
    if (safe === null) sessionStorage.removeItem(LOGIN_RETURN_KEY)
    else sessionStorage.setItem(LOGIN_RETURN_KEY, safe)
  } catch {
    // Storage unavailable (private mode).
  }
}

export function peekLoginReturn(): string | null {
  try {
    return safeLoginReturn(sessionStorage.getItem(LOGIN_RETURN_KEY))
  } catch {
    return null
  }
}

export function takeLoginReturn(): string | null {
  const path = peekLoginReturn()
  stashLoginReturn(null)
  return path
}
