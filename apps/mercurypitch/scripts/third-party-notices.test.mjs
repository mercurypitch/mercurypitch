// ============================================================
// The notices list, built from what the bundle contains
// ============================================================
//
// Each test lays out a small node_modules of its own, so what is being
// checked is the rule (a package in the bundle brings its texts; one with
// none stops the build), not today's dependency tree.

import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { NOTICES_FILE, buildNotices, thirdPartyNotices, } from './third-party-notices.mjs'

const MIT =
  'MIT License\n\nCopyright (c) Example Maker\n\nPermission granted.\n'

/** @type {string} */
let root
/** @type {string} */
let app

/**
 * A package in the fixture's pnpm store, with its package.json, an index
 * module and any other files given. Returns the index module's path.
 *
 * @param {string} name
 * @param {string} version
 * @param {Record<string, unknown>} manifest
 * @param {Record<string, string>} [files]
 */
function pkg(name, version, manifest, files = {}) {
  const dir = join(
    root,
    'node_modules/.pnpm',
    `${name.replace('/', '+')}@${version}`,
    'node_modules',
    name,
  )
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name, version, ...manifest }),
  )
  writeFileSync(join(dir, 'index.js'), 'export {}\n')
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true })
    writeFileSync(join(dir, file), text)
  }
  return join(dir, 'index.js')
}

/** A file under the fixture's app folder. @param {string} path @param {string} text */
function appFile(path, text) {
  mkdirSync(dirname(join(app, path)), { recursive: true })
  writeFileSync(join(app, path), text)
}

/** @param {Partial<Parameters<typeof buildNotices>[0]>} input */
function build(input) {
  return buildNotices({
    moduleIds: [],
    appDir: app,
    repoDir: root,
    entries: [],
    npmTexts: {},
    nativePackages: [],
    appNotice: {},
    ...input,
  })
}

/** @param {ReturnType<typeof buildNotices>} notices @param {string} id */
const entry = (notices, id) => notices.entries.find((e) => e.id === id)

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'third-party-notices-'))
  app = join(root, 'apps/app')
  mkdirSync(app, { recursive: true })
})

afterEach(() => {
  rmSync(root, { recursive: true, force: true })
})

