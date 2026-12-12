// ============================================================
// app-floor: the oldest app version the API still serves
// ============================================================
//
// A native build sends X-App-Version with every API request
// (src/lib/app-version.ts). One below its platform's floor gets a 426 from
// every route, answered in index.ts before any route runs, and
// GET /api/app/floor tells an app that it is still served. Everything else
// goes on as before: no header (the web, the webhooks, Apple's notices,
// scripts), a header that does not parse, a platform without a usable floor.
// Nothing here throws: whatever goes wrong, the request is served.
//
// The floors are vars per env in wrangler.jsonc, and floorFor() is their only
// reader, so one number for both platforms would change that one function. A
// floor takes effect only as X.Y.Z at or below APP_NEWEST_<platform>, the
// version that store gives everyone; otherwise it is ignored and logged once
// per isolate. node-tests/app-floor-config.test.ts fails a pull request on
// the same mistakes, before a deploy carries them.
//
// The header's value is never logged or stored, a malformed one included:
// the log lines name the vars, which are public config, and nothing else.

import { APP_FLOOR_PATH, APP_UPDATE_REQUIRED_ERROR, APP_UPDATE_REQUIRED_STATUS, APP_VERSION_HEADER, type AppPlatform, type AppVersion, compareAppVersions, parseAppRelease, parseAppVersionHeader, } from '../../../src/lib/app-version'
import type { Env } from './auth'

type Respond = (body: object | null, init?: ResponseInit) => Response

type FloorVars = Pick<
  Env,
  | 'APP_FLOOR_IOS'
  | 'APP_FLOOR_ANDROID'
  | 'APP_NEWEST_IOS'
  | 'APP_NEWEST_ANDROID'
>

/** A floor in force: the version compared against, and the text answered. */
interface AppFloor {
  readonly version: AppVersion
  readonly text: string
}

const VAR_NAMES: Record<
  AppPlatform,
  { readonly floor: keyof FloorVars; readonly newest: keyof FloorVars }
> = {
  ios: { floor: 'APP_FLOOR_IOS', newest: 'APP_NEWEST_IOS' },
  android: { floor: 'APP_FLOOR_ANDROID', newest: 'APP_NEWEST_ANDROID' },
}

/** What this isolate has logged already, so each problem is logged once. */
const reported = new Set<string>()

function reportOnce(problem: string): void {
  if (reported.has(problem)) return
  reported.add(problem)
  console.error(`[app-floor] ${problem}`)
}

/**
 * The floor in force on `platform`, or null when there is none: unset, not
 * X.Y.Z, or above (or without) the newest version that store gives everyone.
 * The only reader of the four vars: one number for both platforms would
 * change this function alone.
 */
function floorFor(env: FloorVars, platform: AppPlatform): AppFloor | null {
  const names = VAR_NAMES[platform]
  const floorText = env[names.floor]?.trim() ?? ''
  if (floorText === '') return null
  const ignored = `so every ${platform} version is served`
  const floor = parseAppRelease(floorText)
  if (floor === null) {
    reportOnce(
      `${names.floor} "${floorText}" is not X.Y.Z: ignored, ${ignored}`,
    )
    return null
  }
  const newestText = env[names.newest]?.trim() ?? ''
  const newest = parseAppRelease(newestText)
  if (newest === null) {
    reportOnce(
      `${names.floor} "${floorText}" needs ${names.newest} as X.Y.Z, not "${newestText}": ignored, ${ignored}`,
    )
    return null
  }
  if (compareAppVersions(floor, newest) > 0) {
    reportOnce(
      `${names.floor} "${floorText}" is above ${names.newest} "${newestText}": ignored, ${ignored}`,
    )
    return null
  }
  return { version: floor, text: floorText }
}

/**
 * The version floor's answer, before any route: a 426 for an app below its
 * platform's floor, the check route's 200 for any other request to it, and
 * null for everything else, which goes on to its route.
 */
export function appFloorAnswer(
  request: Request,
  env: FloorVars,
  respond: Respond,
): Response | null {
  const refusal = refusalFor(request, env)
  if (refusal !== null) {
    return respond(
      {
        error: APP_UPDATE_REQUIRED_ERROR,
        platform: refusal.platform,
        floor: refusal.floor,
      },
      { status: APP_UPDATE_REQUIRED_STATUS },
    )
  }
  if (
    request.method === 'GET' &&
    new URL(request.url).pathname === APP_FLOOR_PATH
  ) {
    return respond({ served: true })
  }
  return null
}

/** The platform and floor that refuse this request, or null to serve it. */
function refusalFor(
  request: Request,
  env: FloorVars,
): { platform: AppPlatform; floor: string } | null {
  try {
    const claim = parseAppVersionHeader(request.headers.get(APP_VERSION_HEADER))
    if (claim === null) return null
    const floor = floorFor(env, claim.platform)
    if (floor === null) return null
    if (compareAppVersions(claim.version, floor.version) >= 0) return null
    return { platform: claim.platform, floor: floor.text }
  } catch (error) {
    // A check that broke must not take the API down with it. Only the
    // error's name is logged: nothing of the request.
    reportOnce(
      `the check failed (${error instanceof Error ? error.name : 'unknown'}): requests are served`,
    )
    return null
  }
}
