// ============================================================
// The languages both phones are told the app speaks
// ============================================================
//
// The store build offers the languages of the store column (LOCALES in
// store-contents.mjs), and each phone has a list of its own to hold them:
//
//   iOS      CFBundleLocalizations in Info.plist, which the App Store page
//            and the app's own Language setting read. What iOS asks in the
//            app's name ("Mercury Pitch" would like to access the
//            microphone) it asks in the phone's language, with our reason
//            under it, so each language has that reason in an
//            InfoPlist.strings of its own, and the project copies it
//   Android  locales_config.xml, which the App languages screen of Android
//            13 and later reads
//
// A language left out of either list is one the phone never offers, and one
// too many is a promise the app does not keep. Neither shows in a browser or
// in a build here, so the lists are read off the files.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
// @ts-expect-error -- a plain .mjs module with no types, shared with the Vite
// config and with scripts/assert-bundle.mjs.
import { LOCALES } from '../store-contents.mjs'

const here = (path: string): URL => new URL(path, import.meta.url)
const read = (path: string): string => readFileSync(here(path), 'utf8')

const APP = '../ios/App/App/'
const PLIST = read(`${APP}Info.plist`).replace(/<!--[\s\S]*?-->/gu, '')
/** The project file without its `/* name *\/` annotations. */
const PROJECT = read('../ios/App/App.xcodeproj/project.pbxproj').replace(
  /\/\*[\s\S]*?\*\//gu,
  '',
)
const ANDROID = '../android/app/src/main/'
const withoutComments = (xml: string): string =>
  xml.replace(/<!--[\s\S]*?-->/gu, '')

const STORE: readonly string[] = LOCALES.store
/** The languages with a file of their own: Info.plist holds the English. */
const TRANSLATED = STORE.filter((language) => language !== 'en')

/** The strings between two tags of Info.plist, for one top-level key. */
function plistStrings(key: string): string[] {
  const array = new RegExp(
    `<key>${key}</key>\\s*<array>([\\s\\S]*?)</array>`,
    'u',
  ).exec(PLIST)
  if (array === null) throw new Error(`Info.plist: no ${key} array`)
  return [...array[1].matchAll(/<string>([^<]*)<\/string>/gu)].map(
    (match) => match[1],
  )
}

/** What iOS asks for the app: every usage description of Info.plist. */
const ASKED = [...PLIST.matchAll(/<key>(NS\w+UsageDescription)<\/key>/gu)].map(
  (match) => match[1],
)

/** The entries of a .strings file: `"key" = "text";`, the key's quotes
 *  optional. */
function stringsOf(path: string): Record<string, string> {
  const text = read(path).replace(/\/\*[\s\S]*?\*\//gu, '')
  const entry = /"?([\w.]+)"?\s*=\s*"((?:[^"\\]|\\.)*)"\s*;/gu
  const left = text.replace(entry, '').trim()
  if (left !== '') throw new Error(`${path}: cannot read "${left}"`)
  return Object.fromEntries(
    [...text.matchAll(entry)].map((match) => [match[1], match[2]]),
  )
}

/** The body of the one object of the project that `what` names. */
function projectList(what: RegExp): string[] {
  const found = what.exec(PROJECT)
  if (found === null) throw new Error(`project.pbxproj: no ${what.source}`)
  return found[1]
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '')
}

describe('iOS', () => {
  it('lists the languages the store build offers, and no other', () => {
    expect(plistStrings('CFBundleLocalizations')).toEqual(STORE)
  })

  it('has the English in Info.plist itself', () => {
    expect(PLIST).toMatch(
      /<key>CFBundleDevelopmentRegion<\/key>\s*<string>en<\/string>/u,
    )
  })

  it('asks for the microphone and the TV on the Wi-Fi, and for nothing else', () => {
    expect(ASKED).toEqual([
      'NSLocalNetworkUsageDescription',
      'NSMicrophoneUsageDescription',
    ])
  })

  // The Guitar room listens from its first song, and a phone asks only once.
  it('asks for the microphone to hear an instrument too', () => {
    const question = 'NSMicrophoneUsageDescription'
    expect(
      new RegExp(`<key>${question}</key>\\s*<string>([^<]*)`, 'u').exec(
        PLIST,
      )?.[1],
    ).toMatch(/sing or play an instrument/u)
    for (const language of TRANSLATED)
      expect(
        stringsOf(`${APP}${language}.lproj/InfoPlist.strings`)[question],
      ).toMatch(/instrument|strumento/u)
  })

  for (const language of TRANSLATED) {
    it(`gives its reason for each question in ${language}`, () => {
      const said = stringsOf(`${APP}${language}.lproj/InfoPlist.strings`)

      expect(Object.keys(said)).toEqual(ASKED)
      for (const key of ASKED) {
        const english = new RegExp(
          `<key>${key}</key>\\s*<string>([^<]*)</string>`,
          'u',
        ).exec(PLIST)?.[1]
        expect(said[key]).toContain('Mercury Pitch')
        expect(said[key]).not.toBe(english)
        expect(said[key]).toMatch(/\.$/u)
        expect(said[key]).not.toMatch(/[\u2013\u2014]/u)
      }
    })

    it(`copies the ${language} file into the app`, () => {
      const file = new RegExp(
        `(\\w+)\\s*=\\s*\\{isa = PBXFileReference;[^}]*path = ${language}\\.lproj/InfoPlist\\.strings;`,
        'u',
      ).exec(PROJECT)
      const group =
        /(\w+)\s*=\s*\{\s*isa = PBXVariantGroup;\s*children = \(([^)]*)\);\s*name = InfoPlist\.strings;/u.exec(
          PROJECT,
        )
      const copied = new RegExp(
        `(\\w+)\\s*=\\s*\\{isa = PBXBuildFile; fileRef = ${group?.[1]}\\s*;`,
        'u',
      ).exec(PROJECT)

      expect(group?.[2]).toContain(file?.[1])
      expect(
        projectList(
          /isa = PBXResourcesBuildPhase;\s*buildActionMask = \d+;\s*files = \(([^)]*)\)/u,
        ),
      ).toContain(copied?.[1])
      expect(projectList(/knownRegions = \(([^)]*)\)/u)).toContain(language)
    })
  }

  it('carries no file in a language the store build does not offer', () => {
    const folders = readdirSync(here(APP)).filter((name) =>
      name.endsWith('.lproj'),
    )
    expect(folders.sort()).toEqual(
      ['Base', ...TRANSLATED].map((language) => `${language}.lproj`).sort(),
    )
  })
})

describe('Android', () => {
  it('lists the languages the store build offers, and no other', () => {
    expect(withoutComments(read(`${ANDROID}AndroidManifest.xml`))).toMatch(
      /<application\b[^>]*\bandroid:localeConfig="@xml\/locales_config"/u,
    )
    expect(existsSync(here(`${ANDROID}res/xml/locales_config.xml`))).toBe(true)
    const listed = withoutComments(
      read(`${ANDROID}res/xml/locales_config.xml`),
    ).matchAll(/<locale\s+android:name="([^"]+)"\s*\/>/gu)
    expect([...listed].map((match) => match[1])).toEqual(STORE)
  })
})
