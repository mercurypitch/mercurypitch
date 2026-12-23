// ============================================================
// The finished Android bundle, read back before Google Play gets it
// ============================================================
//
// A library brings a manifest and code of its own, and Gradle merges both into
// the app. One version bump can add a permission nobody here asked for, and
// then an answer in Play's forms is wrong. None of it is in our sources, so
// this reads the bundle Gradle packed:
//
// 1. Its permissions are the list below, no more and no fewer. The one to
//    watch is Google's advertising ID: RevenueCat brings the library that
//    reads it, whose later versions ask for the permission. The app never
//    reads the ID, and Play's form says so.
// 2. Facebook's SDK is not in it. capacitor.config.ts keeps it out of the
//    sign-in plugin.
// 3. Its 64-bit libraries load on phones with 16 KB memory pages, which Play
//    demands of every update.
//
//   node scripts/assert-release-bundle.mjs <app-release.aab>
//
// The formats are the public ones: a zip, protobuf messages (aapt2's
// Resources.proto, bundletool's config.proto and app_dependencies.proto) and
// ELF.

import { readFileSync, realpathSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inflateRawSync } from 'node:zlib'

/** Every permission the app asks for on Android. */
export const PERMISSIONS = [
  // From our own manifest, which says what each is for.
  'android.permission.INTERNET',
  'android.permission.RECORD_AUDIO',
  'android.permission.MODIFY_AUDIO_SETTINGS',
  'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
  'android.permission.POST_NOTIFICATIONS',
  // From the plugins and the libraries under them.
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.USE_BIOMETRIC',
  'android.permission.USE_CREDENTIALS',
  'android.permission.USE_FINGERPRINT',
  'android.permission.VIBRATE',
  'android.permission.WAKE_LOCK',
  'com.android.vending.BILLING',
  'com.irchiinnuss.mercurypitch.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION',
]

const AD_ID = 'com.google.android.gms.permission.AD_ID'
const PAGE_16K = 0x4000

const MANIFEST = 'base/manifest/AndroidManifest.xml'
const LIBRARIES =
  'BUNDLE-METADATA/com.android.tools.build.libraries/dependencies.pb'
const CONFIG = 'BundleConfig.pb'

/**
 * A zip's files by name, each a function that reads it.
 *
 * @param {Buffer} bytes
 * @returns {Map<string, () => Buffer>}
 */
function unzip(bytes) {
  const end = bytes.lastIndexOf('PK\x05\x06', undefined, 'latin1')
  if (end < 0) throw new Error('not a zip')
  const files = new Map()
  let at = bytes.readUInt32LE(end + 16)
  for (let left = bytes.readUInt16LE(end + 10); left > 0; left--) {
    const deflated = bytes.readUInt16LE(at + 10) !== 0
    const size = bytes.readUInt32LE(at + 20)
    const nameEnd = at + 46 + bytes.readUInt16LE(at + 28)
    const local = bytes.readUInt32LE(at + 42)
    files.set(bytes.toString('utf8', at + 46, nameEnd), () => {
      const start =
        local +
        30 +
        bytes.readUInt16LE(local + 26) +
        bytes.readUInt16LE(local + 28)
      const data = bytes.subarray(start, start + size)
      return deflated ? inflateRawSync(data) : data
    })
    at = nameEnd + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32)
  }
  return files
}

/**
 * A protobuf message's fields by number, in the order they were written: a
 * number for a varint, the bytes for anything with a length.
 *
 * @param {Buffer | undefined} bytes
 * @returns {(number: number) => any[]}
 */
function message(bytes = Buffer.alloc(0)) {
  const fields = new Map()
  let at = 0
  const varint = () => {
    let value = 0
    for (let scale = 1; ; scale *= 128) {
      const byte = bytes.readUInt8(at++)
      value += (byte & 127) * scale
      if (byte < 128) return value
    }
  }
  while (at < bytes.length) {
    const key = varint()
    const number = Math.floor(key / 8)
    const wire = key % 8
    let value
    if (wire === 0) value = varint()
    else {
      const length = wire === 2 ? varint() : wire === 1 ? 8 : 4
      value = bytes.subarray(at, at + length)
      at += length
    }
    fields.set(number, [...(fields.get(number) ?? []), value])
  }
  return (number) => fields.get(number) ?? []
}

