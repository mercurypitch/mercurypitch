// ============================================================
// Only the store binary can be sent to a store
// ============================================================
//
// A release tag leaves two builds of one version: the one its push makes, on
// the dev worker, and the store binary, a dispatch on the tag with
// api-target=production. App Store Connect lists both under that version with
// only a build number between them, and the wrong pick would put an app on
// people's phones that talks to the dev server. So every upload but the store
// binary is marked for internal testing, which App Store Connect does not
// offer for a submission, and the Android bundle, which goes to Play by hand,
// says in its name when it is a dev server build.
//
// The export step's own shell writes the mark, so that shell is run here.

import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const WORKFLOWS = fileURLToPath(
  new URL('../../../.github/workflows/', import.meta.url),
)
const CALLER = readFileSync(`${WORKFLOWS}mercurypitch-mobile.yml`, 'utf8')
const REUSABLE = readFileSync(`${WORKFLOWS}capacitor-app.yml`, 'utf8')

/** What the caller gives for an input, as it is written. */
function given(input: string): string {
  const match = new RegExp(`\\n {6}${input}: (.+)\\n`, 'u').exec(CALLER)
  if (match === null) throw new Error(`the caller gives no ${input}`)
  return match[1]
}

/** An input's declaration in the reusable workflow. */
function declared(input: string): string {
  const match = new RegExp(`\\n {6}${input}:\\n((?: {8}.*\\n)+)`, 'u').exec(
    REUSABLE,
  )
  if (match === null) throw new Error(`the workflow declares no ${input}`)
  return match[1]
}

/** The options file the export step writes for one upload, from its shell. */
function exportOptions(env: Record<string, string>): string {
  const start = REUSABLE.indexOf('          internal_only=false\n')
  const end = REUSABLE.indexOf('\n          PLIST\n', start)
  if (start < 0 || end < 0) throw new Error('no export options in the step')
  const script = REUSABLE.slice(start, end + '\n          PLIST\n'.length)
    .split('\n')
    .map((line) => line.replace(/^ {10}/u, ''))
    .join('\n')
  const temp = mkdtempSync(join(tmpdir(), 'mp-export-options-'))
  try {
    const run = spawnSync('bash', ['-euo', 'pipefail', '-c', script], {
      env: {
        PATH: process.env.PATH,
        RUNNER_TEMP: temp,
        TEAM_ID: 'TEAM',
        BUNDLE_ID: 'com.example.app',
        PROFILE_NAME: 'Example profile',
        ...env,
      },
      encoding: 'utf8',
    })
    expect(run.stderr).toBe('')
    expect(run.status).toBe(0)
    return readFileSync(join(temp, 'ExportOptions.plist'), 'utf8')
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

const INTERNAL = '<key>testFlightInternalTestingOnly</key><true/>'
const SUBMITTABLE = '<key>testFlightInternalTestingOnly</key><false/>'

describe('the TestFlight upload', () => {
  it('is for internal testing in every run but the store binary', () => {
    // A push and a tag have no inputs, so their api-target is not production.
    expect(given('testflight-internal-only')).toBe(
      "${{ inputs.api-target != 'production' }}",
    )
    const input = declared('testflight-internal-only')
    expect(input).toContain('type: boolean')
    // Beside Cue gives nothing, and its uploads stay as they were.
    expect(input).toContain('default: false')
    expect(REUSABLE).toContain(
      '\n      INTERNAL_ONLY: ${{ inputs.testflight-internal-only }}\n',
    )
  })

  it("marks a dev server build, which a tag's push uploads", () => {
    expect(
      exportOptions({ PURCHASE_MODE: 'store', INTERNAL_ONLY: 'true' }),
    ).toContain(INTERNAL)
  })

  it('leaves the store binary free to be submitted', () => {
    expect(
      exportOptions({ PURCHASE_MODE: 'store', INTERNAL_ONLY: 'false' }),
    ).toContain(SUBMITTABLE)
  })

  it('marks a build with mock purchases whatever the caller says', () => {
    expect(
      exportOptions({ PURCHASE_MODE: 'mock', INTERNAL_ONLY: 'false' }),
    ).toContain(INTERNAL)
  })
})

describe('the Android bundle for Play', () => {
  it('says in its name when it is a dev server build', () => {
    expect(given('release-artifact-suffix')).toBe(
      "${{ inputs.api-target != 'production' && '-dev-server' || '' }}",
    )
    expect(declared('release-artifact-suffix')).toContain("default: ''")
    expect(REUSABLE).toContain(
      '\n          name: ${{ inputs.app-slug }}-android-release${{ inputs.release-artifact-suffix }}\n',
    )
  })
})
