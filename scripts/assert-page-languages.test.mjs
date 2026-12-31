// The page-languages assert reads a finished dist. Each case below hands it
// one with the files and markers a real build leaves, from the repository's
// own table of the pages, with one thing wrong, and checks the assert names
// it; the dist with nothing wrong passes.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { WEB_PAGES } from '../src/lib/i18n/page-languages.ts'
import { offersInForce } from '../tools/page-words.ts'

const SCRIPT = fileURLToPath(
  new URL('./assert-page-languages.mjs', import.meta.url),
)
/** A page the table has in English alone: what the switch would add. */
const [ENGLISH] = Object.keys(WEB_PAGES).filter(
  (page) => WEB_PAGES[page].languages.length === 0,
)
const NONE = {
  skip: ENGLISH === undefined && 'no page is in English alone any more',
}

const ALL_ENGLISH = {
  skip: offersInForce() !== null && 'the table offers a language',
}

/** The scripts of a build whose switch names `pages`, as the build cuts them. */
function scripts(pages) {
  const offers = Object.entries(offersInForce(pages) ?? {})
  const files = {
    'index-Ab12Cd34.js': 'defineCopy("i18n:legal-links",{privacy:"Privacy"})',
    'i18n-Ef56Gh78.js': 'const l=e=>e;',
  }
  const loads = []
  for (const [page, languages] of offers) {
    for (const language of languages) {
      const [own, base] = [page, 'base'].map(
        (part) => `i18n-${language}-${part}-Jk90Lm12.js`,
      )
      files[own] = `r("i18n:${page}.${language}",{start:"..."})`
      files[base] = `r("i18n:legal-links.${language}",{privacy:"..."})`
      loads.push(
        `"page:${page}.${language}":()=>Promise.all([import("./${base}"),import("./${own}")])`,
      )
    }
  }
  if (loads.length > 0)
    files['page-words-Nn34Pp56.js'] = `const F={${loads.join(',')}};`
  return files
}

/** Runs the assert over a dist with these scripts. */
function assertOver(files, flags = []) {
  const dist = mkdtempSync(join(tmpdir(), 'page-languages-'))
  try {
    mkdirSync(join(dist, 'assets'))
    for (const [name, code] of Object.entries(files))
      writeFileSync(join(dist, 'assets', name), code)
    return spawnSync(process.execPath, [SCRIPT, dist, ...flags], {
      encoding: 'utf8',
    })
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
}

/** Asserts a dist fails, naming `reason`. */
function fails(files, flags, reason) {
  const result = assertOver(files, flags)
  assert.equal(result.status, 1, result.stdout)
  assert.match(result.stderr, reason)
}

test('passes a build that offers what the table names', () => {
  const result = assertOver(scripts())
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /every page is English alone| in es/)
})

test('passes a test build with pages on its switch, and says what they offer', () => {
  const result = assertOver(scripts('ear-quiz'), ['--switch', 'ear-quiz'])
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /ear-quiz in es, de, fr, it, hr/)
})

test('fails a deployed build that carries the switch', NONE, () => {
  const files = scripts(ENGLISH)
  fails(files, [], new RegExp(`${ENGLISH}\\.es is offered`))
  fails(files, [], new RegExp(`i18n-es-${ENGLISH}-\\S+ is no file of a page`))
})

test('fails a test build whose switch is not in force', NONE, () => {
  fails(
    scripts(),
    ['--switch', ENGLISH],
    new RegExp(`no page loads its words for ${ENGLISH}\\.es`),
  )
})

test('fails a build with words nobody can read, whatever file they are in', () => {
  // A catalog that some module imports by itself ends in that module's file.
  fails(
    { ...scripts(), 'League-Qq78Rr90.js': "r('i18n:league.xx',{})" },
    [],
    /words in "xx", which no page offers/,
  )
})

test(
  'fails a build in English alone that carries the row of languages',
  ALL_ENGLISH,
  () => {
    fails(
      { ...scripts(), 'LanguageRow-Rr12Ss34.js': 'const l=e=>e;' },
      [],
      /LanguageRow-Rr12Ss34\.js comes with a language, and no page offers one/,
    )
  },
)

test('refuses a flag it does not know, and a name that is no page', () => {
  assert.equal(assertOver(scripts(), ['--on']).status, 2)
  const unknown = assertOver(scripts(), ['--switch', 'quiz'])
  assert.notEqual(unknown.status, 0)
  assert.match(unknown.stderr, /names "quiz", which is no page/)
})