describe('buildNotices', () => {
  it('stops on a package in the bundle with no license file and no entry', () => {
    const id = pkg('bare', '1.0.0', { license: 'MIT' })
    expect(() => build({ moduleIds: [id] })).toThrow(/bare@1\.0\.0/)
  })

  it('takes the text of a package that ships none from the hand-kept list', () => {
    const id = pkg('bare', '1.0.0', { license: 'MIT' })
    appFile('third-party/texts/bare.txt', MIT)
    const notices = build({
      moduleIds: [id],
      npmTexts: {
        bare: {
          license: 'MIT',
          texts: ['third-party/texts/bare.txt'],
          from: [],
        },
      },
    })
    const bare = entry(notices, 'npm:bare@1.0.0')
    expect(bare?.texts).toHaveLength(1)
    expect(notices.texts[bare?.texts?.[0] ?? '']).toBe(MIT)
  })

  it('keeps both the LICENSE and the NOTICE of a package', () => {
    const id = pkg(
      'both',
      '2.0.0',
      { license: 'Apache-2.0' },
      { LICENSE: 'Apache License\n', NOTICE: 'Both\nCopyright Example\n' },
    )
    const notices = build({ moduleIds: [id] })
    const texts = (entry(notices, 'npm:both@2.0.0')?.texts ?? []).map(
      (textId) => notices.texts[textId],
    )
    expect(texts).toEqual(['Apache License\n', 'Both\nCopyright Example\n'])
  })

  it("names a font by its own family, as its @fontsource package's metadata gives it", () => {
    const OFL = 'Copyright Example Type\n\nSIL OPEN FONT LICENSE Version 1.1\n'
    const variable = pkg(
      '@fontsource-variable/example-serif',
      '5.3.0',
      { license: 'OFL-1.1' },
      {
        LICENSE: OFL,
        'metadata.json': JSON.stringify({
          id: 'example-serif',
          family: 'Example Serif',
        }),
      },
    )
    const fixed = pkg(
      '@fontsource/example-mono',
      '5.1.0',
      { license: 'OFL-1.1' },
      {
        LICENSE: OFL,
        'metadata.json': JSON.stringify({ family: 'Example Mono' }),
      },
    )
    const unnamed = pkg(
      '@fontsource-variable/example-unnamed',
      '1.0.0',
      { license: 'OFL-1.1' },
      { LICENSE: OFL },
    )
    const library = pkg(
      'example-lib',
      '1.0.0',
      { license: 'MIT' },
      {
        LICENSE: MIT,
        'metadata.json': JSON.stringify({ family: 'Not a font' }),
      },
    )
    const notices = build({ moduleIds: [variable, fixed, unnamed, library] })

    expect(
      entry(notices, 'npm:@fontsource-variable/example-serif@5.3.0'),
    ).toMatchObject({
      group: 'fonts',
      name: 'Example Serif',
      package: '@fontsource-variable/example-serif',
      version: '5.3.0',
    })
    expect(entry(notices, 'npm:@fontsource/example-mono@5.1.0')).toMatchObject({
      name: 'Example Mono',
      package: '@fontsource/example-mono',
    })
    // No family to read: the package's own name, as before.
    const bare = entry(
      notices,
      'npm:@fontsource-variable/example-unnamed@1.0.0',
    )
    expect(bare?.name).toBe('@fontsource-variable/example-unnamed')
    expect(bare).not.toHaveProperty('package')
    // Only a @fontsource package names a font this way.
    expect(entry(notices, 'npm:example-lib@1.0.0')?.name).toBe('example-lib')
    expect(entry(notices, 'npm:example-lib@1.0.0')).not.toHaveProperty(
      'package',
    )
  })

  it('stores a text two packages share once', () => {
    const one = pkg('one', '1.0.0', { license: 'MIT' }, { LICENSE: MIT })
    const two = pkg('two', '1.0.0', { license: 'MIT' }, { 'LICENSE.md': MIT })
    const notices = build({ moduleIds: [one, two] })
    expect(Object.keys(notices.texts)).toHaveLength(1)
    expect(entry(notices, 'npm:one@1.0.0')?.texts).toEqual(
      entry(notices, 'npm:two@1.0.0')?.texts,
    )
  })

  it('leaves out the packages the bundle does not contain', () => {
    const shipped = pkg(
      'shipped',
      '1.0.0',
      { license: 'MIT' },
      { LICENSE: MIT },
    )
    pkg('@types/shipped', '1.0.0', { license: 'MIT' }, { LICENSE: MIT })
    pkg('sharp', '0.35.5', { license: 'Apache-2.0' }, { LICENSE: 'Apache\n' })
    const notices = build({ moduleIds: [shipped] })
    expect(notices.entries.map((e) => e.id)).toEqual(['npm:shipped@1.0.0'])
  })

  it('reads module ids the way Vite writes them', () => {
    const id = pkg('worker-dep', '1.0.0', { license: 'MIT' }, { LICENSE: MIT })
    const notices = build({
      moduleIds: [
        `${id}?worker_file&type=module`,
        '\0vite/preload-helper.js',
        join(root, 'src/main.ts'),
      ],
    })
    expect(notices.entries.map((e) => e.id)).toEqual(['npm:worker-dep@1.0.0'])
  })

  it('links every MPL-2.0 package to its source, and stops on one without', () => {
    const linked = pkg(
      'linked',
      '1.0.0',
      {
        license: 'MPL-2.0',
        repository: {
          type: 'git',
          url: 'git+https://github.com/example/linked.git',
        },
      },
      { LICENSE: 'Mozilla Public License Version 2.0\n' },
    )
    expect(
      entry(build({ moduleIds: [linked] }), 'npm:linked@1.0.0')?.source,
    ).toBe('https://github.com/example/linked')
    const unlinked = pkg(
      'unlinked',
      '1.0.0',
      { license: 'MPL-2.0' },
      { LICENSE: 'Mozilla Public License Version 2.0\n' },
    )
    expect(() => build({ moduleIds: [unlinked] })).toThrow(/unlinked@1\.0\.0/)
  })

  it('keeps a hand-kept entry to the builds that carry what it covers', () => {
    appFile('third-party/texts/x.txt', MIT)
    const base = {
      license: 'MIT',
      texts: ['third-party/texts/x.txt'],
      from: [],
    }
    const notices = build({
      moduleIds: [join(root, 'src/workers/used.ts')],
      ships: (path) => path === 'models/shipped.onnx',
      entries: [
        {
          ...base,
          id: 'by-module',
          group: 'models',
          name: 'A',
          when: { module: ['src/workers/used.ts'] },
        },
        {
          ...base,
          id: 'not-by-module',
          group: 'models',
          name: 'B',
          when: { module: ['src/workers/unused.ts'] },
        },
        {
          ...base,
          id: 'by-file',
          group: 'models',
          name: 'C',
          when: { file: ['models/shipped.onnx'] },
        },
        {
          ...base,
          id: 'not-by-file',
          group: 'models',
          name: 'D',
          when: { file: ['models/absent.onnx'] },
        },
        {
          ...base,
          id: 'always',
          group: 'phone-frameworks',
          name: 'E',
          platform: 'ios',
        },
      ],
    })
    expect(notices.entries.map((e) => e.id).sort()).toEqual([
      'always',
      'by-file',
      'by-module',
    ])
    expect(entry(notices, 'always')?.platform).toBe('ios')
  })

  it('lists a native package whose JavaScript the bundle does not hold', () => {
    const index = pkg(
      'native-only',
      '3.0.0',
      { license: 'MIT' },
      { LICENSE: MIT },
    )
    // pnpm links a direct dependency into the app's own node_modules.
    mkdirSync(join(app, 'node_modules'), { recursive: true })
    symlinkSync(dirname(index), join(app, 'node_modules/native-only'))
    const notices = build({
      nativePackages: [
        {
          package: 'native-only',
          group: 'phone-frameworks',
          platform: 'android',
        },
      ],
    })
    const native = entry(notices, 'npm:native-only@3.0.0')
    expect(native?.group).toBe('phone-frameworks')
    expect(native?.platform).toBe('android')
  })

  it('credits each shipped song with its page and its license', () => {
    appFile(
      'third-party/texts/cc-by-4.0.txt',
      'Attribution 4.0 International\n',
    )
    const song = {
      slug: 'an-example-song',
      title: 'An Example Song',
      artist: 'An Example Artist',
      attribution: {
        url: 'https://example.com/song',
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      },
    }
    const notices = build({
      songs: [song],
      songChanges: { 'an-example-song': 'Split into two tracks.' },
    })
    const [credit] = notices.entries
    expect(credit).toMatchObject({
      group: 'songs',
      name: 'An Example Song',
      by: 'An Example Artist',
      url: 'https://example.com/song',
      license: 'CC-BY-4.0',
      // The screen's song line says the license as the manifest does.
      licenseName: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      // What was changed, as CC BY 4.0 section 3(a)(1)(B) asks to be said.
      changes: 'Split into two tracks.',
    })
    expect(notices.texts[credit.texts?.[0] ?? '']).toBe(
      'Attribution 4.0 International\n',
    )
    expect(() =>
      build({
        songs: [
          {
            ...song,
            attribution: { ...song.attribution, license: 'CC BY-NC 4.0' },
          },
        ],
      }),
    ).toThrow(/CC BY-NC 4\.0/)
  })

  it("leaves an empty part of the app's notice out", () => {
    expect(build({ appNotice: {} })).not.toHaveProperty('app')
    expect(
      build({ appNotice: { holder: '', years: '  ' } }),
    ).not.toHaveProperty('app')
    expect(build({ appNotice: { holder: 'Example Holder' } }).app).toEqual({
      holder: 'Example Holder',
    })
  })

  it("stores the app's license with the other texts and names it by its id", () => {
    appFile('LICENSE', 'EXAMPLE PUBLIC LICENSE\r\nVersion 3\r\n\r\n')
    const notices = build({
      appNotice: {
        name: 'Example App',
        holder: 'Example Holder',
        years: '2026',
        license: 'AGPL-3.0-or-later',
        source: 'example.com/example/app',
        text: 'LICENSE',
      },
    })
    expect(notices.app).toMatchObject({
      name: 'Example App',
      source: 'example.com/example/app',
    })
    expect(notices.app?.text).not.toBe('LICENSE')
    expect(notices.texts[notices.app?.text ?? '']).toBe(
      'EXAMPLE PUBLIC LICENSE\nVersion 3\n',
    )
    expect(notices).not.toHaveProperty('credits')
  })
})

