// ============================================================
// The finished Android bundle, read back before Google Play gets it
// ============================================================
//
// Every bundle here is made by the test: a small zip with the four files the
// check reads, written in the formats Gradle writes them in.

import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateRawSync } from 'node:zlib'
import { afterEach, describe, expect, it } from 'vitest'
import { PERMISSIONS, problems } from './assert-release-bundle.mjs'

const SCRIPT = fileURLToPath(
  new URL('./assert-release-bundle.mjs', import.meta.url),
)
const ROOT = fileURLToPath(new URL('../../../', import.meta.url))

const AD_ID = 'com.google.android.gms.permission.AD_ID'
const PAGE_16K = 0x4000

// ── Writing the formats ──

const varint = (value) => {
  const bytes = []
  let rest = value
  while (rest > 127) {
    bytes.push((rest & 127) | 128)
    rest >>>= 7
  }
  return Buffer.from([...bytes, rest])
}

/** One protobuf field: a number, or bytes, or text. */
const field = (number, value) =>
  typeof value === 'number'
    ? Buffer.concat([varint(number << 3), varint(value)])
    : Buffer.concat([
        varint((number << 3) | 2),
        varint(Buffer.byteLength(value)),
        Buffer.from(value),
      ])
const message = (...fields) => Buffer.concat(fields)

/** An element of a compiled manifest (aapt.pb.XmlNode). */
const element = (name, attributes, ...children) =>
  message(
    field(
      1,
      message(
        field(3, name),
        ...Object.entries(attributes).map(([key, value]) =>
          field(4, message(field(2, key), field(3, value))),
        ),
        ...children.map((child) => field(5, child)),
      ),
    ),
  )

const manifest = (permissions) =>
  element(
    'manifest',
    { package: 'com.example.app' },
    element('uses-sdk', { minSdkVersion: '29' }),
    ...permissions.map((name) => element('uses-permission', { name })),
    // Neither of these asks for a permission.
    element('permission', { name: 'com.example.app.DECLARED' }),
    element(
      'application',
      {},
      element('service', { permission: 'android.permission.BIND_JOB_SERVICE' }),
    ),
  )

const libraries = (...names) =>
  message(
    ...names.map((name) => {
      const [group, artifact, version] = name.split(':')
      return field(
        1,
        field(
          1,
          message(field(1, group), field(2, artifact), field(5, version)),
        ),
      )
    }),
  )

/** The bundle's own settings: how Play aligns the libraries it unpacks. */
const config = (alignment) =>
  field(2, field(2, message(field(1, 1), field(2, alignment))))

/** A shared library with one loadable segment, aligned to `alignment`. */
const library = (alignment) => {
  const bytes = Buffer.alloc(64 + 2 * 56)
  bytes.write('\x7fELF', 0, 'latin1')
  bytes[4] = 2
  bytes.writeBigUInt64LE(64n, 32)
  bytes.writeUInt16LE(56, 54)
  bytes.writeUInt16LE(2, 56)
  // A note segment first: its alignment is nobody's concern.
  bytes.writeUInt32LE(4, 64)
  bytes.writeBigUInt64LE(4n, 64 + 48)
  bytes.writeUInt32LE(1, 120)
  bytes.writeBigUInt64LE(BigInt(alignment), 120 + 48)
  return bytes
}

/** A zip of `files`, every other one deflated. */
const zip = (files) => {
  const body = []
  const directory = []
  let at = 0
  Object.entries(files).forEach(([name, content], index) => {
    const deflated = index % 2 === 0
    const data = deflated ? deflateRawSync(content) : content
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(deflated ? 8 : 0, 8)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt16LE(name.length, 26)
    // An extra field only the local header has, as zipalign writes one.
    local.writeUInt16LE(3, 28)
    const record = Buffer.alloc(46)
    record.writeUInt32LE(0x02014b50, 0)
    record.writeUInt16LE(deflated ? 8 : 0, 10)
    record.writeUInt32LE(data.length, 20)
    record.writeUInt16LE(name.length, 28)
    record.writeUInt32LE(at, 42)
    const written = [local, Buffer.from(name), Buffer.alloc(3), data]
    body.push(...written)
    directory.push(record, Buffer.from(name))
    at += written.reduce((sum, part) => sum + part.length, 0)
  })
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(Object.keys(files).length, 10)
  end.writeUInt32LE(at, 16)
  return Buffer.concat([...body, ...directory, end])
}

/** A bundle that passes, with `changes` on top. */
const bundle = (changes = {}) => {
  const made = {
    permissions: PERMISSIONS,
    libraries: [
      'com.revenuecat.purchases:purchases:10.16.0',
      'com.google.android.gms:play-services-ads-identifier:17.0.1',
    ],
    alignment: 2,
    arm64: PAGE_16K,
    armv7: PAGE_16K,
    ...changes,
  }
  return zip({
    'BundleConfig.pb': config(made.alignment),
    'BUNDLE-METADATA/com.android.tools.build.libraries/dependencies.pb':
      libraries(...made.libraries),
    'base/assets/index.html': Buffer.from('<!doctype html>'),
    'base/manifest/AndroidManifest.xml': manifest(made.permissions),
    'base/lib/arm64-v8a/libdraw.so': library(made.arm64),
    'base/lib/armeabi-v7a/libdraw.so': library(made.armv7),
  })
}

