// The languages plugin and the catalog chunks, unit by unit and through a
// real Vite build of a tiny app.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { build } from 'vite'
import { CATALOG_LANGUAGES, catalogLanguage, definedLocales, EMPTY_CATALOG, i18nChunk, i18nLanguages, offersLanguageChoice, PSEUDO_TAG, withoutLimits, withoutLoaders, } from './vite-i18n-languages.mjs'

test('reads the language of a catalog from its module id', () => {
  assert.deepEqual(
    [
      '/repo/src/league.messages.es.ts',
      '/repo/src/cloud-offer.cloud.messages.fr.ts',
      '/repo/src/league.messages.hr.ts?import',
      'C:\\repo\\src\\league.messages.de.ts',
    ].map(catalogLanguage),
    ['es', 'fr', 'hr', 'de'],
  )
})

test('reads no language from any other module', () => {
  assert.deepEqual(
    [
      '/repo/src/league.messages.ts',
      '/repo/src/cloud-offer.cloud.messages.ts',
      '/repo/src/league.messages.test.ts',
      '/repo/src/league.messages.pt.ts',
      '/repo/src/messages.es.json',
    ].map(catalogLanguage),
    [undefined, undefined, undefined, undefined, undefined],
  )
})

test('files every catalog of a language in that language’s chunk', () => {
  assert.deepEqual(
    [
      '/repo/src/league.messages.es.ts',
      '/repo/apps/mercurypitch/src/shell/rail.messages.es.ts',
      '/repo/src/league.messages.it.ts',
      '/repo/src/league.messages.ts',
    ].map(i18nChunk),
    ['i18n-es', 'i18n-es', 'i18n-it', undefined],
  )
})

test('knows every planned language but English', () => {
  assert.deepEqual(CATALOG_LANGUAGES, ['es', 'de', 'fr', 'it', 'hr'])
})

test('offers a choice of language only with more than one besides the pseudo-language', () => {
  assert.equal(PSEUDO_TAG, 'en-XA')
  assert.deepEqual(
    [['en'], ['en', 'en-XA'], ['en', 'es'], ['en', 'es', 'en-XA']].map(
      offersLanguageChoice,
    ),
    [false, false, true, true],
  )
})

test('reads the languages a build defines, and refuses a build that defines none', () => {
  assert.deepEqual(
    definedLocales({ __SHIPPED_LOCALES__: '["en","es","en-XA"]' }),
    ['en', 'es', 'en-XA'],
  )
  assert.throws(() => definedLocales({}), /defines no __SHIPPED_LOCALES__/u)
  assert.throws(
    () => definedLocales({ __SHIPPED_LOCALES__: '"en"' }),
    /defines no __SHIPPED_LOCALES__/u,
  )
})

test('empties a catalog the build does not ship, and leaves the rest alone', () => {
  const plugin = i18nLanguages()
  plugin.configResolved({ define: { __SHIPPED_LOCALES__: '["en","es"]' } })

  assert.deepEqual(
    [
      '/repo/src/league.messages.es.ts',
      '/repo/src/league.messages.de.ts',
      '/repo/src/league.messages.ts',
    ].map((id) => plugin.load(id)),
    [null, EMPTY_CATALOG, null],
  )
})

