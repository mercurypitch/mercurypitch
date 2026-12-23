// ============================================================
// The iPhone build is opened on an iPad before anyone else does it
// ============================================================
//
// Version 1.0 declares the iPhone alone (ios-device-family.test.ts), and
// iPadOS still opens it, at a phone's size. App Review asks iPhone apps to
// run there (guideline 2.4.1), and nobody here has an iPad. So the iOS job
// opens the simulator app on an iPad simulator and keeps a picture:
// .github/scripts/open-on-ipad-simulator.sh. No Mac runs here, so the wiring
// is read off the workflow text and the script is run with xcrun and sips
// stubbed.

import { spawn, spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const workflow = (name: string): string =>
  readFileSync(`${ROOT}.github/workflows/${name}.yml`, 'utf8')
const SCRIPT = `${ROOT}.github/scripts/open-on-ipad-simulator.sh`

describe('the iOS job opens the app on an iPad', () => {
  const REUSABLE = workflow('capacitor-app')
  /** One step of the reusable workflow, by its name. */
  const step = (name: string): { at: number; text: string } => {
    const at = REUSABLE.indexOf(`\n      - name: ${name}\n`)
    if (at < 0) throw new Error(`no step "${name}"`)
    const rest = REUSABLE.slice(at + 1)
    const next = rest.slice(1).search(/\n {6}- |\n {2}[a-z-]+:\n/u)
    return { at, text: next < 0 ? rest : rest.slice(0, next + 1) }
  }

  it('for Mercury Pitch, and for no app that did not ask', () => {
    expect(workflow('mercurypitch-mobile')).toMatch(
      /\n {6}ios-open-on-ipad: true\n/u,
    )
    expect(workflow('beside-cue-mobile')).not.toContain('ios-open-on-ipad')
    expect(REUSABLE).toMatch(
      /\n {6}ios-open-on-ipad:\n(?: {8}.*\n)+? {8}default: false\n/u,
    )
  })

  it('once everything a tester installs is built and kept', () => {
    const open = step('Open the simulator app on an iPad')

    expect(open.text).toContain('if: inputs.ios-open-on-ipad')
    expect(open.text).toContain('open-on-ipad-simulator.sh')
    expect(open.text).toContain('Debug-iphonesimulator/App.app')
    expect(open.text).toContain('${{ inputs.bundle-id }}')
    for (const before of [
      'Build for simulator',
      'Upload simulator build',
      'Archive and export IPA',
      'Check the IPA download size',
    ]) {
      expect(open.at, before).toBeGreaterThan(step(before).at)
    }
  })

  it('and keeps the picture, of a failed run above all', () => {
    const keep = step('Upload the iPad picture')

    expect(keep.at).toBeGreaterThan(
      step('Open the simulator app on an iPad').at,
    )
    expect(keep.text).toContain('if: always() && inputs.ios-open-on-ipad')
    expect(keep.text).toContain('if-no-files-found: ignore')
  })
})

const IPADS = {
  devices: {
    'com.apple.CoreSimulator.SimRuntime.iOS-26-5': [
      { name: 'iPad Air 11-inch (M3)', udid: 'OLD-AIR' },
    ],
    'com.apple.CoreSimulator.SimRuntime.iOS-27-0': [
      { name: 'iPhone 18', udid: 'PHONE' },
      { name: 'iPad mini (A17 Pro)', udid: 'MINI' },
      { name: 'iPad Air 11-inch (M4)', udid: 'AIR' },
      { name: 'iPad Pro 13-inch (M5)', udid: 'PRO' },
    ],
    'com.apple.CoreSimulator.SimRuntime.watchOS-13-0': [
      { name: 'Apple Watch', udid: 'WATCH' },
    ],
  },
}

interface Simulator {
  /** What `simctl list devices` answers. */
  devices?: unknown
  /** Whether the app is still running when it is looked at. */
  alive?: boolean
  /**
   * The bytes the app's own window takes up in each picture, the last one
   * repeating. The iPad's wallpaper around it always adds 2 MB.
   */
  pictures?: readonly number[]
  /** A simulator that never finishes booting. */
  stuck?: boolean
}

/** Runs the script against a simulator that behaves as told. */
function open({
  devices = IPADS,
  alive = true,
  pictures = [900_000],
  stuck = false,
}: Simulator = {}): {
  status: number | null
  stdout: string
  summary: string
  asked: string
  picture: boolean
} {
  const dir = mkdtempSync(join(tmpdir(), 'ios-ipad-'))
  // The app's process, which the simulator runs on the Mac itself: one that
  // sleeps, or one that has already ended and been cleared away.
  const app = spawn('sleep', ['30'])
  const appPid = alive ? app.pid : spawnSync('true').pid
  try {
    const bin = join(dir, 'bin')
    mkdirSync(bin)
    mkdirSync(join(dir, 'App.app'))
    writeFileSync(join(dir, 'devices.json'), JSON.stringify(devices))
    writeFileSync(join(dir, 'pictures'), `${pictures.join('\n')}\n`)
    writeFileSync(
      join(bin, 'xcrun'),
      `#!/usr/bin/env bash
echo "$*" >> "$FAKE/asked"
case "$2" in
  list) cat "$FAKE/devices.json" ;;
  bootstatus) [ "$STUCK" = true ] && exec sleep 30; true ;;
  launch) echo "com.example.app: $APP_PID" ;;
  io)
    bytes=$(head -n 1 "$FAKE/pictures")
    [ -n "$bytes" ] || exit 1
    [ "$(wc -l < "$FAKE/pictures")" -gt 1 ] && sed -i.bak 1d "$FAKE/pictures"
    { echo "$bytes"; head -c 2000000 /dev/zero; } > "\${@: -1}" ;;
esac
`,
    )
    // sips -c <height> <width> <picture> --out <middle>
    writeFileSync(
      join(bin, 'sips'),
      `#!/usr/bin/env bash
head -c "$(head -n 1 "$4")" /dev/zero > "$6"
`,
    )
    for (const tool of ['xcrun', 'sips']) chmodSync(join(bin, tool), 0o755)
    const summary = join(dir, 'summary.md')
    writeFileSync(summary, '')
    const picture = join(dir, 'ipad.png')
    const result = spawnSync(
      'bash',
      [SCRIPT, join(dir, 'App.app'), 'com.example.app', picture],
      {
        env: {
          PATH: `${bin}:${process.env.PATH ?? ''}`,
          FAKE: dir,
          STUCK: String(stuck),
          APP_PID: String(appPid),
          GITHUB_STEP_SUMMARY: summary,
          // Bash counts whole seconds: a limit of one can pass in a moment.
          IPAD_BOOT_SECONDS: '2',
          IPAD_DRAW_SECONDS: '2',
          IPAD_LOOK_EVERY: '0.1',
        },
        encoding: 'utf8',
      },
    )
    return {
      status: result.status,
      stdout: result.stdout + result.stderr,
      summary: readFileSync(summary, 'utf8'),
      asked: existsSync(join(dir, 'asked'))
        ? readFileSync(join(dir, 'asked'), 'utf8')
        : '',
      picture: existsSync(picture),
    }
  } finally {
    app.kill('SIGKILL')
    rmSync(dir, { recursive: true, force: true })
  }
}

describe('open-on-ipad-simulator.sh', () => {
  it('opens the app on an iPad Air of the newest iOS, and keeps a picture', () => {
    const run = open()

    expect(run.stdout).not.toContain('::')
    expect(run.status).toBe(0)
    expect(run.asked).toMatch(/install AIR .*App\.app\n/u)
    expect(run.asked).toContain('launch AIR com.example.app')
    expect(run.picture).toBe(true)
    expect(run.summary).toContain('iPad Air 11-inch (M4), iOS 27.0')
  })

  it('takes any iPad when there is no Air', () => {
    const run = open({
      devices: {
        devices: {
          'com.apple.CoreSimulator.SimRuntime.iOS-27-0': [
            { name: 'iPad (A16)', udid: 'PLAIN' },
          ],
        },
      },
    })

    expect(run.stdout).not.toContain('::')
    expect(run.status).toBe(0)
    expect(run.asked).toContain('launch PLAIN com.example.app')
  })

  it('waits for the first screen, past the launch screen', () => {
    const run = open({ pictures: [40_000, 40_000, 900_000] })

    expect(run.status).toBe(0)
    expect(run.asked.match(/screenshot/gu)?.length).toBeGreaterThanOrEqual(3)
  })

  it('fails an app that closed by itself, and says so', () => {
    const run = open({ alive: false })

    expect(run.status).toBe(1)
    expect(run.stdout).toContain('::error::The app closed on the iPad')
  })

  // The iPad shows a phone app in a window over its own wallpaper, and the
  // wallpaper alone is a picture of megabytes.
  it('fails an app that never drew its first screen, and keeps the picture', () => {
    const run = open({ pictures: [40_000] })

    expect(run.status).toBe(1)
    expect(run.stdout).toContain('::error::The app drew nothing on the iPad')
    expect(run.picture).toBe(true)
  })

  // A runner without an iPad, or one whose simulator will not start, says
  // nothing about the app, so neither turns a release red.
  it('warns when the image has no iPad simulator', () => {
    const run = open({ devices: { devices: {} } })

    expect(run.status).toBe(0)
    expect(run.stdout).toContain('::warning::')
    expect(run.asked).not.toContain('launch')
  })

  it('warns when no picture can be taken', () => {
    const run = open({ pictures: [] })

    expect(run.status).toBe(0)
    expect(run.stdout).toContain('::warning::')
    expect(run.stdout).not.toContain('::error::')
  })

  it('warns when the simulator does not start in time', () => {
    const run = open({ stuck: true })

    expect(run.status).toBe(0)
    expect(run.stdout).toContain('::warning::')
    expect(run.asked).not.toContain('launch')
  })
})
