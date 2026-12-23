// ============================================================
// The app in a window on an iPad: clear of the window's own controls
// ============================================================
//
// The app is an iPhone app, and an iPad opens it in a window. Since iPadOS 26
// that window has its close, minimize and resize controls over the top left
// corner, which is where every pushed screen has Back. UIKit knows how far
// down they reach, and the web view hears of it as it hears of a notch,
// through env(safe-area-inset-top), which is what the shell's --safe-top is.
//
// Nothing here runs Swift, so the wiring is read off the source. What it does
// is in the picture the iPad job keeps (.github/scripts/open-on-ipad-simulator.sh).

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')

/** A Swift source with its comments dropped, so prose cannot satisfy a rule. */
const swift = (path: string): string =>
  read(path)
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .replace(/\/\/.*$/gmu, '')

const CONTROLLER = swift('../ios/App/App/ViewController.swift')

describe('the window controls of an iPad', () => {
  it('push the app’s top down by as much as they reach under the safe area', () => {
    expect(CONTROLLER).toMatch(
      /window\.edgeInsets\(for: \.safeArea\(cornerAdaptation: \.vertical\)\)\.top\s*-\s*window\.safeAreaInsets\.top/u,
    )
    expect(CONTROLLER).toMatch(/additionalSafeAreaInsets\.top = below/u)
  })

  it('are measured off the window, which the app’s own inset does not change, so it cannot add up', () => {
    expect(CONTROLLER).not.toMatch(/[^.\w](view|webView)\??\.edgeInsets/u)
    expect(CONTROLLER).toMatch(/if additionalSafeAreaInsets\.top != below \{/u)
  })

  it('are looked at whenever the app is laid out, and only where iOS can say', () => {
    expect(CONTROLLER).toMatch(
      /override func viewDidLayoutSubviews\(\) \{\s*super\.viewDidLayoutSubviews\(\)\s*stayClearOfWindowControls\(\)\s*\}/u,
    )
    expect(CONTROLLER).toMatch(/guard #available\(iOS 26\.0, \*\)/u)
  })

  it('are an iPad’s alone: on an iPhone nothing is measured and nothing moves', () => {
    // The idiom says phone for an iPhone app on an iPad; the model does not.
    expect(CONTROLLER).toMatch(
      /guard [^{]*UIDevice\.current\.model\.hasPrefix\("iPad"\)[^{]*else \{ return \}/u,
    )
    expect(CONTROLLER).not.toMatch(/userInterfaceIdiom/u)
  })

  it('reach the page: its --safe-top is the web view’s own safe area', () => {
    expect(read('../../../src/styles/mobile-kit.css')).toMatch(
      /--safe-top:\s*env\(safe-area-inset-top, 0px\);/u,
    )
    expect(read('../index.html')).toMatch(/viewport-fit=cover/u)
  })
})
