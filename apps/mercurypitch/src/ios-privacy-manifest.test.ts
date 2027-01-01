// ============================================================
// The App target's privacy manifest declares what the app's code reads
// ============================================================
//
// Since 1 May 2024 App Store Connect refuses an upload whose code calls a
// "required reason" API without a privacy manifest that names the API's
// category and an approved reason (Apple: "Describing use of required reason
// API"). The app's own Swift reads and writes UserDefaults (the TV switches in
// LyricsWindow/), and so do Capacitor plugins that are compiled into the same
// executable and ship no manifest of their own (@capacitor/preferences,
// @capgo/capacitor-social-login). Their use belongs in this manifest.
//
// The rule, read off the files because nothing in PR Gate builds the iOS app:
// ios/App/App/PrivacyInfo.xcprivacy exists, is a property list, is copied by
// the App target's Resources phase, and declares, with an approved reason,
// every category the scanned code uses. A new call (say, a file's
// modificationDate) fails here until the manifest declares it. The iOS jobs
// of .github/workflows/capacitor-app.yml check the built app for the file.
//
// NSPrivacyCollectedDataTypes says the same as the App Privacy answers in App
// Store Connect, type by type (ANSWERS below). Change the three together: the
// answers there, the manifest and ANSWERS. App Store Connect names more, from
// the manifest in Google's sign-in package: Phone Number, Other Usage Data, and
// App Functionality for Coarse Location. An app's own manifest leaves out what
// a package's manifest says (Apple: "Describing data use in privacy
// manifests"); Xcode's privacy report puts them together.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const IOS = fileURLToPath(new URL('../ios/App/', import.meta.url))
const MANIFEST = join(IOS, 'App/PrivacyInfo.xcprivacy')
const PROJECT = readFileSync(
  join(IOS, 'App.xcodeproj/project.pbxproj'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

// Apple's categories, the APIs in each and the approved reasons, from the
// NSPrivacyAccessedAPIType and NSPrivacyAccessedAPITypeReasons pages of the
// Bundle Resources documentation (read 11 Dec 2026). Swift and Objective-C
// spellings both, since a package may be either.
const CATEGORIES = {
  NSPrivacyAccessedAPICategoryUserDefaults: {
    apis: [/\bNSUserDefaults\b/u, /\bUserDefaults\b/u, /@AppStorage\b/u],
    reasons: ['CA92.1', '1C8F.1', 'C56D.1', 'AC6B.1'],
  },
  NSPrivacyAccessedAPICategoryFileTimestamp: {
    apis: [
      /\b(?:creationDate|modificationDate|fileModificationDate)\b/u,
      /\b(?:contentModificationDateKey|creationDateKey)\b/u,
      /\bNSFile(?:Creation|Modification)Date\b/u,
      /\bNSURL(?:ContentModification|Creation)DateKey\b/u,
      /\b(?:f?getattrlist|getattrlistbulk|getattrlistat)\s*\(/u,
      /\b(?:stat|fstat|fstatat|lstat)\s*\(/u,
    ],
    reasons: ['DDA9.1', 'C617.1', '3B52.1', '0A2A.1'],
  },
  NSPrivacyAccessedAPICategorySystemBootTime: {
    apis: [/\bsystemUptime\b/u, /\bmach_absolute_time\s*\(/u],
    reasons: ['35F9.1', '8FFB.1', '3D61.1'],
  },
  NSPrivacyAccessedAPICategoryDiskSpace: {
    apis: [
      /\bvolume(?:AvailableCapacity\w*|TotalCapacity)Key\b/u,
      /\bNSURLVolume(?:AvailableCapacity\w*|TotalCapacity)Key\b/u,
      /\b(?:systemFreeSize|systemSize|NSFileSystemFreeSize|NSFileSystemSize)\b/u,
      /\b(?:statfs|statvfs|fstatfs|fstatvfs)\s*\(/u,
      /\b(?:f?getattrlist|getattrlistat)\s*\(/u,
    ],
    reasons: ['85F4.1', 'E174.1', '7D9E.1', 'B728.1'],
  },
  NSPrivacyAccessedAPICategoryActiveKeyboards: {
    apis: [/\bactiveInputModes\b/u],
    reasons: ['3EC4.1', '54BD.1'],
  },
} as const
type Category = keyof typeof CATEGORIES

// Every name Apple gives a kind of collected data and a purpose, without the
// prefix, from the NSPrivacyCollectedDataType and
// NSPrivacyCollectedDataTypePurposes pages of the same documentation (read 23
// Dec 2026). "PhotosorVideos" is Apple's own spelling.
const TYPE = 'NSPrivacyCollectedDataType'
const PURPOSE = 'NSPrivacyCollectedDataTypePurpose'
const APPLE_TYPES =
  `Name EmailAddress PhoneNumber PhysicalAddress OtherUserContactInfo Health
  Fitness PaymentInfo CreditInfo OtherFinancialInfo PreciseLocation
  CoarseLocation SensitiveInfo Contacts EmailsOrTextMessages PhotosorVideos
  AudioData GameplayContent CustomerSupport OtherUserContent BrowsingHistory
  SearchHistory UserID DeviceID PurchaseHistory ProductInteraction
  AdvertisingData OtherUsageData CrashData PerformanceData OtherDiagnosticData
  EnvironmentScanning Hands Head OtherDataTypes`.split(/\s+/u)
const APPLE_PURPOSES =
  `ThirdPartyAdvertising DeveloperAdvertising Analytics ProductPersonalization
  AppFunctionality Other`.split(/\s+/u)

interface Answer {
  linked: boolean
  purposes: string[]
}

/** The App Privacy answers about what our own code and servers do. */
const ANSWERS: Record<string, Answer> = {
  // The account's address, and the product mail a singer may turn on.
  EmailAddress: {
    linked: true,
    purposes: ['AppFunctionality', 'DeveloperAdvertising'],
  },
  // What Apple or Google sends at sign-in. Product news by email greets by it.
  Name: {
    linked: true,
    purposes: ['AppFunctionality', 'DeveloperAdvertising'],
  },
  // The account's id, on everything it saves. RevenueCat knows a customer by
  // it and shows what each one bought.
  UserID: { linked: true, purposes: ['Analytics', 'AppFunctionality'] },
  // The random id a usage count carries, and the random key by which a party
  // on a TV knows this phone again.
  DeviceID: { linked: true, purposes: ['Analytics', 'AppFunctionality'] },
  // RevenueCat's App Privacy page asks every app that uses it for both.
  PurchaseHistory: {
    linked: true,
    purposes: ['Analytics', 'AppFunctionality'],
  },
  // An imported song. The microphone's sound stays on the phone.
  AudioData: { linked: true, purposes: ['AppFunctionality'] },
  // The note in a report.
  OtherUserContent: { linked: true, purposes: ['AppFunctionality'] },
  // Results and progress, and the usage counts.
  ProductInteraction: {
    linked: true,
    purposes: ['Analytics', 'AppFunctionality'],
  },
  // The voiceprint's numbers, the library list and the settings.
  OtherDataTypes: {
    linked: true,
    purposes: ['Analytics', 'AppFunctionality'],
  },
  // The country RevenueCat keeps with a customer, from the purchase or from
  // the IP address, which it does not keep.
  CoarseLocation: { linked: true, purposes: ['Analytics'] },
  // The servers' logs, kept for seven days. A line can name the account.
  OtherDiagnosticData: { linked: true, purposes: ['AppFunctionality'] },
  // A lyrics lookup, sent from the phone to LRCLIB.
  SearchHistory: { linked: false, purposes: ['AppFunctionality'] },
}

/** A source file without its comments, so prose cannot trip or pass a rule. */
function code(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/\/\/.*$/gmu, '')
}

/** The required-reason categories a piece of source code calls into. */
function categoriesUsedIn(source: string): Category[] {
  const text = code(source)
  return (Object.keys(CATEGORIES) as Category[]).filter((category) =>
    CATEGORIES[category].apis.some((api) => api.test(text)),
  )
}

const SOURCE = /\.(?:swift|m|mm|c|h)$/u

/** Every Swift, Objective-C and C file under `dir`, skipping tests. */
function sourcesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      return /^(?:Tests?|\.build|node_modules)$/u.test(name)
        ? []
        : sourcesUnder(path)
    }
    return SOURCE.test(name) ? [path] : []
  })
}

/** Which category each file under `dir` uses, as `category -> files`. */
function usageUnder(dir: string): Map<Category, string[]> {
  const usage = new Map<Category, string[]>()
  for (const file of sourcesUnder(dir)) {
    for (const category of categoriesUsedIn(readFileSync(file, 'utf8'))) {
      usage.set(category, [...(usage.get(category) ?? []), file])
    }
  }
  return usage
}

// ── a property list, strictly ────────────────────────────────────────────

type Plist = string | number | boolean | Plist[] | { [key: string]: Plist }

/** Parses an XML property list, throwing on anything that is not one. */
function parsePlist(xml: string): Plist {
  const tokens = xml
    .replace(/<\?xml[^>]*\?>/u, '')
    .replace(/<!DOCTYPE[^>]*>/u, '')
    .replace(/<!--[\s\S]*?-->/gu, '')
    .match(/<[^>]+>|[^<]+/gu)
    ?.map((token) => token.trim())
    .filter((token) => token !== '')
  if (tokens === undefined) throw new Error('empty property list')
  let at = 0
  const take = (): string => {
    const token = tokens[at]
    if (token === undefined) throw new Error('property list ends early')
    at += 1
    return token
  }
  const expect = (want: string): void => {
    const got = take()
    if (got !== want) throw new Error(`expected ${want}, found ${got}`)
  }
  const text = (tag: string): string => {
    if (tokens[at] === `</${tag}>`) {
      at += 1
      return ''
    }
    const value = take()
    expect(`</${tag}>`)
    return value
  }
  const value = (): Plist => {
    const open = take()
    switch (open) {
      case '<true/>':
        return true
      case '<false/>':
        return false
      case '<array/>':
        return []
      case '<dict/>':
        return {}
      case '<string>':
        return text('string')
      case '<integer>': {
        const n = Number(text('integer'))
        if (!Number.isInteger(n)) throw new Error('not an integer')
        return n
      }
      case '<array>': {
        const items: Plist[] = []
        while (tokens[at] !== '</array>') items.push(value())
        at += 1
        return items
      }
      case '<dict>': {
        const dict: { [key: string]: Plist } = {}
        while (tokens[at] !== '</dict>') {
          expect('<key>')
          const key = text('key')
          if (key in dict) throw new Error(`duplicate key ${key}`)
          dict[key] = value()
        }
        at += 1
        return dict
      }
      default:
        throw new Error(`not a property list value: ${open}`)
    }
  }
  expect('<plist version="1.0">')
  const root = value()
  expect('</plist>')
  if (at !== tokens.length) throw new Error('content after </plist>')
  return root
}

function readManifest(): { [key: string]: Plist } {
  const root = parsePlist(readFileSync(MANIFEST, 'utf8'))
  if (typeof root !== 'object' || Array.isArray(root)) {
    throw new Error('the manifest root is not a dictionary')
  }
  return root
}

/** The declared categories, as category -> reasons. */
function declared(): Map<string, string[]> {
  const types = readManifest().NSPrivacyAccessedAPITypes
  if (!Array.isArray(types)) throw new Error('no NSPrivacyAccessedAPITypes')
  return new Map(
    types.map((entry) => {
      if (typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error('an NSPrivacyAccessedAPITypes entry is not a dict')
      }
      const reasons = entry.NSPrivacyAccessedAPITypeReasons
      return [
        String(entry.NSPrivacyAccessedAPIType),
        Array.isArray(reasons) ? reasons.map(String) : [],
      ]
    }),
  )
}

/** One entry of NSPrivacyCollectedDataTypes, its names without the prefix. */
interface Collected extends Answer {
  type: string
  tracking: boolean
}

/** The collected data types, throwing on an entry Apple could not read. */
function collected(): Collected[] {
  const types = readManifest().NSPrivacyCollectedDataTypes
  if (!Array.isArray(types)) throw new Error('no NSPrivacyCollectedDataTypes')
  const named = (value: Plist | undefined, prefix: string): string => {
    if (typeof value !== 'string' || !value.startsWith(prefix)) {
      throw new Error(`not a ${prefix} name: ${String(value)}`)
    }
    return value.slice(prefix.length)
  }
  return types.map((entry) => {
    if (typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error('an NSPrivacyCollectedDataTypes entry is not a dict')
    }
    const linked = entry.NSPrivacyCollectedDataTypeLinked
    const tracking = entry.NSPrivacyCollectedDataTypeTracking
    const purposes = entry.NSPrivacyCollectedDataTypePurposes
    const type = named(entry.NSPrivacyCollectedDataType, TYPE)
    if (typeof linked !== 'boolean' || typeof tracking !== 'boolean') {
      throw new Error(`${type}: Linked and Tracking are not both true or false`)
    }
    if (!Array.isArray(purposes)) throw new Error(`${type}: no purposes`)
    return {
      type,
      linked,
      tracking,
      purposes: purposes.map((purpose) => named(purpose, PURPOSE)),
    }
  })
}

// ── the project file ─────────────────────────────────────────────────────

/** One object's body, by its id in the objects table. */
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

/** The ids in a `name = ( a, b, );` list of an object body. */
function idList(body: string, name: string): string[] {
  const list = new RegExp(`\\b${name} = \\(([^)]*)\\)`, 'u').exec(body)
  if (list === null) throw new Error(`no ${name} list`)
  return list[1]
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id !== '')
}

/** The ids of every object of class `isa` whose body matches `where`. */
function objectsOf(isa: string, where: RegExp = /(?:)/u): string[] {
  return [
    ...PROJECT.matchAll(
      new RegExp(`(\\w+)\\s*=\\s*\\{\\s*isa = ${isa};`, 'gu'),
    ),
  ]
    .map((match) => match[1])
    .filter((id) => where.test(objectBody(id)))
}

// ── the code that shares the app's executable ─────────────────────────────

/**
 * Local Swift packages linked into the App target that ship no manifest of
 * their own: the Capacitor plugins named in CapApp-SPM/Package.swift and
 * the repository's AudioSessionKit. Each is a static library compiled into
 * the app's executable, which this manifest therefore speaks for. Remote
 * packages (RevenueCat, Google Sign-In and theirs) are not on disk here; each
 * ships its own manifest in a resource bundle.
 */
function linkedPackagesWithoutManifest(): string[] {
  const spm = join(IOS, 'CapApp-SPM')
  const local = [
    ...readFileSync(join(spm, 'Package.swift'), 'utf8').matchAll(
      /\.package\(name: "[^"]+", path: "([^"]+)"\)/gu,
    ),
  ].map((match) => resolve(spm, match[1]))
  const packages = [
    ...local,
    fileURLToPath(
      new URL('../../../packages/ios-audio-session', import.meta.url),
    ),
  ]
  return packages.filter(
    (dir) =>
      !readdirSync(nativeSources(dir), { recursive: true }).some((name) =>
        String(name).endsWith('PrivacyInfo.xcprivacy'),
      ),
  )
}

/** Where a package's native sources live. */
function nativeSources(dir: string): string {
  return existsSync(join(dir, 'ios')) ? join(dir, 'ios') : dir
}

// ── the rules ────────────────────────────────────────────────────────────

describe('the required-reason scan', () => {
  it.each([
    ['UserDefaults.standard.set(on, forKey: key)', 'UserDefaults'],
    ['[[NSUserDefaults standardUserDefaults] boolForKey:k];', 'UserDefaults'],
    ['let d = attrs[.modificationDate] as? Date', 'FileTimestamp'],
    [
      'let values = try url.resourceValues(forKeys: [.creationDateKey])',
      'FileTimestamp',
    ],
    ['if stat(path, &info) == 0 {}', 'FileTimestamp'],
    ['let up = ProcessInfo.processInfo.systemUptime', 'SystemBootTime'],
    ['let t = mach_absolute_time()', 'SystemBootTime'],
    [
      'let k: URLResourceKey = .volumeAvailableCapacityForImportantUsageKey',
      'DiskSpace',
    ],
    ['let free = attrs[.systemFreeSize]', 'DiskSpace'],
    ['let modes = UITextInputMode.activeInputModes', 'ActiveKeyboards'],
  ])('finds %s as %s', (source, category) => {
    expect(categoriesUsedIn(source)).toContain(
      `NSPrivacyAccessedAPICategory${category}`,
    )
  })

  it('ignores an API named only in a comment', () => {
    expect(
      categoriesUsedIn(
        '// UserDefaults would be simpler\n/* stat( */ let a = 1',
      ),
    ).toEqual([])
  })
})

describe('the property list reader', () => {
  const wrap = (body: string): string =>
    `<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">${body}</plist>`

  it('reads a dictionary of the kinds a manifest holds', () => {
    expect(
      parsePlist(
        wrap(
          '<dict><key>a</key><false/><key>b</key><array><string>x</string></array><key>c</key><array/></dict>',
        ),
      ),
    ).toEqual({ a: false, b: ['x'], c: [] })
  })

  it.each([
    ['an unclosed dictionary', '<dict><key>a</key><true/>'],
    ['a value with no key', '<dict><true/></dict>'],
    ['a misspelt tag', '<dict><key>a</key><flase/></dict>'],
    ['a repeated key', '<dict><key>a</key><true/><key>a</key><true/></dict>'],
  ])('rejects %s', (_name, body) => {
    expect(() => parsePlist(wrap(body))).toThrow()
  })
})

describe('the App target privacy manifest', () => {
  it('is a valid property list at ios/App/App/PrivacyInfo.xcprivacy', () => {
    expect(existsSync(MANIFEST)).toBe(true)
    expect(() => readManifest()).not.toThrow()
  })

  it('declares no tracking and no tracking domains', () => {
    const manifest = readManifest()

    expect(manifest.NSPrivacyTracking).toBe(false)
    expect(manifest.NSPrivacyTrackingDomains).toEqual([])
  })

  it('declares the collected data as App Privacy is answered', () => {
    const declaredAnswers = collected().map(
      ({ type, linked, purposes }): [string, Answer] => [
        type,
        { linked, purposes: [...purposes].sort() },
      ],
    )

    expect(new Set(declaredAnswers.map(([type]) => type)).size).toBe(
      declaredAnswers.length,
    )
    expect(Object.fromEntries(declaredAnswers)).toEqual(ANSWERS)
  })

  it('names collected data and purposes with Apple’s words, none for tracking', () => {
    for (const { type, purposes, tracking } of collected()) {
      expect(APPLE_TYPES).toContain(type)
      expect(purposes.length, type).toBeGreaterThan(0)
      expect(
        purposes.filter((purpose) => !APPLE_PURPOSES.includes(purpose)),
        type,
      ).toEqual([])
      expect(tracking, type).toBe(false)
    }
  })

  it('gives each category it declares at least one of its approved reasons', () => {
    for (const [category, reasons] of declared()) {
      expect(Object.keys(CATEGORIES)).toContain(category)
      const approved: readonly string[] =
        CATEGORIES[category as Category].reasons
      expect(reasons.length, category).toBeGreaterThan(0)
      expect(
        reasons.filter((reason) => !approved.includes(reason)),
        category,
      ).toEqual([])
    }
  })

  it('declares every category the app’s own code under ios/App/App uses', () => {
    const used = usageUnder(join(IOS, 'App'))
    const have = declared()

    const missing = [...used].filter(([category]) => !have.has(category))
    expect(missing).toEqual([])
    expect(used.has('NSPrivacyAccessedAPICategoryUserDefaults')).toBe(true)
  })

  it('declares every category of the plugins compiled into the app without a manifest', () => {
    const have = declared()
    const missing = linkedPackagesWithoutManifest().flatMap((dir) =>
      [...usageUnder(nativeSources(dir))]
        .filter(([category]) => !have.has(category))
        .map(([category, files]) => `${category}: ${files.join(', ')}`),
    )

    expect(missing).toEqual([])
  })

  it('gives UserDefaults the app-only reason, CA92.1', () => {
    expect(declared().get('NSPrivacyAccessedAPICategoryUserDefaults')).toEqual([
      'CA92.1',
    ])
  })

  it('is copied into the app by the App target’s Resources phase', () => {
    const files = objectsOf(
      'PBXFileReference',
      /\bpath = PrivacyInfo\.xcprivacy;/u,
    )
    expect(files).toHaveLength(1)
    const buildFiles = objectsOf(
      'PBXBuildFile',
      new RegExp(`\\bfileRef = ${files[0]}\\s*;`, 'u'),
    )
    const target = objectsOf('PBXNativeTarget', /\bname = App;/u)
    expect(target).toHaveLength(1)
    const resources = idList(objectBody(target[0]), 'buildPhases').filter(
      (id) => /isa = PBXResourcesBuildPhase;/u.test(objectBody(id)),
    )
    expect(resources).toHaveLength(1)
    const copied = idList(objectBody(resources[0]), 'files')

    expect(buildFiles.filter((id) => copied.includes(id))).toHaveLength(1)
  })

  it('sits in the App group beside Info.plist, so the path resolves', () => {
    const app = objectsOf('PBXGroup', /\bpath = App;/u)
    const files = objectsOf(
      'PBXFileReference',
      /\bpath = PrivacyInfo\.xcprivacy;/u,
    )

    expect(app).toHaveLength(1)
    expect(idList(objectBody(app[0]), 'children')).toContain(files[0])
  })
})