describe('thirdPartyNotices', () => {
  it('collects the workers’ modules and writes the list into the bundle', () => {
    const main = pkg('in-main', '1.0.0', { license: 'MIT' }, { LICENSE: MIT })
    const inWorker = pkg(
      'in-worker',
      '1.0.0',
      { license: 'ISC' },
      { LICENSE: 'ISC License\n' },
    )
    const plugin = thirdPartyNotices({
      appDir: app,
      repoDir: root,
      entries: [],
      npmTexts: {},
      nativePackages: [],
      appNotice: {},
    })

    /** @type {{ worker?: { format?: string, plugins?: () => any[] } }} */
    const config = { worker: { format: 'es' } }
    plugin.config(config)
    const workerPlugins = config.worker?.plugins?.() ?? []
    expect(config.worker?.format).toBe('es')
    expect(workerPlugins).toHaveLength(1)
    workerPlugins[0].generateBundle(
      {},
      {
        'assets/worker.js': { type: 'chunk', moduleIds: [inWorker] },
      },
    )

    plugin.configResolved({ root: app, publicDir: join(app, 'public') })
    /** @type {{ fileName: string, source: string }[]} */
    const emitted = []
    plugin.generateBundle.call(
      { emitFile: (/** @type {any} */ file) => emitted.push(file) },
      {},
      { 'assets/index.js': { type: 'chunk', moduleIds: [main] } },
    )
    expect(emitted.map((file) => file.fileName)).toEqual([NOTICES_FILE])
    const notices = JSON.parse(emitted[0].source)
    expect(
      notices.entries.map((/** @type {{ id: string }} */ e) => e.id),
    ).toEqual(['npm:in-main@1.0.0', 'npm:in-worker@1.0.0'])
  })
})
