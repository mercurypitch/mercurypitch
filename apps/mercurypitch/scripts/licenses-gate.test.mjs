// ============================================================
// The clean-licences gate over pnpm's production lists
// ============================================================

import { describe, expect, it } from 'vitest'
import { NODE_ONLY, licenseFailures, readLicenses } from './licenses-gate.mjs'

/** @param {string} license @param {string} name @param {string} [version] */
const list = (license, name, version = '1.0.0') => ({
  [license]: [{ name, versions: [version], license, paths: [] }],
})

describe('licenseFailures', () => {
  it('fails a package whose license pnpm cannot name', () => {
    expect(licenseFailures([list('UNKNOWN', 'mystery')])).toEqual([
      'mystery@1.0.0: UNKNOWN',
    ])
  })

  it("lets sharp's libvips through only as a reviewed Node-only package", () => {
    const libvips = list(
      'LGPL-3.0-or-later',
      '@img/sharp-libvips-linux-x64',
      '1.3.0',
    )
    expect(licenseFailures([libvips], { nodeOnly: [] })).toEqual([
      '@img/sharp-libvips-linux-x64@1.3.0: LGPL-3.0-or-later',
    ])
    expect(licenseFailures([libvips])).toEqual([])
    expect(NODE_ONLY.every((exception) => exception.reason.length > 40)).toBe(
      true,
    )
    expect(
      licenseFailures([list('LGPL-3.0-or-later', 'another-lgpl-library')]),
    ).toEqual(['another-lgpl-library@1.0.0: LGPL-3.0-or-later'])
  })

  it('takes an OR when one side is allowed, and an AND only when both are', () => {
    expect(licenseFailures([list('(MIT OR CC0-1.0)', 'either')])).toEqual([])
    expect(licenseFailures([list('(MIT AND GPL-3.0-only)', 'both')])).toEqual([
      'both@1.0.0: (MIT AND GPL-3.0-only)',
    ])
  })
})

describe('the production lists', () => {
  it('pass the gate', () => {
    const lists = readLicenses()
    const packages = lists.flatMap((byLicense) =>
      Object.values(byLicense).flat(),
    )
    expect(lists).toHaveLength(2)
    expect(packages.length).toBeGreaterThan(40)
    expect(licenseFailures(lists)).toEqual([])
  }, 120_000)
})