/** Each `uses-permission` of the merged manifest (XmlNode, XmlElement). */
function permissionsOf(manifest) {
  const root = message(message(manifest)(1)[0])
  return root(5)
    .map((child) => message(message(child)(1)[0]))
    .filter((element) => /^uses-permission/u.test(String(element(3)[0])))
    .flatMap((element) => element(4).map((attribute) => message(attribute)))
    .filter((attribute) => String(attribute(2)[0]) === 'name')
    .map((attribute) => String(attribute(3)[0]))
}

/** Each library Gradle packed, as `group:name:version`. */
function librariesOf(dependencies) {
  return message(dependencies)(1)
    .map((library) => message(message(library)(1)[0]))
    .map((maven) => [1, 2, 5].map((n) => String(maven(n)[0] ?? '')).join(':'))
}

/** The alignment of each loadable segment of a 64-bit ELF library. */
function alignments(elf) {
  const table = Number(elf.readBigUInt64LE(32))
  const size = elf.readUInt16LE(54)
  return Array.from(
    { length: elf.readUInt16LE(56) },
    (_, index) => table + index * size,
  )
    .filter((at) => elf.readUInt32LE(at) === 1)
    .map((at) => Number(elf.readBigUInt64LE(at + 48)))
}

/** What the check read, and what is wrong with it. */
function read(bytes) {
  const files = unzip(bytes)
  const file = (name) => {
    const content = files.get(name)
    if (content === undefined) throw new Error(`no ${name} in it`)
    return content()
  }
  const permissions = permissionsOf(file(MANIFEST))
  const libraries = librariesOf(file(LIBRARIES))
  const wrong = []

  for (const name of permissions) {
    if (PERMISSIONS.includes(name)) continue
    wrong.push(
      name === AD_ID
        ? `asks for ${name}, and Play's Advertising ID form says the app does not use it. A library added it: remove it in AndroidManifest.xml with tools:node="remove".`
        : `asks for ${name}, which is not in PERMISSIONS. A library may have added it. Remove it in AndroidManifest.xml with tools:node="remove", or list it here and check Play's Data safety form.`,
    )
  }
  for (const name of PERMISSIONS) {
    if (!permissions.includes(name)) {
      wrong.push(
        `no longer asks for ${name}. If that is meant, take it out of PERMISSIONS.`,
      )
    }
  }
  for (const library of libraries) {
    if (library.startsWith('com.facebook.')) {
      wrong.push(
        `carries ${library}. capacitor.config.ts turns Facebook sign-in off, which keeps its SDK out.`,
      )
    }
  }
  for (const [name, content] of files) {
    if (!/^base\/lib\/(?:arm64-v8a|x86_64)\/.+\.so$/u.test(name)) continue
    if (alignments(content()).some((bytes) => bytes % PAGE_16K !== 0)) {
      wrong.push(
        `${name} is built for 4 KB memory pages, and Play demands 16 KB. Update the library that brings it.`,
      )
    }
  }
  // Optimizations, uncompress_native_libraries, alignment: 2 is 16 KB.
  const native = message(message(message(file(CONFIG))(2)[0])(2)[0])
  if (native(2)[0] !== 2) {
    wrong.push(
      'tells Play to align its native libraries to less than 16 KB. The Android Gradle Plugin sets this from 8.5.1 on.',
    )
  }
  return { permissions, libraries, wrong }
}

/**
 * What is wrong with the bundle in `bytes`, one sentence each.
 *
 * @param {Buffer} bytes
 * @returns {string[]}
 */
export const problems = (bytes) => read(bytes).wrong

/**
 * The check on the file named in `argv`, its verdict printed.
 *
 * @param {string[]} argv
 * @returns {number} the exit code
 */
export function main(argv) {
  const path = argv[2]
  if (path === undefined) {
    console.error(
      'usage: node scripts/assert-release-bundle.mjs <app-release.aab>',
    )
    return 2
  }
  const name = basename(path)
  let result
  try {
    result = read(readFileSync(path))
  } catch (error) {
    console.error(`FAIL  ${name}: no bundle to read (${error.message})`)
    return 1
  }
  for (const sentence of result.wrong) {
    console.error(`FAIL  ${name}: ${sentence}`)
  }
  if (result.wrong.length > 0) return 1
  console.log(
    `ok    ${name}: ${result.permissions.length} permissions, ${result.libraries.length} libraries, 16 KB pages`,
  )
  return 0
}

/**
 * Whether node was given this file to run, and not a module that imports it.
 * Compared as real paths, as assert-bundle.mjs does, so a symlinked folder
 * still runs the check.
 */
const isEntryPoint = () => {
  const entry = process.argv[1]
  if (entry === undefined) return false
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url))
  } catch {
    return false
  }
}

if (isEntryPoint()) process.exit(main(process.argv))
