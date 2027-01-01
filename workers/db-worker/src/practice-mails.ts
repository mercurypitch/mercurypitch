// ============================================================
// /api/practice-mails/* — the switch, and the link that stops them
// ============================================================
//
// POST /api/practice-mails/preference   Settings and Home, signed in
// GET  /api/practice-mails/unsubscribe  the link in every mail: asks
// POST /api/practice-mails/unsubscribe  stops them: the page's button, and a
//                                       mail program's own one (RFC 8058)
//
// Dispatched from index.ts, so that the import runs one way: this file
// imports auth.ts, never the reverse.

import { answer, tooMany } from './answer-codes'
import type { Env } from './auth'
import { b64urlEncode, checkRateLimit, getAuth, ipRateLimitKey, timingSafeEqual, } from './auth'
import { linkPage } from './newsletter'
import { allowPracticeMails, consentWords, stopPracticeMails, } from './practice-mail-consent'

type Respond = (body: object | null, init?: ResponseInit) => Response

const PREFERENCE_PATH = '/api/practice-mails/preference'
export const PRACTICE_MAIL_STOP_PATH = '/api/practice-mails/unsubscribe'

// ── The link in the mail ─────────────────────────────────────────────

/**
 * The token that stops one account's practice mails: `<userId>.<hmac>`.
 *
 * It holds for every mail that account ever got. Product updates retire their
 * old links with a fresh yes (newsletter.ts); here the page would then say
 * "stopped" while the mails go on. Nobody can make one without the secret,
 * and its prefix keeps it apart from the product updates' links.
 */
export async function practiceMailStopToken(
  secret: string,
  userId: string,
): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(`practice-mails:${userId}`),
  )
  return `${userId}.${b64urlEncode(signature)}`
}

/** The account a token names, or null. Reads no row, so a made-up token
 *  costs the database nothing and learns nothing about who has an account. */
async function accountOfToken(
  secret: string,
  token: string,
): Promise<string | null> {
  const dot = token.lastIndexOf('.')
  if (dot <= 0) return null
  const userId = token.slice(0, dot)
  const expected = await practiceMailStopToken(secret, userId)
  return timingSafeEqual(expected, token) ? userId : null
}

export async function practiceMailStopUrl(
  apiOrigin: string,
  secret: string,
  userId: string,
): Promise<string> {
  const token = await practiceMailStopToken(secret, userId)
  return `${apiOrigin}${PRACTICE_MAIL_STOP_PATH}?t=${encodeURIComponent(token)}`
}

// ── Routes ───────────────────────────────────────────────────────────

/** A GET only asks: mail programs and virus scanners open the links in a mail
 *  by themselves, and that is nobody's no. The form posts to its own address,
 *  which holds the token. */
const askPage = (): Response =>
  linkPage(
    'Stop practice mails?',
    `<p>MercuryPitch then stops writing to you about your practice. Nothing else about your account changes.</p><form method="post"><button type="submit" style="min-height:44px;padding:0 22px;border:0;border-radius:10px;background:#7cc4a6;color:#0f1115;font:600 16px/1 inherit;cursor:pointer">Stop practice mails</button></form>`,
  )

const stoppedPage = (): Response =>
  linkPage(
    'Practice mails stopped',
    `<p>You won't get any more practice mails from MercuryPitch. Nothing else about your account has changed.</p><p>You can turn them back on in Settings, under Account.</p>`,
  )

const brokenLinkPage = (): Response =>
  linkPage(
    "This link doesn't work",
    `<p>It may have been cut short on its way, so nothing has changed. You can turn practice mails off in Settings, under Account.</p>`,
    400,
  )

async function handleStop(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'POST') {
    return respond({ error: 'Method not allowed' }, { status: 405 })
  }
  if (!env.NEWSLETTER_LINK_SECRET) {
    return respond({ error: 'Not configured' }, { status: 503 })
  }
  const token = new URL(request.url).searchParams.get('t') ?? ''
  const userId = await accountOfToken(env.NEWSLETTER_LINK_SECRET, token)
  if (userId === null) return brokenLinkPage()
  if (request.method === 'GET') return askPage()
  // No rate limit: a mail provider posts many people's stops from one
  // address, and only a real link gets this far.
  await stopPracticeMails(env.DB, userId)
  return stoppedPage()
}

async function handlePreference(
  request: Request,
  env: Env,
  respond: Respond,
): Promise<Response> {
  if (request.method !== 'POST') {
    return respond({ error: 'Method not allowed' }, { status: 405 })
  }
  const auth = await getAuth(request, env)
  if (!auth || auth.provider === 'anonymous') {
    return respond(answer('signed_out'), { status: 401 })
  }
  const rl = await checkRateLimit(
    env.DB,
    ipRateLimitKey(request.headers.get('CF-Connecting-IP')),
    'practice-mail-preference',
  )
  if (!rl.allowed) return tooMany(respond, rl)

  const body = await request
    .json<{ optIn?: unknown; source?: unknown; words?: unknown } | null>()
    .catch(() => null)
  if (body?.optIn === false) {
    await stopPracticeMails(env.DB, auth.userId)
    return respond({ ok: true, optIn: false })
  }
  const words = consentWords(body?.words)
  const source = body?.source
  if (
    body?.optIn !== true ||
    words === null ||
    (source !== 'settings' && source !== 'home')
  ) {
    return respond(
      { error: 'A yes needs optIn, its source and the words it was given to' },
      { status: 400 },
    )
  }
  await allowPracticeMails(env.DB, auth.userId, source, words)
  return respond({ ok: true, optIn: true })
}

export async function handlePracticeMailRoute(
  request: Request,
  env: Env,
  pathname: string,
  respond: Respond,
): Promise<Response | null> {
  if (pathname === PREFERENCE_PATH) {
    return handlePreference(request, env, respond)
  }
  if (pathname === PRACTICE_MAIL_STOP_PATH)
    return handleStop(request, env, respond)
  return null
}
