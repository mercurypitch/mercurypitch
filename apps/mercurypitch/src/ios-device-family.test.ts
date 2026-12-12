// ============================================================
// Which Apple devices the iOS binary declares: the iPhone alone
// ============================================================
//
// Rule (maff, Dec 2026): version 1.0 ships for the iPhone only. There is no
// iPad to test it on, and a binary that declares the iPad makes App Store
// Connect demand 13-inch iPad screenshots. The rule cannot wait for a later
// release either: once a version is on sale, an update may not drop a device
// family it supported (Apple's archived Q&A QA1623), so the first upload
// decides it for good. An iPhone-only app still opens on an iPad, scaled up
// in compatibility mode; that is Apple's doing and needs nothing here.
//
// The family is TARGETED_DEVICE_FAMILY on the App target (1 is the iPhone,
// 2 the iPad), which Xcode writes into the built Info.plist as
// UIDeviceFamily. A `~ipad` key in the source Info.plist is a setting for a
// device the app no longer runs on natively, so none may be left. Nothing in
// PR Gate builds the iOS app, so the rule is read off the files here, and
// the iOS jobs of .github/workflows/capacitor-app.yml check the built app.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), 'utf8')

/** The project file without its `/* name *\/` annotations. */
const PROJECT = read('../ios/App/App.xcodeproj/project.pbxproj').replace(
  /\/\*[\s\S]*?\*\//gu,
  '',
)
const PLIST = read('../ios/App/App/Info.plist').replace(/<!--[\s\S]*?-->/gu, '')
const XCCONFIG = read('../ios/debug.xcconfig')

/** One object's body, `{ ... }`, by its id in the objects table. */
function objectBody(id: string): string {
  const at = PROJECT.search(new RegExp(`\\b${id}\\s*=\\s*\\{`, 'u'))
  if (at < 0) throw new Error(`project.pbxproj: no object ${id}`)
  const open = PROJECT.indexOf('{', at)
  let depth = 0
  for (let i = open; i < PROJECT.length; i += 1) {
    if (PROJECT[i] === '{') depth += 1
    if (PROJECT[i] === '}') depth -= 1
    if (depth === 0) return PROJECT.slice(open + 1, i)
  }
  throw new Error(`project.pbxproj: unbalanced braces in ${id}`)
}

/** The App target's build configurations, as name -> device family. */
function appTargetFamilies(): Record<string, string | undefined> {
  const target =
    /(\w+)\s*=\s*\{\s*isa = PBXNativeTarget;[^}]*?name = App;/u.exec(PROJECT)
  if (target === null) throw new Error('project.pbxproj: no App target')
  const listId = /buildConfigurationList = (\w+)\s*;/u.exec(
    objectBody(target[1]),
  )
  if (listId === null) throw new Error('App target: no configuration list')
  const ids = /buildConfigurations = \(([^)]*)\)/u
    .exec(objectBody(listId[1]))?.[1]
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id !== '')
  if (ids === undefined || ids.length === 0) {
    throw new Error('App target: no build configurations')
  }
  return Object.fromEntries(
    ids.map((id) => {
      const body = objectBody(id)
      const name = /\bname = ("?)([^";]+)\1;/u.exec(body)?.[2] ?? id
      const family = /TARGETED_DEVICE_FAMILY = ("?)([^";]*)\1;/u.exec(body)?.[2]
      return [name, family]
    }),
  )
}

describe('the iOS binary declares the iPhone and no other device', () => {
  it('sets the iPhone family alone on every build configuration of the App target', () => {
    expect(appTargetFamilies()).toEqual({ Debug: '1', Release: '1' })
  })

  it('declares no other family anywhere in the project or its xcconfig', () => {
    const everywhere = [
      ...PROJECT.matchAll(/TARGETED_DEVICE_FAMILY = ("?)([^";]*)\1;/gu),
      ...XCCONFIG.matchAll(/^\s*TARGETED_DEVICE_FAMILY\s*=\s*()(.*?)\s*$/gmu),
    ].map((match) => match[2])

    expect(everywhere.filter((family) => family !== '1')).toEqual([])
  })

  it('keeps no iPad-only key in Info.plist', () => {
    const keys = [...PLIST.matchAll(/<key>([^<]*)<\/key>/gu)].map(
      (match) => match[1],
    )

    expect(keys.filter((key) => /~ipad$/iu.test(key))).toEqual([])
  })
})
