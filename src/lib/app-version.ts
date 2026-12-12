// ============================================================
// The app's version: what a native build sends, and how versions compare
// ============================================================
//
// The contract behind the version floor. A native build sends
// `X-App-Version: <platform> <version> <build>` (`ios 1.0.0 412`) with every
// API request. The db-worker refuses a build below its platform's floor with
// APP_UPDATE_REQUIRED_STATUS on every route
// (workers/db-worker/src/app-floor.ts), and APP_FLOOR_PATH tells an app that
// it is still served.
//
// The web never sends the header and must never name it, so nothing the web
// bundle loads imports this file. Pure and import-free: the db-worker
// compiles it in, and deploy-db.yml lists this file so a change here
// redeploys the dev worker.

/** The request header a native build sends with every API request. */
export const APP_VERSION_HEADER = 'X-App-Version'

/** The route an app asks at start and on return: 200 while it is served. */
export const APP_FLOOR_PATH = '/api/app/floor'

/**
 * What a build below its platform's floor gets, from every route.
 *
 * 426 Upgrade Required, sent without the Upgrade field that RFC 9110 asks
 * for ("The server MUST send an Upgrade header field in a 426 response",
 * section 15.5.22). That field names a protocol to switch the connection to,
 * and HTTP/2 and HTTP/3 forbid it: a message carrying a connection-specific
 * field is malformed (RFC 9113 section 8.2.2, RFC 9114 section 4.2). This
 * answer asks for a newer app, not another protocol, so there is nothing to
 * name. No fetch client acts on a 426 (the Fetch standard special-cases 401,
 * 407 and 421 only), it is not cacheable by default (RFC 9110 section 15.1,
 * unlike 410), and nothing else in the API or the app uses it, so it means
 * this one thing. Sources read 11 Dec 2026.
 */
export const APP_UPDATE_REQUIRED_STATUS = 426

/** The `error` in that answer's JSON body. */
export const APP_UPDATE_REQUIRED_ERROR = 'app_update_required'

/** The platforms a floor exists for, named as the header names them. */
export type AppPlatform = 'ios' | 'android'

/** A version as it is compared: three numbers, and whether it is a prerelease. */
export interface AppVersion {
  readonly major: number
  readonly minor: number
  readonly patch: number
  /** `1.0.0-rc1` and the like, which sort below `1.0.0`. */
  readonly prerelease: boolean
}

/** What a request's header says, once it parses. The build is not kept. */
export interface AppVersionClaim {
  readonly platform: AppPlatform
  readonly version: AppVersion
}

/** Longer than any header a real build sends: anything longer is junk. */
const LONGEST_HEADER = 160

/** One of a version's numbers. */
const VERSION_NUMBER = /^\d{1,9}$/

/** One dot-separated identifier of a prerelease or a build. */
const IDENTIFIER = /^[0-9A-Za-z-]+$/

/** A floor, or the newest version a store gives everyone: exactly X.Y.Z. */
const RELEASE = /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/

/** The build field: printable ASCII with no space. */
const BUILD = /^[\x21-\x7e]{1,64}$/

/** True for identifiers split by single dots, none of them empty. */
function isIdentifierList(text: string): boolean {
  return text.split('.').every((identifier) => IDENTIFIER.test(identifier))
}

/**
 * An app's version, or null when it does not parse: one to three numbers, a
 * missing one read as 0 (`1.0` is `1.0.0`), then an optional `-prerelease`
 * and an optional `+build`, which is ignored. Four numbers, a leading `v` or
 * anything else does not parse.
 */
export function parseAppVersion(text: string): AppVersion | null {
  const [withoutBuild = '', build, ...beyond] = text.split('+')
  if (beyond.length > 0) return null
  if (build !== undefined && !isIdentifierList(build)) return null
  const dash = withoutBuild.indexOf('-')
  const numbers = dash === -1 ? withoutBuild : withoutBuild.slice(0, dash)
  const prerelease = dash === -1 ? null : withoutBuild.slice(dash + 1)
  if (prerelease !== null && !isIdentifierList(prerelease)) return null
  const parts = numbers.split('.')
  if (parts.length > 3) return null
  if (!parts.every((part) => VERSION_NUMBER.test(part))) return null
  const [major = 0, minor = 0, patch = 0] = parts.map(Number)
  return { major, minor, patch, prerelease: prerelease !== null }
}

/** A floor or newest value as X.Y.Z, or null for anything else. */
export function parseAppRelease(text: string): AppVersion | null {
  const match = RELEASE.exec(text)
  if (match === null) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: false,
  }
}

/**
 * The header's platform and version, or null for a header that is missing
 * or does not parse: not exactly three fields split by single spaces, a
 * platform other than `ios` or `android`, a version outside the grammar
 * above, or an empty or unprintable build.
 */
export function parseAppVersionHeader(
  value: string | null,
): AppVersionClaim | null {
  if (value === null || value.length > LONGEST_HEADER) return null
  const fields = value.split(' ')
  if (fields.length !== 3) return null
  const [platform = '', version = '', build = ''] = fields
  if (platform !== 'ios' && platform !== 'android') return null
  if (!BUILD.test(build)) return null
  const parsed = parseAppVersion(version)
  return parsed === null ? null : { platform, version: parsed }
}

/**
 * How `a` orders against `b`: by their numbers, then a prerelease below its
 * release. Two prereleases with the same numbers compare equal; a floor is
 * always a release, so their own order is never needed.
 */
export function compareAppVersions(a: AppVersion, b: AppVersion): number {
  for (const difference of [
    a.major - b.major,
    a.minor - b.minor,
    a.patch - b.patch,
  ]) {
    if (difference !== 0) return Math.sign(difference)
  }
  if (a.prerelease === b.prerelease) return 0
  return a.prerelease ? -1 : 1
}
