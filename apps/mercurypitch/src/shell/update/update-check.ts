// ============================================================
// The version floor's check: asked at start, on return and after a stray 426
// ============================================================
//
// A native build tells the API its version with every request (the header of
// src/lib/app-version.ts) and asks GET /api/app/floor whether that version is
// still served. The db-worker refuses a build below its platform's floor with
// a 426 on every route; this check is the one arbiter of the block
// (update-block.ts): only its own answer raises it, and only with the floor's
// error in the body, so a 426 from a proxy or a captive portal covers
// nothing. A served answer lifts it. Anything else, a server error, no answer
// or a deadline, changes nothing.
//
// When it asks: at a cold start, once the identity is read; on every return
// to the foreground (`visibilitychange`, as session-refresh.ts does); when
// the network comes back (`online`); and at once after a 426 to any other
// call, which raises nothing by itself. One check at a time: a check out
// already answers all of them. Never while the device says it is offline,
// so a launch in airplane mode sends nothing and says nothing, as before.
//
// The header goes in first (sendAppVersion, before anything in the boot can
// send a request), and the check later, beside the session refresh: the
// first frame never waits for a server. Without an identity, the web preview
// or a plugin that failed, the check never asks and nothing is ever blocked.

import { fetchWithDeadline, setApiAnswerHook, setApiRequestHeader, } from '@/db/api-fetch'
import { APP_FLOOR_PATH, APP_UPDATE_REQUIRED_ERROR, APP_UPDATE_REQUIRED_STATUS, APP_VERSION_HEADER, } from '@/lib/app-version'
import { API_BASE_URL } from '@/lib/defaults'
import type { AppIdentity } from '../../infrastructure/app-identity'
import { versionClaim } from '../../infrastructure/app-identity'
import { liftUpdateBlock, raiseUpdateBlock } from './update-block'

/** What an ask of the check came to. */
export type FloorAnswer =
  /** The floor's refusal: the block is raised. */
  | { readonly kind: 'refused' }
  /** Any other answer, by its status. A 2xx lifted the block. */
  | { readonly kind: 'answered'; readonly status: number }
  /** No answer: the network, a deadline, the API left alone for a while. */
  | { readonly kind: 'no-answer' }
  /** No identity to ask with: nothing was sent. */
  | { readonly kind: 'no-identity' }

/** What the check asks with: the binary's identity and the API's base. */
interface Asking {
  readonly identity: Promise<AppIdentity | null>
  readonly apiBase: string
}

let asking: Asking | null = null
let inFlight: Promise<unknown> | null = null

/**
 * From now on, every request to the API carries this binary's version, once
 * the identity is read. Call it before anything can send a request. Returns
 * the way to stop.
 */
export function sendAppVersion(
  identity: Promise<AppIdentity | null>,
  apiBase: string | undefined = API_BASE_URL,
): () => void {
  if (apiBase === undefined || apiBase === '') return () => undefined
  setApiRequestHeader({
    origin: apiBase,
    name: APP_VERSION_HEADER,
    value: identity.then((found) =>
      found === null ? null : versionClaim(found),
    ),
  })
  return () => {
    setApiRequestHeader(null)
  }
}

/**
 * Ask whether the API serves this version now, on every return to the
 * foreground, when the network comes back and after a stray 426. Nothing
 * waits for the answer. Returns the way to stop.
 */
export function installUpdateCheck(
  identity: Promise<AppIdentity | null>,
  apiBase: string | undefined = API_BASE_URL,
): () => void {
  if (apiBase === undefined || apiBase === '') return () => undefined
  const setup: Asking = { identity, apiBase }
  asking = setup
  inFlight = null
  setApiAnswerHook({ origin: apiBase, heard: hearAnswer })
  const onVisibility = (): void => {
    if (document.visibilityState === 'visible') check()
  }
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('online', check)
  // A cold start is a return to the foreground, after the longest absence.
  check()
  return () => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('online', check)
    if (asking === setup) {
      setApiAnswerHook(null)
      asking = null
      inFlight = null
    }
  }
}

/**
 * The Developer row's ask: the real check, claiming iOS's version 0.0.0 with
 * this binary's build, which only the dev server's probe refuses. On Android
 * too, since the server reads the claim, not the device. Its answer takes the
 * check's own path, so the floor's refusal raises the block, and the screen
 * shows the version installed.
 */
export async function askAsVersionZero(): Promise<FloorAnswer> {
  const setup = asking
  if (setup === null) return { kind: 'no-identity' }
  const identity = await setup.identity
  if (identity === null) return { kind: 'no-identity' }
  return ask(setup, identity, {
    claim: versionClaim({ ...identity, platform: 'ios', version: '0.0.0' }),
  })
}

/** A 426 to a call other than the check asks the check, which decides. */
function hearAnswer(url: string, status: number): void {
  if (status !== APP_UPDATE_REQUIRED_STATUS) return
  if (pathOf(url) === APP_FLOOR_PATH) return
  check()
}

/** Ask the check, unless one is out already: that one answers this too. */
function check(): void {
  const setup = asking
  if (setup === null || inFlight !== null) return
  const asked = setup.identity.then((identity) => {
    if (identity === null) return undefined
    // An offline launch sends nothing, as before; `online` asks again.
    if (navigator.onLine === false) return undefined
    return ask(setup, identity, {})
  })
  inFlight = asked
  void asked.finally(() => {
    if (inFlight === asked) inFlight = null
  })
}

/** One request to the check route, and what its answer does to the block. */
async function ask(
  setup: Asking,
  identity: AppIdentity,
  how: { claim?: string },
): Promise<FloorAnswer> {
  let response: Response
  try {
    response = await fetchWithDeadline(
      `${setup.apiBase}${APP_FLOOR_PATH}`,
      how.claim === undefined
        ? undefined
        : { headers: { [APP_VERSION_HEADER]: how.claim } },
      // The row is a person's press; the check is the app's own call.
      { userAction: how.claim !== undefined },
    )
  } catch {
    return { kind: 'no-answer' }
  }
  if (response.status === APP_UPDATE_REQUIRED_STATUS) {
    if (!(await isTheFloorsRefusal(response))) {
      return { kind: 'answered', status: response.status }
    }
    if (asking === setup) {
      raiseUpdateBlock({
        platform: identity.platform,
        version: identity.version,
      })
    }
    return { kind: 'refused' }
  }
  if (response.ok && asking === setup) liftUpdateBlock()
  return { kind: 'answered', status: response.status }
}

/** True for the floor's own refusal: its error in a JSON body. */
async function isTheFloorsRefusal(response: Response): Promise<boolean> {
  try {
    const body: unknown = await response.json()
    return (
      typeof body === 'object' &&
      body !== null &&
      (body as { error?: unknown }).error === APP_UPDATE_REQUIRED_ERROR
    )
  } catch {
    return false
  }
}

/** The path of an address, or '' when it has none. */
function pathOf(url: string): string {
  try {
    return new URL(url).pathname
  } catch {
    return ''
  }
}
