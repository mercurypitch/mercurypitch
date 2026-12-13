// ============================================================
// The native plugins a synced Android project lists
// ============================================================
//
// A build without Cloud changes the web bundle only: the Android project it
// syncs into still lists RevenueCat's plugins, which come from package.json.

import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { KEPT_PLUGINS, missingPlugins } from './assert-native-plugins.mjs'

const SCRIPT = fileURLToPath(
  new URL('./assert-native-plugins.mjs', import.meta.url),
)

/** A plugin list as cap sync writes it, naming `pkgs`. */
const listed = (...pkgs) =>
  JSON.stringify(
    pkgs.map((pkg) => ({ pkg, classpath: `com.example.${pkg.length}` })),
    null,
    '\t',
  )

let dir

afterEach(() => {
  if (dir !== undefined) rmSync(dir, { recursive: true, force: true })
  dir = undefined
})

/** The script run by node on a file holding `text`, as PR Gate runs it. */
function run(text) {
  dir = mkdtempSync(join(tmpdir(), 'mp-plugins-'))
  const file = join(dir, 'capacitor.plugins.json')
  if (text !== undefined) writeFileSync(file, text)
  const result = spawnSync(process.execPath, [SCRIPT, file], {
    encoding: 'utf8',
  })
  return { status: result.status, out: result.stdout + result.stderr }
}

describe('the plugins a synced Android project keeps', () => {
  it("are RevenueCat's purchases plugin and its paywall's", () => {
    expect(KEPT_PLUGINS).toEqual([
      '@revenuecat/purchases-capacitor',
      '@revenuecat/purchases-capacitor-ui',
    ])
  })

  it('are all there in a list that names them among others', () => {
    expect(
      missingPlugins(listed('@capacitor/app', ...KEPT_PLUGINS, 'x-settings')),
    ).toEqual([])
  })

  it('are named when a list leaves one out', () => {
    expect(
      missingPlugins(
        listed('@capacitor/app', '@revenuecat/purchases-capacitor-ui'),
      ),
    ).toEqual(['@revenuecat/purchases-capacitor'])
  })

  it('cannot be read from text that is not a list of plugins', () => {
    expect(() => missingPlugins('{"pkg":"@capacitor/app"}')).toThrow(
      'not a list of plugins',
    )
  })
})

describe('the check, as node runs it', () => {
  it('passes a synced list that keeps both, and says so', () => {
    const { status, out } = run(listed('@capacitor/app', ...KEPT_PLUGINS))

    expect(status).toBe(0)
    expect(out).toContain(
      'lists @revenuecat/purchases-capacitor and @revenuecat/purchases-capacitor-ui',
    )
  })

  it('fails a list without RevenueCat, naming it and where a plugin comes from', () => {
    const { status, out } = run(listed('@capacitor/app'))

    expect(status).toBe(1)
    expect(out).toContain(
      'does not list @revenuecat/purchases-capacitor or @revenuecat/purchases-capacitor-ui',
    )
    expect(out).toContain('apps/mercurypitch/package.json')
  })

  it('fails when cap sync has not written the list', () => {
    const { status, out } = run(undefined)

    expect(status).toBe(1)
    expect(out).toContain('Run cap sync android first')
  })
})
