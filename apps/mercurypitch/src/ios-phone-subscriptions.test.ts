// ============================================================
// The iPhone's own word on its subscriptions: the native wiring
// ============================================================
//
// PhoneSubscriptionsPlugin.swift is the app's own plugin, so nothing
// registers it unless ViewController does, and Xcode compiles none of it
// unless the project lists it. It only asks: nothing in it may buy, restore
// or sync, since a sync asks for the Apple account's password and a restore
// moves a subscription. Nothing in CI runs on a phone, so all of it is read
// off the sources, as the sound output's wiring is (ios-audio-output.test.ts).

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')

/** A Swift source with its comments dropped, so prose cannot satisfy a rule. */
const swiftSource = (path: string): string =>
  read(path)
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(/\/\/.*$/gmu, '')

const APP = '../ios/App/App/'
const PLUGIN = swiftSource(`${APP}PhoneSubscriptionsPlugin.swift`)
const VIEW_CONTROLLER = swiftSource(`${APP}ViewController.swift`)
const PROJECT = read('../ios/App/App.xcodeproj/project.pbxproj')
const JS_SIDE = read(
  '../../../packages/mobile-runtime/src/phone-subscriptions.ts',
)

describe('the plugin', () => {
  it('is registered by the app’s own bridge, under the name the page asks for', () => {
    expect(VIEW_CONTROLLER).toContain(
      'bridge?.registerPluginInstance(PhoneSubscriptionsPlugin())',
    )
    expect(PLUGIN).toContain('public let jsName = "PhoneSubscriptions"')
    expect(JS_SIDE).toContain("'PhoneSubscriptions'")
  })

  it.each(['read', 'manage'])('answers %s, which the page calls', (name) => {
    expect(PLUGIN).toContain(
      `CAPPluginMethod(name: "${name}", returnType: CAPPluginReturnPromise)`,
    )
    expect(PLUGIN).toContain(`@objc func ${name}(_ call: CAPPluginCall)`)
    expect(JS_SIDE).toContain(`.${name}()`)
  })

  it('is compiled into the app', () => {
    expect(PROJECT).toMatch(
      /PBXBuildFile; fileRef = (\w+) \/\* PhoneSubscriptionsPlugin\.swift \*\//u,
    )
    // Listed as a file, in its group, as a build file and among the sources.
    expect(PROJECT.match(/PhoneSubscriptionsPlugin\.swift/gu)).toHaveLength(6)
  })

  it('only asks: nothing in it buys, restores or syncs', () => {
    expect(PLUGIN).toContain('Transaction.currentEntitlements')
    expect(PLUGIN).not.toMatch(
      /AppStore\.sync|\.purchase\(|restoreCompletedTransactions|\.finish\(|import RevenueCat/u,
    )
  })

  it('counts a subscription the App Store signed, and no other purchase', () => {
    expect(PLUGIN).toContain('case .verified(let transaction)')
    expect(PLUGIN).toContain('.productType == .autoRenewable')
  })
})
