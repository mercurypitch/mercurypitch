// The version floor's vars in wrangler.jsonc: both envs set all four, and
// every floor can take effect.
//
// At run time the worker ignores a floor it cannot use (malformed, or above
// what the store gives everyone) and logs it, so a typo locks no one out.
// This test turns the same mistake into a failed pull request, before a
// deploy carries it. Vars are not inherited between envs, so each env is
// checked on its own. W14 in the design's test list.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

/** A floor or newest value: none, or exactly X.Y.Z. */
const RELEASE = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/

interface WranglerConfig {
  env?: Record<string, { vars?: Record<string, unknown> } | undefined>
}

function wranglerConfig(): WranglerConfig {
  const text = readFileSync(
    join(import.meta.dirname, '../wrangler.jsonc'),
    'utf8',
  )
  // TypeScript's reader takes the comments and trailing commas the file has.
  const parsed = ts.parseConfigFileTextToJson('wrangler.jsonc', text)
  expect(parsed.error).toBeUndefined()
  return parsed.config as WranglerConfig
}

/** -1, 0 or 1: how release `a` orders against release `b`. */
function compareReleases(a: string, b: string): number {
  const left = a.split('.').map(Number)
  const right = b.split('.').map(Number)
  for (let part = 0; part < 3; part += 1) {
    const difference = (left[part] ?? 0) - (right[part] ?? 0)
    if (difference !== 0) return Math.sign(difference)
  }
  return 0
}

describe('the version floor vars', () => {
  it.each(['dev', 'prod'])(
    'are all set in env.%s, each "" or X.Y.Z, each floor at or below its newest',
    (envName) => {
      const vars = wranglerConfig().env?.[envName]?.vars ?? {}
      for (const platform of ['IOS', 'ANDROID']) {
        const floor = vars[`APP_FLOOR_${platform}`]
        const newest = vars[`APP_NEWEST_${platform}`]
        expect(typeof floor, `APP_FLOOR_${platform}`).toBe('string')
        expect(typeof newest, `APP_NEWEST_${platform}`).toBe('string')
        const floorText = String(floor)
        const newestText = String(newest)
        for (const [name, value] of [
          [`APP_FLOOR_${platform}`, floorText],
          [`APP_NEWEST_${platform}`, newestText],
        ]) {
          expect(
            value === '' || RELEASE.test(value),
            `${name} "${value}"`,
          ).toBe(true)
        }
        if (floorText !== '') {
          expect(
            newestText,
            `APP_NEWEST_${platform} with a floor set`,
          ).not.toBe('')
          expect(
            compareReleases(floorText, newestText),
            `APP_FLOOR_${platform} above APP_NEWEST_${platform}`,
          ).toBeLessThanOrEqual(0)
        }
      }
    },
  )
})