/** A tiny app on disk: a surface with a Spanish and a German catalog. */
function appWith(t) {
  const dir = mkdtempSync(join(tmpdir(), 'i18n-languages-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(
    join(dir, 'main.js'),
    [
      "const loaders = { es: () => import('./league.messages.es.ts'), de: () => import('./league.messages.de.ts') }",
      "export const SURFACE = new Map([['i18n:league', loaders]])",
    ].join('\n'),
  )
  for (const [language, text] of [
    ['es', 'Mantienes tu peldaño'],
    ['de', 'Du hältst deine Stufe'],
  ]) {
    writeFileSync(
      join(dir, `league.messages.${language}.ts`),
      `const catalogs = new Map<string, unknown>()\nexport const MESSAGES = { holding: '${text}' }\ncatalogs.set('i18n:league.${language}', MESSAGES)\nexport { catalogs }\n`,
    )
  }
  return dir
}

test('builds the languages a build ships in a chunk each, and no word of the rest', async (t) => {
  const dir = appWith(t)

  const output = await build({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [i18nLanguages()],
    define: { __SHIPPED_LOCALES__: JSON.stringify(['en', 'es']) },
    build: {
      write: false,
      minify: false,
      lib: { entry: join(dir, 'main.js'), formats: ['es'], fileName: 'main' },
      rollupOptions: { output: { manualChunks: i18nChunk } },
    },
  })
  const chunks = (Array.isArray(output) ? output[0] : output).output.filter(
    (file) => file.type === 'chunk',
  )
  const carrying = (text) =>
    chunks.filter((chunk) => chunk.code.includes(text)).map(({ name }) => name)

  assert.deepEqual(
    {
      spanish: carrying('Mantienes tu peldaño'),
      spanishMarker: carrying('i18n:league.es'),
      german: carrying('Du hältst deine Stufe'),
      germanMarker: carrying('i18n:league.de'),
    },
    {
      spanish: ['i18n-es'],
      spanishMarker: ['i18n-es'],
      german: [],
      germanMarker: [],
    },
  )
})

test('keeps what a catalog imports out of its language chunk, which the entry reaches only on demand', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'i18n-languages-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  // The layer: what every catalog imports, and the entry too.
  writeFileSync(
    join(dir, 'layer.js'),
    "export const registry = new Map()\nexport function registerCatalog(key, messages) {\n  registry.set(key, messages)\n  return messages\n}\nexport const LAYER = 'the language layer'\n",
  )
  writeFileSync(
    join(dir, 'main.js'),
    "import { LAYER, registry } from './layer.js'\nexport const SURFACE = { layer: LAYER, registry, es: () => import('./league.messages.es.ts') }\n",
  )
  writeFileSync(
    join(dir, 'league.messages.es.ts'),
    "import { registerCatalog } from './layer.js'\nexport const MESSAGES = registerCatalog('i18n:league.es', { holding: 'Mantienes tu peldaño' })\n",
  )

  const output = await build({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [i18nLanguages()],
    define: { __SHIPPED_LOCALES__: JSON.stringify(['en', 'es']) },
    build: {
      write: false,
      minify: false,
      lib: { entry: join(dir, 'main.js'), formats: ['es'], fileName: 'main' },
      // As apps/mercurypitch/vite.config.ts has it.
      rollupOptions: {
        output: { manualChunks: i18nChunk, onlyExplicitManualChunks: true },
      },
    },
  })
  const chunks = (Array.isArray(output) ? output[0] : output).output.filter(
    (file) => file.type === 'chunk',
  )
  // The chunk with the entry's code: Rollup fronts it with a file that
  // only re-exports, as the catalog's chunk imports from it.
  const main = chunks.find((chunk) =>
    Object.keys(chunk.modules).some((id) => id.endsWith('/main.js')),
  )
  const spanish = chunks.find((chunk) => chunk.name === 'i18n-es')

  assert.deepEqual(
    {
      layerIn: chunks
        .filter((chunk) => chunk.code.includes('the language layer'))
        .map(({ name }) => name),
      spanishModules: Object.keys(spanish.modules).map((id) =>
        id.slice(dir.length + 1),
      ),
      mainImports: main.imports.includes(spanish.fileName),
      mainLoads: main.dynamicImports.includes(spanish.fileName),
    },
    {
      layerIn: ['main'],
      spanishModules: ['league.messages.es.ts'],
      mainImports: false,
      mainLoads: true,
    },
  )
})

/** A surface's module, with its options and its loaders for `defineCopy` as given. */
const surface = (options, loaders = '{}') =>
  [
    "import { defineCopy } from './copy'",
    '/** The budgets were measured at 390 by 844. */',
    'const BUDGETS = { holding: 4321 } as const',
    "const EN = { holding: 'Holding your rung' } as const",
    `export const LEAGUE = /* @__PURE__ */ defineCopy('i18n:league', EN, ${loaders}, ${options})`,
    "export const AFTER = 'after'",
  ].join('\n')

