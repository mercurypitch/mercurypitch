// ============================================================
// The app's identity: the platform, version and build the binary reports
// ============================================================
//
// Read once a launch from the installed binary, never compiled in: one web
// bundle goes into binaries with different numbers (a debug APK, a release,
// TestFlight), and iOS resolves its version after the bundle is built. The
// version and build are App.getInfo()'s (CFBundleShortVersionString and
// CFBundleVersion on iOS, versionName and versionCode on Android), the
// platform Capacitor's. About names this version (device-facts.ts), and the
// version floor sends it with every request to the API (update-check.ts), so
// the two can never disagree.
//
// The wait is bounded. Every request to the API waits for this answer before
// it leaves, so a plugin that never answered would hold all of them: past
// APP_IDENTITY_BOUND_MS the answer is null for the rest of the launch, and
// requests go without the version, served as the web's are. Null on the web,
// where the binary has no record, and when the plugin fails. Never throws.
//
// The plugin is called, never handed around: a Capacitor plugin object is a
// thenable proxy, and returning or awaiting one hangs the caller.

import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import type { AppPlatform } from '@/lib/app-version'

/** What the installed binary says it is. */
export interface AppIdentity {
  readonly platform: AppPlatform
  /** The version as its store shows it: "1.0.0". */
  readonly version: string
  /** The build number: "412". */
  readonly build: string
}

/**
 * How long a launch waits for the binary to answer. A judgement, not a
 * measurement: the plugin answers from the app's own bundle, and how long
 * that takes on a phone is unmeasured (device check M4).
 */
export const APP_IDENTITY_BOUND_MS = 2_000

let reading: Promise<AppIdentity | null> | null = null

/** The identity of this launch, read once. Null when there is none. */
export function readAppIdentity(): Promise<AppIdentity | null> {
  reading ??= readOnce()
  return reading
}

/** What a request claims: the platform, the version and the build. */
export function versionClaim(identity: AppIdentity): string {
  return `${identity.platform} ${identity.version} ${identity.build}`
}

/** Test seam: a fresh launch, as far as the identity is concerned. */
export function resetAppIdentityForTests(): void {
  reading = null
}

async function readOnce(): Promise<AppIdentity | null> {
  const platform = Capacitor.getPlatform()
  if (platform !== 'ios' && platform !== 'android') return null
  return Promise.race([fromBinary(platform), atTheBound()])
}

async function fromBinary(platform: AppPlatform): Promise<AppIdentity | null> {
  try {
    const info = await App.getInfo()
    const version = info.version.trim()
    if (version === '') return null
    return { platform, version, build: info.build.trim() }
  } catch {
    return null
  }
}

function atTheBound(): Promise<null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(null)
    }, APP_IDENTITY_BOUND_MS)
  })
}
