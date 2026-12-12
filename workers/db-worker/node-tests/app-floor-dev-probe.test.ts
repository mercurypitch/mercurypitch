// @vitest-environment node
//
// The version floor's standing probe on dev. env.dev holds the iOS floor at a
// version below every real build, so that a request claiming an older one
// gets, from the deployed dev worker, the 426 a released build reads. That
// answer has to be proven there before a build that reads it ships, and
// before any production floor is raised. These requests carry dev's own vars
// from wrangler.jsonc through worker.fetch, as a dev deploy reads them.
//
// The probe refuses the claim it exists for and serves every real build
// (.github/workflows/capacitor-app.yml): an iOS build that is not from a tag
// carries apps/mercurypitch/package.json's version, and a tag build carries
// its tag. Android has no probe: a build that is not from a tag is named
// 0.0.0-pr<N> or 0.0.0-<ref>, below the lowest floor there is.
//
// The status, the error string, the header and the path are written out, not
// taken from src/lib/app-version.ts: a shipped build reads these exact values,
// so they cannot change once one ships.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { compareAppVersions, parseAppRelease, parseAppVersion, } from '../../../src/lib/app-version'
import type { Env } from '../src/auth'
import worker from '../src/index'

/** The origin each platform's WebView sends, both in dev's allow-list. */
const WEBVIEW_ORIGIN = {
  ios: 'capacitor://localhost',
  android: 'https://localhost',
} as const

const SERVED = { status: 200, body: { served: true } }

/** env.dev's vars, as wrangler.jsonc gives them to every dev deploy. */
function devVars(): Record<string, unknown> {
  const text = readFileSync(
    join(import.meta.dirname, '../wrangler.jsonc'),
    'utf8',
  )
  // TypeScript's reader takes the comments and trailing commas the file has.
  const parsed = ts.parseConfigFileTextToJson('wrangler.jsonc', text)
  expect(parsed.error).toBeUndefined()
  const config = parsed.config as {
    env?: { dev?: { vars?: Record<string, unknown> } }
  }
  return config.env?.dev?.vars ?? {}
}

/** The version a build that is not from a tag carries (capacitor-app.yml). */
function appVersion(): string {
  const text = readFileSync(
    join(import.meta.dirname, '../../../apps/mercurypitch/package.json'),
    'utf8',
  )
  return String((JSON.parse(text) as { version?: unknown }).version)
}

/** What dev's worker answers a check that claims `version` on `platform`. */
async function askDev(
  platform: keyof typeof WEBVIEW_ORIGIN,
  version: string,
): Promise<{ status: number; body: unknown }> {
  // Dev's vars and nothing else. No database: the gate answers the check
  // route before any route could read one.
  const env = devVars() as unknown as Env
  const response = await worker.fetch(
    new Request('https://api.test/api/app/floor', {
      headers: {
        Origin: WEBVIEW_ORIGIN[platform],
        'X-App-Version': `${platform} ${version} 1`,
      },
    }),
    env,
    {} as ExecutionContext,
  )
  return { status: response.status, body: await response.json() }
}

describe("the version floor's probe on dev", () => {
  it('refuses an iOS claim of 0.0.0 with the 426 a released build reads', async () => {
    const floor = devVars().APP_FLOOR_IOS

    expect(await askDev('ios', '0.0.0')).toEqual({
      status: 426,
      body: { error: 'app_update_required', platform: 'ios', floor },
    })
  })

  it("serves an iOS build of the app's own version", async () => {
    expect(await askDev('ios', appVersion())).toEqual(SERVED)
  })

  it('serves an Android build from a pull request', async () => {
    expect(await askDev('android', '0.0.0-pr1')).toEqual(SERVED)
  })

  it("stays below the app's own version, so a version bump cannot walk under it", () => {
    const floor = parseAppRelease(String(devVars().APP_FLOOR_IOS))
    const own = parseAppVersion(appVersion())

    expect(floor, 'env.dev APP_FLOOR_IOS as X.Y.Z').not.toBeNull()
    expect(own, "apps/mercurypitch/package.json's version").not.toBeNull()
    if (floor === null || own === null) return
    expect(compareAppVersions(floor, own)).toBeLessThan(0)
  })
})