test('takes a surface’s length limits out, and moves nothing after them', () => {
  for (const options of [
    '{ budgets: BUDGETS }',
    '{ budgets: { holding: 4321 } }',
    '{\n  budgets: BUDGETS,\n}',
  ]) {
    const written = surface(options)
    const without = withoutLimits(written)

    assert.match(
      without,
      /defineCopy\('i18n:league', EN, \{\}, \{\s*\}\)/u,
      options,
    )
    assert.equal(without.length, written.length, options)
    assert.equal(
      without.split('\n').indexOf("export const AFTER = 'after'"),
      written.split('\n').indexOf("export const AFTER = 'after'"),
      options,
    )
  }
})

test('leaves a surface without limits as it is', () => {
  const written = surface('{}')

  assert.equal(withoutLimits(written), written)
})

test('knows when limits would stay in the build unseen', () => {
  assert.deepEqual(
    ['{ budgets }', '{ budgets: limitsOf(EN) }', '{ budgets: TABLE }'].map(
      (options) => withoutLimits(surface(options)),
    ),
    [undefined, undefined, undefined],
  )
})

test('keeps the limits for the dev server and the tests', () => {
  const plugin = i18nLanguages()
  const transformed = (command) => {
    plugin.configResolved({
      command,
      define: { __SHIPPED_LOCALES__: '["en"]' },
    })
    return plugin.transform(
      surface('{ budgets: BUDGETS }'),
      '/repo/src/league.messages.ts',
    )
  }

  assert.equal(transformed('serve'), null)
  assert.match(transformed('build').code, /EN, \{\}, \{\s+\}\)/u)
})

/** The two languages' loaders, as prettier writes them on one line and on several. */
const ON_ONE_LINE =
  "{ es: () => import('./league.messages.es'), de: () => import('./league.messages.de') }"
const ON_SEVERAL =
  "{\n  es: () => import('./league.messages.es'),\n  de: () => import(\n    './league.messages.de',\n  ),\n}"

test('takes out the loaders of the languages a build does not offer, and moves nothing after them', () => {
  const left = (loaders, shipped) => {
    const written = surface('{}', loaders)
    const without = withoutLoaders(written, shipped)
    assert.equal(without.length, written.length, loaders)
    assert.equal(
      without.split('\n').indexOf("export const AFTER = 'after'"),
      written.split('\n').indexOf("export const AFTER = 'after'"),
      loaders,
    )
    return without
      .slice(without.indexOf('EN, {') + 4, without.lastIndexOf(', {}'))
      .replace(/\s+/gu, ' ')
  }

  for (const loaders of [ON_ONE_LINE, ON_SEVERAL]) {
    assert.equal(left(loaders, ['en']), '{ }')
    assert.equal(
      left(loaders, ['en', 'es']),
      "{ es: () => import('./league.messages.es'), }",
    )
  }
  // Both offered: as it was written.
  assert.equal(
    withoutLoaders(surface('{}', ON_ONE_LINE), ['en', 'es', 'de']),
    surface('{}', ON_ONE_LINE),
  )
})

test('knows when a loader would stay in the build unseen', () => {
  assert.deepEqual(
    [
      "{ es: loadIt('./league.messages.es') }",
      "{ es: () => import('./league.messages.es').then((m) => m) }",
      "{ es: async () => import('./league.messages.es') }",
      "{ es: loadIt('./league.messages.es'), de: () => import('./league.messages.de') }",
    ].map((loaders) => withoutLoaders(surface('{}', loaders), ['en', 'de'])),
    [undefined, undefined, undefined, undefined],
  )
  // A comment that names a catalog is no loader.
  assert.notEqual(
    withoutLoaders(`// ./league.messages.es.ts\n${surface('{}')}`, ['en']),
    undefined,
  )
})