describe('a finished bundle', () => {
  it('passes with the permissions we list and 16 KB libraries', () => {
    expect(problems(bundle())).toEqual([])
  })

  it('fails when a library asks for the advertising ID', () => {
    const found = problems(bundle({ permissions: [...PERMISSIONS, AD_ID] }))

    expect(found).toHaveLength(1)
    expect(found[0]).toContain(AD_ID)
    expect(found[0]).toContain('Advertising ID')
  })

  it('names every other permission nobody here asked for', () => {
    const found = problems(
      bundle({
        permissions: [
          'android.permission.CAMERA',
          ...PERMISSIONS,
          'android.permission.READ_CONTACTS',
        ],
      }),
    )

    expect(found).toHaveLength(2)
    expect(found[0]).toContain('android.permission.CAMERA')
    expect(found[1]).toContain('android.permission.READ_CONTACTS')
  })

  it('fails when a permission the app needs is gone', () => {
    const found = problems(
      bundle({
        permissions: PERMISSIONS.filter(
          (name) => name !== 'android.permission.RECORD_AUDIO',
        ),
      }),
    )

    expect(found).toHaveLength(1)
    expect(found[0]).toContain('android.permission.RECORD_AUDIO')
  })

  it("fails when Facebook's SDK is packed in", () => {
    const found = problems(
      bundle({
        libraries: [
          'androidx.core:core:1.17.0',
          'com.facebook.android:facebook-login:18.0.0',
        ],
      }),
    )

    expect(found).toHaveLength(1)
    expect(found[0]).toContain('com.facebook.android:facebook-login:18.0.0')
  })

  it('fails on a 64-bit library built for 4 KB pages', () => {
    const found = problems(bundle({ arm64: 0x1000 }))

    expect(found).toHaveLength(1)
    expect(found[0]).toContain('base/lib/arm64-v8a/libdraw.so')
    expect(found[0]).toContain('16 KB')
  })

  it('leaves a 32-bit library alone: no such phone has 16 KB pages', () => {
    expect(problems(bundle({ armv7: 0x1000 }))).toEqual([])
  })

  it('fails when Play would unpack the libraries at 4 KB', () => {
    const found = problems(bundle({ alignment: 1 }))

    expect(found).toHaveLength(1)
    expect(found[0]).toContain('16 KB')
  })
})

describe('the script', () => {
  let dir

  afterEach(() => {
    if (dir !== undefined) rmSync(dir, { recursive: true, force: true })
    dir = undefined
  })

  /** The script run by node on a file holding `bytes`, as the build runs it. */
  function run(bytes) {
    dir = mkdtempSync(join(tmpdir(), 'mp-aab-'))
    const file = join(dir, 'app-release.aab')
    if (bytes !== undefined) writeFileSync(file, bytes)
    const result = spawnSync(process.execPath, [SCRIPT, file], {
      encoding: 'utf8',
    })
    return { status: result.status, out: result.stdout + result.stderr }
  }

  it('says ok and ends with 0', () => {
    const { status, out } = run(bundle())

    expect(out).toMatch(/^ok {4}app-release\.aab: 15 permissions, 2 libraries/u)
    expect(status).toBe(0)
  })

  it('says what is wrong and ends with 1', () => {
    const { status, out } = run(
      bundle({ permissions: [...PERMISSIONS, AD_ID] }),
    )

    expect(out).toContain(`FAIL  app-release.aab: `)
    expect(out).toContain(AD_ID)
    expect(status).toBe(1)
  })

  it('ends with 1 on a file that is not a bundle, and on none', () => {
    expect(run(Buffer.from('nothing here')).status).toBe(1)
    expect(run(zip({ 'a.txt': Buffer.from('a') })).status).toBe(1)
    expect(run(undefined).status).toBe(1)
  })

  it('ends with 2 when it is not told which file', () => {
    expect(spawnSync(process.execPath, [SCRIPT]).status).toBe(2)
  })
})

describe('the build', () => {
  const workflow = (name) =>
    readFileSync(`${ROOT}.github/workflows/${name}`, 'utf8')

  it('hands the shared workflow this check', () => {
    expect(workflow('mercurypitch-mobile.yml')).toContain(
      'verify-release-bundle: node apps/mercurypitch/scripts/assert-release-bundle.mjs "$RELEASE_AAB"\n',
    )
  })

  it('reads the bundle after Gradle packed it and before it is uploaded', () => {
    const shared = workflow('capacitor-app.yml')
    const [packed, verified, uploaded] = [
      '- name: Build release bundle and APK\n',
      '- name: Verify the finished bundle\n',
      '- name: Upload release artifacts\n',
    ].map((step) => shared.indexOf(step))

    expect(packed).toBeGreaterThan(0)
    expect(verified).toBeGreaterThan(packed)
    expect(uploaded).toBeGreaterThan(verified)
    expect(shared.slice(verified, uploaded)).toContain(
      'VERIFY_RELEASE_BUNDLE: ${{ inputs.verify-release-bundle }}',
    )
  })
})
