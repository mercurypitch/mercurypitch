// ============================================================
// The iOS jobs read every built app before it leaves the runner
// ============================================================
//
// .github/scripts/check-ios-built-app.sh writes the toolchain that built the
// app into the job summary (App Store Connect has demanded Xcode 26 and the
// iOS 26 SDK since 28 Apr 2026, and `macos-latest` picks the Xcode), and
// fails a build whose UIDeviceFamily is not the list the caller asked for:
// the iPhone alone, for Mercury Pitch 1.0 (ios-device-family.test.ts holds
// the project side). No Mac runs here, so the wiring is read off the
// workflow text and the script is run with plutil, xcodebuild and xcrun
// stubbed.

import { spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const CALLER = readFileSync(
  `${ROOT}.github/workflows/mercurypitch-mobile.yml`,
  'utf8',
)
const REUSABLE = readFileSync(
  `${ROOT}.github/workflows/capacitor-app.yml`,
  'utf8',
)
const SCRIPT = `${ROOT}.github/scripts/check-ios-built-app.sh`

/** One job of the reusable workflow, by its id. */
function job(id: string): string {
  const jobs = REUSABLE.slice(REUSABLE.indexOf('\njobs:\n'))
  const start = jobs.indexOf(`\n  ${id}:\n`)
  if (start < 0) throw new Error(`no job ${id}`)
  const rest = jobs.slice(start + 1)
  const next = rest.slice(1).search(/\n {2}[a-z-]+:\n/u)
  return next < 0 ? rest : rest.slice(0, next + 1)
}

/** Where `needle` first appears in `text`, failing loudly when it does not. */
function at(text: string, needle: string): number {
  const index = text.indexOf(needle)
  if (index < 0) throw new Error(`not found: ${needle}`)
  return index
}

const CHECK = 'check-ios-built-app.sh'

describe('the workflows check the built app for its device families', () => {
  it('asks for the iPhone alone in the Mercury Pitch caller', () => {
    expect(CALLER).toMatch(/\n {6}ios-device-families: '1'\n/u)
  })

  it('hands the input to both iOS jobs', () => {
    for (const id of ['ios-testflight', 'ios']) {
      expect(job(id)).toContain(
        'DEVICE_FAMILIES: ${{ inputs.ios-device-families }}',
      )
    }
  })

  it('checks the App Store archive before it can be uploaded', () => {
    const release = job('ios-testflight')
    const check = at(release, CHECK)

    expect(check).toBeGreaterThan(at(release, '            archive\n'))
    expect(check).toBeLessThan(at(release, 'if [[ "$UPLOAD" != "true" ]]'))
    expect(release.slice(check, check + 200)).toContain('"$DEVICE_FAMILIES"')
  })

  it('checks the simulator app before it is uploaded as an artifact', () => {
    const ios = job('ios')
    const check = at(ios, CHECK)

    expect(check).toBeGreaterThan(at(ios, '- name: Build for simulator'))
    expect(check).toBeLessThan(at(ios, '- name: Upload simulator build'))
    expect(ios.slice(check, check + 200)).toContain('"$DEVICE_FAMILIES"')
  })

  it('checks the ad-hoc archive before it is exported', () => {
    const ios = job('ios')
    const check = ios.indexOf(CHECK, at(ios, '- name: Archive and export IPA'))

    expect(check).toBeGreaterThan(0)
    expect(check).toBeLessThan(at(ios, 'xcodebuild -exportArchive'))
    expect(ios.slice(check, check + 200)).toContain('"$DEVICE_FAMILIES"')
  })
})

/** Runs the script on a stubbed App.app whose UIDeviceFamily is `families`. */
function runCheck(
  families: string,
  want?: string,
): { status: number | null; stdout: string; summary: string } {
  const dir = mkdtempSync(join(tmpdir(), 'ios-built-app-'))
  try {
    const bin = join(dir, 'bin')
    const app = join(dir, 'App.app')
    mkdirSync(bin)
    mkdirSync(app)
    writeFileSync(join(app, 'Info.plist'), 'a binary plist in a real build')
    const stub = (name: string, body: string): void => {
      writeFileSync(join(bin, name), `#!/usr/bin/env bash\n${body}\n`)
      chmodSync(join(bin, name), 0o755)
    }
    // plutil -extract <key> <format> -o - <file>
    stub(
      'plutil',
      [
        'case "$2" in',
        '  UIDeviceFamily) [ -n "$FAMILIES" ] || exit 1; printf "%s" "$FAMILIES" ;;',
        '  DTPlatformName) echo iphoneos ;;',
        '  DTSDKName) echo iphoneos26.5 ;;',
        '  *) exit 1 ;;',
        'esac',
      ].join('\n'),
    )
    stub('xcodebuild', 'printf "Xcode 26.6\\nBuild version 17F00\\n"')
    stub('xcrun', 'echo 26.5')
    const summary = join(dir, 'summary.md')
    writeFileSync(summary, '')

    const args = [
      SCRIPT,
      app,
      'Test build',
      ...(want === undefined ? [] : [want]),
    ]
    const result = spawnSync('bash', args, {
      env: {
        PATH: `${bin}:${process.env.PATH ?? ''}`,
        FAMILIES: families,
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

describe('check-ios-built-app.sh', () => {
  it('passes an app that declares the iPhone alone, when that is asked for', () => {
    expect(runCheck('[\n  1\n]', '1').status).toBe(0)
  })

  it('fails an app that also declares the iPad, naming the families', () => {
    const result = runCheck('[1,2]', '1')

    expect(result.status).toBe(1)
    expect(result.stdout).toContain(
      '::error::Test build: UIDeviceFamily is [1,2]',
    )
  })

  it('fails an app whose Info.plist has no UIDeviceFamily at all', () => {
    expect(runCheck('', '1').status).not.toBe(0)
  })

  it('checks no family when the caller names none', () => {
    expect(runCheck('[1,2]').status).toBe(0)
  })

  it('writes the Xcode and SDK versions into the job summary', () => {
    const { summary } = runCheck('[1]', '1')

    expect(summary).toContain(
      '| xcodebuild -version | Xcode 26.6 Build version 17F00 |',
    )
    expect(summary).toContain('| SDK on the runner (iphoneos) | 26.5 |')
    expect(summary).toContain('| DTSDKName | iphoneos26.5 |')
  })
})
