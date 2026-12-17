// The languages plugin and the catalog chunks, unit by unit and through a
// real Vite build of a tiny app.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { build } from 'vite'
import { CATALOG_LANGUAGES, catalogLanguage, definedLocales, EMPTY_CATALOG, i18nChunk, i18nLanguages, WEB_LOCALES, } from './vite-i18n-languages.mjs'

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

test('knows every planned language but English, and the web ships English alone', () => {
  assert.deepEqual(CATALOG_LANGUAGES, ['es', 'de', 'fr', 'it', 'hr'])
  assert.deepEqual(WEB_LOCALES, ['en'])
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