test('keeps every loader for the dev server and the tests', () => {
  const plugin = i18nLanguages()
  plugin.configResolved({
    command: 'serve',
    define: { __SHIPPED_LOCALES__: '["en"]' },
  })

  assert.equal(
    plugin.transform(
      surface('{}', ON_ONE_LINE),
      '/repo/src/league.messages.ts',
    ),
    null,
  )
})

test('takes every loader out of a build that loads its catalogs by page', () => {
  const plugin = i18nLanguages({ ownLoaders: false })
  plugin.configResolved({
    command: 'build',
    define: { __SHIPPED_LOCALES__: '["en","es","de"]' },
  })

  const { code } = plugin.transform(
    surface('{}', ON_ONE_LINE),
    '/repo/src/league.messages.ts',
  )

  assert.match(code, /EN, \{\s+\}, \{\}\)/u)
  // The catalogs themselves are the build's: the page loads them.
  assert.equal(plugin.load('/repo/src/league.messages.es.ts'), null)
  assert.equal(plugin.load('/repo/src/league.messages.it.ts'), EMPTY_CATALOG)
})

/** The files a real build makes of one surface with `options`, its catalogs beside it. */
async function filesOf(t, options, loaders = '{}', shipped = ['en']) {
  const dir = mkdtempSync(join(tmpdir(), 'i18n-languages-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(
    join(dir, 'copy.ts'),
    'export const defineCopy = (id: string, english: object, loaders: object, options: object) => ({ id, english, loaders, options })\n',
  )
  writeFileSync(join(dir, 'league.messages.ts'), surface(options, loaders))
  for (const language of ['es', 'de']) {
    writeFileSync(
      join(dir, `league.messages.${language}.ts`),
      `export const MESSAGES = { holding: 'said in ${language}' }\n`,
    )
  }
  const output = await build({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [i18nLanguages()],
    define: { __SHIPPED_LOCALES__: JSON.stringify(shipped) },
    build: {
      write: false,
      minify: false,
      lib: {
        entry: join(dir, 'league.messages.ts'),
        formats: ['es'],
        fileName: 'main',
      },
      rollupOptions: { output: { manualChunks: i18nChunk } },
    },
  })
  return (Array.isArray(output) ? output[0] : output).output.filter(
    (file) => file.type === 'chunk',
  )
}

/** What a real build makes of one surface with `options`. */
const builtSurface = async (t, options) =>
  (await filesOf(t, options)).map((file) => file.code).join('\n')

test('builds a surface with its words and without its limits', async (t) => {
  const code = await builtSurface(t, '{ budgets: BUDGETS }')

  assert.match(code, /Holding your rung/u)
  assert.doesNotMatch(code, /4321/u)
})

test('fails a build that would carry limits', async (t) => {
  await assert.rejects(
    builtSurface(t, '{ budgets: TABLE }'),
    /league\.messages\.ts hands defineCopy its budgets in a way the build cannot leave out/u,
  )
})

test('builds English alone in one file, with no way to a catalog', async (t) => {
  const files = await filesOf(t, '{ budgets: BUDGETS }', ON_SEVERAL)

  assert.deepEqual(
    files.map(({ name }) => name),
    ['league.messages'],
  )
  assert.doesNotMatch(files[0].code, /import\(|\bes\b|\bde\b/u)
})

test('builds the way to a language the build offers, and to no other', async (t) => {
  const files = await filesOf(t, '{}', ON_SEVERAL, ['en', 'es'])

  assert.deepEqual(files.map(({ name }) => name).sort(), [
    'i18n-es',
    'league.messages',
  ])
  const code = files.map((file) => file.code).join('\n')
  assert.match(code, /said in es/u)
  assert.doesNotMatch(code, /messages\.de|said in de|\bde:/u)
})

test('fails a build that would carry the way to a language it does not offer', async (t) => {
  await assert.rejects(
    filesOf(t, '{}', "{ es: loadIt('./league.messages.es') }"),
    /league\.messages\.ts loads a catalog in a way the build cannot leave out/u,
  )
})
