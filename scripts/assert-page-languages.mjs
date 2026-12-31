// ============================================================
// assert-page-languages: prove a build offers the languages its table names, page by page
// ============================================================
//
// A page of the website offers a language once it is whole in it, and
// src/lib/i18n/page-languages.ts is where that is said. A test build's switch
// (`VITE_PAGE_LANGUAGES`, tools/page-words.ts) offers more, for the pages it
// names, whole or not. No build the site deploys may carry it, from the shell
// it is built in or an env file. This reads a finished dist and holds four
// things to the table, independently of the plugin that cut the words:
//
// - which page loads which language: a bundle says `page:<page>.<lang>`
//   where a page's words are loaded;
// - the files of words, `i18n-<lang>-<page>`: each belongs to a language and
//   a page that is offered, or to what such pages share;
// - the words themselves: no catalog, `i18n:<surface>.<lang>`, in a language
//   that no page offers;
// - what comes with a language beside its words, the row "Language" first: a
//   website in English alone has none of it.
//
// Usage: node scripts/assert-page-languages.mjs <dist-dir> [--switch <pages>]
// (--switch: the build's VITE_PAGE_LANGUAGES, on a test build alone)

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { offersInForce } from '../tools/page-words.ts'

const [root = 'dist', flag, pages] = process.argv.slice(2)
if (flag !== undefined && (flag !== '--switch' || pages === undefined)) {
  console.error(
    'Usage: node scripts/assert-page-languages.mjs <dist-dir> [--switch <pages>]',
  )
  process.exit(2)
}

const offers = Object.entries(offersInForce(pages) ?? {})
const wanted = offers.flatMap(([page, languages]) =>
  languages.map((language) => `${page}.${language}`),
)
const languages = new Set(offers.flatMap(([, offered]) => offered))

const assets = join(root, 'assets')
const scripts = readdirSync(assets).filter((file) => file.endsWith('.js'))

/** Every match of a marker in the build's scripts, once. */
const marked = new Set()
const catalogs = new Set()
for (const file of scripts) {
  const code = readFileSync(join(assets, file), 'utf8')
  for (const [, of] of code.matchAll(/["'`]page:([a-z-]+\.[a-z]{2})["'`]/g))
    marked.add(of)
  for (const [, language] of code.matchAll(
    /["'`]i18n:[a-z0-9-]+\.([a-z]{2})["'`]/g,
  ))
    catalogs.add(language)
}
const files = scripts.filter((file) =>
  /^i18n-[a-z]{2}-[a-z-]+-[\w-]{8}\.js$/.test(file),
)
const beside = scripts.filter((file) =>
  /^(?:LanguageRow|page-words|service-words|mark-table)-[\w-]{8}\.js$/.test(
    file,
  ),
)

const failures = []
for (const of of wanted)
  if (!marked.has(of)) failures.push(`no page loads its words for ${of}`)
for (const of of marked)
  if (!wanted.includes(of)) failures.push(`${of} is offered`)
for (const language of catalogs)
  if (!languages.has(language))
    failures.push(`the bundle has words in "${language}", which no page offers`)
for (const file of files) {
  const [, language, page] = /^i18n-([a-z]{2})-([a-z-]+)-.{8}\.js$/.exec(file)
  const offered =
    page === 'base'
      ? languages.has(language)
      : wanted.includes(`${page}.${language}`)
  if (!offered) failures.push(`${file} is no file of a page that offers it`)
}
if (offers.length === 0)
  for (const file of beside)
    failures.push(`${file} comes with a language, and no page offers one`)

if (failures.length > 0) {
  console.error(
    `The pages in ${root} do not offer what ${flag === undefined ? 'src/lib/i18n/page-languages.ts names' : `the switch adds to src/lib/i18n/page-languages.ts (${pages})`}:\n\n` +
      failures.map((line) => `  ${line}`).join('\n') +
      '\n\nThe switch is VITE_PAGE_LANGUAGES. It is a test build\u2019s (build:e2e) and\n' +
      'is set in no env file: tools/page-words.ts applies it.',
  )
  process.exit(1)
}

const said =
  offers.length === 0
    ? 'every page is English alone'
    : offers
        .map(([page, offered]) => `${page} in ${offered.join(', ')}`)
        .join('; ')
console.log(
  `assert-page-languages: ${said}; ${files.length} files of words (${root})`,
)
