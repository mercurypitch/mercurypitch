// ============================================================
// assert-bundle's VERSION FLOOR: a store binary that can be asked to update
// ============================================================
//
// A build that ships without the version floor can never be asked to update,
// so every native bundle must carry what the floor needs: the header the app
// sends (X-App-Version), the route it asks (/api/app/floor) and the screen it
// shows (update-required). A production build must also carry the store link
// its screen opens: the Play link with the package name on Android, and on
// iOS the App Store's with the app's Apple ID once the listing has one. Until
// it has, the iOS screen says where to update instead, the mobile workflow
// refuses a production dispatch, and this check says so without failing the
// PR Gate's store-shaped build, which ships nowhere. And no production
// build carries the Developer row that shows the screen on purpose.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { storeListingFrom, VERSION_FLOOR, versionFloorChecks, } from './assert-bundle.mjs'

const LISTINGS = readFileSync(
  new URL('../../../src/lib/store-listings.ts', import.meta.url),
  'utf8',
)
const PACKAGE = 'com.irchiinnuss.mercurypitch'
const WITH_ID = { appleId: '6740000000', packageName: PACKAGE }
const WITHOUT_ID = { appleId: '', packageName: PACKAGE }
const PLAY = 'https://play.google.com/store/apps/details?id='
const APP_STORE = 'https://apps.apple.com/app/id'
const ROW = 'Show the update screen'

/** A bundle holding every needle but those `left` keeps out. */
const carrying =
  (left = () => false) =>
  (needle) =>
    left(needle) ? [] : ['assets/index-abcdefgh.js']

/** A bundle holding exactly the needles `held` names. */
const holding =
  (...held) =>
  (needle) =>
    held.includes(needle) ? ['assets/index-abcdefgh.js'] : []

const FLOOR_PIECES = VERSION_FLOOR.map(([needle]) => needle)

/** The checks' verdicts, failing ones with their words. */
function verdicts(checks) {
  return checks.map(({ ok, label }) => [ok, label])
}

describe('what the version floor needs in every build', () => {
  it('names the header, the route and the screen', () => {
    expect(FLOOR_PIECES).toEqual([
      'X-App-Version',
      '/api/app/floor',
      'update-required',
    ])
  })

  it.each(['dev', 'production'])(
    'passes a %s build that carries all three',
    (target) => {
      const checks = versionFloorChecks({
        root: 'dist',
        target,
        platform: 'android',
        listing: WITH_ID,
        carriedIn: holding(...FLOOR_PIECES, PLAY, PACKAGE),
      })

      expect(checks.filter(({ ok }) => !ok)).toEqual([])
    },
  )

  it.each(FLOOR_PIECES)('fails a build without %s, and names it', (missing) => {
    const checks = versionFloorChecks({
      root: 'dist',
      target: 'dev',
      platform: '',
      listing: WITHOUT_ID,
      carriedIn: carrying((needle) => needle === missing),
    })
    const failed = checks.filter(({ ok }) => !ok)

    expect(failed).toHaveLength(1)
    expect(`${failed[0].label} ${failed[0].fix}`).toContain(missing)
  })
})

describe("a production build's store link", () => {
  it('holds an Android store binary to the Play link and the package name', () => {
    const passing = versionFloorChecks({
      root: 'dist',
      target: 'production',
      platform: 'android',
      listing: WITHOUT_ID,
      carriedIn: holding(...FLOOR_PIECES, PLAY, PACKAGE),
    })
    const missingTheLink = versionFloorChecks({
      root: 'dist',
      target: 'production',
      platform: 'android',
      listing: WITHOUT_ID,
      carriedIn: holding(...FLOOR_PIECES, PACKAGE),
    })

    expect(passing.filter(({ ok }) => !ok)).toEqual([])
    expect(verdicts(missingTheLink.filter(({ ok }) => !ok))).toEqual([
      [
        false,
        'dist: the Android store binary carries its Google Play link (com.irchiinnuss.mercurypitch)',
      ],
    ])
  })

  it('holds an iOS store binary to the App Store link with the Apple ID, once the listing has one', () => {
    const passing = versionFloorChecks({
      root: 'dist',
      target: 'production',
      platform: 'ios',
      listing: WITH_ID,
      carriedIn: holding(...FLOOR_PIECES, APP_STORE, '6740000000'),
    })
    const missingTheId = versionFloorChecks({
      root: 'dist',
      target: 'production',
      platform: 'ios',
      listing: WITH_ID,
      carriedIn: holding(...FLOOR_PIECES, APP_STORE),
    })

    expect(passing.filter(({ ok }) => !ok)).toEqual([])
    expect(verdicts(missingTheId.filter(({ ok }) => !ok))).toEqual([
      [
        false,
        'dist: the iOS store binary carries its App Store link (Apple ID 6740000000)',
      ],
    ])
  })

  it('passes an iOS store binary while the listing has no Apple ID, and says what refuses to ship it', () => {
    const checks = versionFloorChecks({
      root: 'dist',
      target: 'production',
      platform: 'ios',
      listing: WITHOUT_ID,
      carriedIn: holding(...FLOOR_PIECES),
    })
    const link = checks.find(({ label }) => label.includes('App Store'))

    expect(checks.filter(({ ok }) => !ok)).toEqual([])
    expect(link?.label).toContain('appStore.appleId')
    expect(link?.label).toContain('src/lib/store-listings.ts')
  })

  it('holds a production build made for no named platform to both links', () => {
    const checks = versionFloorChecks({
      root: 'dist',
      target: 'production',
      platform: '',
      listing: WITH_ID,
      carriedIn: holding(...FLOOR_PIECES, PLAY, PACKAGE),
    })

    expect(verdicts(checks.filter(({ ok }) => !ok))).toEqual([
      [
        false,
        'dist: the store binary carries its App Store link (Apple ID 6740000000)',
      ],
    ])
  })

  it('asks no link of a test build', () => {
    const checks = versionFloorChecks({
      root: 'dist',
      target: 'dev',
      platform: 'ios',
      listing: WITH_ID,
      carriedIn: holding(...FLOOR_PIECES),
    })

    expect(checks.filter(({ ok }) => !ok)).toEqual([])
    expect(checks.some(({ label }) => label.includes('store link'))).toBe(false)
  })

  it("fails a store binary that carries the Developer row, a test build's alone", () => {
    const checks = versionFloorChecks({
      root: 'android assets',
      target: 'production',
      platform: 'android',
      listing: WITHOUT_ID,
      carriedIn: holding(...FLOOR_PIECES, PLAY, PACKAGE, ROW),
    })

    expect(verdicts(checks.filter(({ ok }) => !ok))).toEqual([
      [
        false,
        'android assets: the store binary has no Developer row that shows the update screen',
      ],
    ])
  })
})

describe('the store listing, as the script reads it', () => {
  it('reads the Apple ID and the package name off src/lib/store-listings.ts', () => {
    expect(storeListingFrom(LISTINGS).packageName).toBe(PACKAGE)
    expect(storeListingFrom(LISTINGS).appleId).toMatch(/^\d*$/u)
  })

  it('reads an Apple ID once one is filled in', () => {
    const filled = LISTINGS.replace(/appleId: '\d*'/u, "appleId: '6740000000'")

    expect(storeListingFrom(filled)).toEqual(WITH_ID)
  })

  it('throws on a listing it cannot read, rather than guessing', () => {
    expect(() => storeListingFrom('export const X = 1')).toThrow(
      /store-listings/u,
    )
  })
})
