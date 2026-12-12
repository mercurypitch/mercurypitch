// ============================================================
// The iOS jobs fail a built app with no valid privacy manifest
// ============================================================
//
// ios-privacy-manifest.test.ts holds the source: the file, what it declares
// and the Resources phase that copies it. This holds the built app:
// .github/scripts/check-ios-privacy-manifest.sh fails when App.app has no
// PrivacyInfo.xcprivacy at its root or `plutil -lint` refuses it, and the
// workflow runs it on the simulator app and on both archives, the App Store
// one before it can be uploaded. No Mac runs here, so the wiring is read off
// the workflow and the script runs with plutil stubbed.

import { spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const REUSABLE = readFileSync(
  `${ROOT}.github/workflows/capacitor-app.yml`,
  'utf8',
)
const SCRIPT = `${ROOT}.github/scripts/check-ios-privacy-manifest.sh`
const CHECK = 'check-ios-privacy-manifest.sh'

/** One job of the reusable workflow, by its id. */
function job(id: string): string {
  const jobs = REUSABLE.slice(REUSABLE.indexOf('\njobs:\n'))
  const start = jobs.indexOf(`\n  ${id}:\n`)
  if (start < 0) throw new Error(`no job ${id}`)
  const rest = jobs.slice(start + 1)
  const next = rest.slice(1).search(/\n {2}[a-z-]+:\n/u)
  return next < 0 ? rest : rest.slice(0, next + 1)
}

/** Where `needle` first appears in `text` at or after `from`, or a failure. */
function at(text: string, needle: string, from = 0): number {
  const index = text.indexOf(needle, from)
  if (index < 0) throw new Error(`not found: ${needle}`)
  return index
}

const ARCHIVED_APP =
  '"$RUNNER_TEMP/App.xcarchive/Products/Applications/App.app"'

describe('the workflow checks every built app for its privacy manifest', () => {
  it('checks the App Store archive before it can be uploaded', () => {
    const release = job('ios-testflight')
    const check = at(release, CHECK)

    expect(check).toBeGreaterThan(at(release, '            archive\n'))
    expect(check).toBeLessThan(at(release, 'if [[ "$UPLOAD" != "true" ]]'))
    expect(release.slice(check, check + 200)).toContain(ARCHIVED_APP)
  })

  it('checks the simulator app the job built', () => {
    const ios = job('ios')
    const check = at(ios, CHECK)

    expect(check).toBeGreaterThan(at(ios, '- name: Build for simulator'))
    expect(ios.slice(check, check + 200)).toContain(
      '"$RUNNER_TEMP/DerivedData/Build/Products/Debug-iphonesimulator/App.app"',
    )
  })

  it('checks the ad-hoc archive in the step that builds it', () => {
    const ios = job('ios')
    const step = at(ios, '- name: Archive and export IPA')
    const check = at(ios, CHECK, step)

    expect(check).toBeLessThan(at(ios, '- name: Check the IPA download size'))
    expect(ios.slice(check, check + 200)).toContain(ARCHIVED_APP)
  })
})

/** Runs the script on an App.app holding `manifest`, or none when null. */
function runCheck(
  manifest: string | null,
  lints = true,
): { status: number | null; stdout: string; summary: string } {
  const dir = mkdtempSync(join(tmpdir(), 'ios-privacy-'))
  try {
    const bin = join(dir, 'bin')
    const app = join(dir, 'App.app')
    mkdirSync(bin)
    mkdirSync(join(app, 'RevenueCat_RevenueCat.bundle'), { recursive: true })
    writeFileSync(
      join(app, 'RevenueCat_RevenueCat.bundle', 'PrivacyInfo.xcprivacy'),
      '',
    )
    if (manifest !== null) {
      writeFileSync(join(app, 'PrivacyInfo.xcprivacy'), manifest)
    }
    writeFileSync(
      join(bin, 'plutil'),
      `#!/usr/bin/env bash\n[ "$1" = -lint ] && ${lints ? 'exit 0' : 'exit 1'}\nexit 2\n`,
    )
    chmodSync(join(bin, 'plutil'), 0o755)
    const summary = join(dir, 'summary.md')
    writeFileSync(summary, '')

    const result = spawnSync('bash', [SCRIPT, app, 'Test build'], {
      env: {
        PATH: `${bin}:${process.env.PATH ?? ''}`,
        GITHUB_STEP_SUMMARY: summary,
      },
      encoding: 'utf8',
    })
    return {
      status: result.status,
      stdout: result.stdout,
      summary: readFileSync(summary, 'utf8'),
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

describe('check-ios-privacy-manifest.sh', () => {
  it('passes an app whose manifest lints, and lists the SDK manifests', () => {
    const result = runCheck('<plist/>')

    expect(result.status).toBe(0)
    expect(result.summary).toContain(
      '- `RevenueCat_RevenueCat.bundle/PrivacyInfo.xcprivacy`',
    )
  })

  it('fails an app with no manifest at its root', () => {
    const result = runCheck(null)

    expect(result.status).toBe(1)
    expect(result.stdout).toContain(
      '::error::Test build: no PrivacyInfo.xcprivacy',
    )
  })

  it('fails an app whose manifest does not lint', () => {
    const result = runCheck('<plist>', false)

    expect(result.status).toBe(1)
    expect(result.stdout).toContain('is not a valid property list')
  })
})
