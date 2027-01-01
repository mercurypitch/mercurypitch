// ============================================================
// What a native build carries -- decided in one table
// ============================================================
//
// Every switch below used to ride KARAOKE_IMPORT, and api-base.mjs set that
// from the worker: the production worker meant a store build without the
// rooms, the onboarding, Merc's Ear Lab or the native Progress page, and the
// dev worker meant all of them and Community too. The owner's 1.0 (10 and
// 11 Dec 2026) ships what the test build carried, Community excepted, so each
// switch is now a row of its own here, compiled in as a define of its own
// (`__NAME__`, read in src/lib/native-build.ts). The worker decides only the
// worker, the separation host, and the Developer screen with the portable
// console (api-base.mjs).
//
// THE DEFAULT IS WHAT SHIPS. A build nobody asks anything of carries the
// store column, on any worker: a laptop build, a pull request, a push to
// main. `MERCURYPITCH_CONTENTS=all` asks for the other column: the store's
// contents and what is lined up behind them but not shipping.
//
// A TAG'S TESTFLIGHT BUILD ASKS FOR ALL, LESS COMMUNITY
// (.github/workflows/mercurypitch-mobile.yml): one build of a version, with
// every room a tester is to try. The day Community's row turns on in the
// store column, that workflow has to stop turning it off, which
// src/api-target-workflow.test.ts holds it to. A test build of the store
// column says "store version" beside its version number
// (`__STORE_TEST_BUILD__`, vite.config.ts).
//
// A STORE BINARY IS THE TABLE AND NOTHING ELSE. On the production worker the
// variable is refused whatever it says, so one tag makes one set of contents,
// and what reaches a store changes only through a commit to this file. Read
// from the PROCESS only, as the worker switch is: no env file can name it.
//
// ONE BUILD WITH A ROW OFF. `MERCURYPITCH_OFF=KARAOKE_IMPORT` (rows, comma
// separated) turns rows off on top of either column for one build: the
// build a release would make with that row off, built and checked before
// anyone has to change this table. PR Gate builds the store contents less
// KARAOKE_IMPORT, Cloud's fallback, LEGEND_PORTRAITS, the portraits', and
// PIANO_GUITAR, the two rooms', with PARTY_HOST, the party's, in one build on
// every pull request. It is
// refused where the column is (the production worker), and for a row this
// table does not have, an empty item, a row named twice, or a row the column
// already has off: a build's name never claims a change it did not make, and
// the pull request that turns a row off here has to take out the build that
// turned it off by hand.
//
// Shared by vite.config.ts, which compiles each row in and prints the line
// below, by scripts/assert-bundle.mjs, which holds the built bundle to the
// same rows and prints the same line, and by shots/vite.config.ts.
//
// The languages a build offers are a row of their own, LOCALES: a list per
// column rather than a switch.

/** The switch. Read from the process environment only. */
export const CONTENTS_ENV = 'MERCURYPITCH_CONTENTS'

/** Rows turned off for one build. Read from the process environment only. */
export const OFF_ENV = 'MERCURYPITCH_OFF'

/**
 * One row per switch: the constant src/lib/native-build.ts exports for it
 * (compiled in as `__${name}__`), what it carries in words a check can say
 * ("the store build carries Community"), and its value in each column.
 *
 * Cloud (KARAOKE_IMPORT) is one switch on purpose: its fallback, the build
 * without Cloud, is this row turned off through a pull request,
 * which opens the rooms to everyone and takes the offer, the price and the
 * import out (PREMIUM_GATE in native-build.ts follows it).
 */
export const SWITCHES = Object.freeze([
  Object.freeze({
    name: 'KARAOKE_IMPORT',
    what: 'the Karaoke import and Mercury Pitch Cloud',
    store: true,
    all: true,
  }),
  Object.freeze({
    name: 'PREMIUM_EXERCISES',
    what: 'the Sing exercises and the Warm-up',
    store: true,
    all: true,
  }),
  Object.freeze({
    name: 'NATIVE_ONBOARDING',
    what: 'the native onboarding',
    store: true,
    all: true,
  }),
  Object.freeze({
    name: 'EAR_LAB_WITH_MERC',
    what: "Merc's Ear Lab",
    store: true,
    all: true,
  }),
  Object.freeze({
    name: 'NATIVE_PROGRESS',
    what: 'the native Progress page',
    store: true,
    all: true,
  }),
  // Off, the phone has neither room: their doors are scenery, More has no row
  // for them, and their pages are not in the app
  // (docs/plans/mobile-native/rooms-off-fallback.md). It was off in the store
  // column from 24 Dec 2026 to 1 Jan 2027, until both had a design of their
  // own on the phone.
  Object.freeze({
    name: 'PIANO_GUITAR',
    what: 'the Piano and Guitar rooms',
    store: true,
    all: true,
  }),
  Object.freeze({
    name: 'NATIVE_LEAGUES',
    what: 'Leagues and the Legend room',
    store: true,
    all: true,
  }),
  // Off, each singer is drawn as a constellation and the picture files stay
  // out of the build (native-assets.mjs, `row`).
  Object.freeze({
    name: 'LEGEND_PORTRAITS',
    what: "the singers' portraits",
    store: true,
    all: true,
  }),
  // Its store gate is the moderation work, not a product call: off in the
  // store build until report, block, the name filter and the contact line
  // are live (App Store guideline 1.2).
  Object.freeze({
    name: 'NATIVE_COMMUNITY',
    what: 'Community',
    store: false,
    all: true,
  }),
  // A karaoke party on a TV, opened from Rooms or the Karaoke room. Two
  // things come before a binary with it goes to a store: the live site lets
  // the app into its parties (APP_ORIGINS in
  // workers/party-worker/wrangler.jsonc), and somebody has tried one on a
  // real iPhone and a real Android phone with a real TV.
  Object.freeze({
    name: 'PARTY_HOST',
    what: 'the party on a TV',
    store: true,
    all: true,
  }),
])

/**
 * The languages a build offers, by column: in the store column English and
 * each language whose translation is complete and reviewed, in `all` the
 * languages being translated besides. Compiled in as `__SHIPPED_LOCALES__`
 * (src/lib/i18n/locale.ts): a device set to a language its build does not
 * offer gets English, and scripts/vite-i18n-languages.mjs leaves every
 * other language's catalogs out of the build. assert-bundle.mjs LANGUAGES
 * holds the bundle to it: every surface it carries has a catalog in each
 * language of the store column, and none in a language the build does not
 * offer. A language joins the store column in the pull request that
 * releases it, and with it the lists the phones themselves read
 * (src/store-languages.test.ts).
 */
export const LOCALES = Object.freeze({
  store: Object.freeze(['en', 'es', 'fr', 'it']),
  all: Object.freeze(['en', 'es', 'de', 'fr', 'it']),
})

/**
 * The pseudo-language (src/lib/i18n/pseudo.ts): English accented and made
 * longer, to find copy that was never moved and layouts a longer language
 * breaks. Never a language a device resolves to.
 */
export const PSEUDO_LOCALE = 'en-XA'

/**
 * The languages a build lets a device follow it into: the store column's, in
 * every build. A language in a test build's column and not the store's is
 * still being translated, so a tester whose phone is set to it gets English
 * and reaches it only by choosing it. Compiled in as `__COMPLETE_LOCALES__`
 * (src/lib/i18n/locale.ts `COMPLETE_LOCALES`).
 *
 * @returns {string[]}
 */
export function completeLocales() {
  return [...LOCALES.store]
}

/**
 * The languages a build offers: its column's, and the pseudo-language where
 * it has the Developer screen (the portable console of a test build,
 * api-base.mjs `portableConsoleFor`), which is where a tester previews it.
 *
 * @param {'store' | 'all'} contents the column the build carries
 * @param {boolean} developer whether the build has the Developer screen
 * @returns {string[]}
 */
export function shippedLocales(contents, developer) {
  const languages = [...LOCALES[contents]]
  return developer ? [...languages, PSEUDO_LOCALE] : languages
}

/**
 * The line that names the languages a build offers. vite.config.ts prints
 * it after the shape line, and assert-bundle prints it as it checks.
 *
 * @param {readonly string[]} locales what `shippedLocales` answered
 * @returns {string}
 */
export function languagesLine(locales) {
  return `[mercurypitch] Languages: ${locales.join(', ')}`
}

/**
 * Which column a build carries, the rows it turns off, and each switch's
 * value then.
 *
 * @param {{ target: string }} api what api-base.mjs `resolveApiBase` answered
 * @param {Record<string, string | undefined>} processEnv the process environment
 * @returns {{ contents: 'store' | 'all', switches: Record<string, boolean>, off: string[] }}
 */
export function resolveContents(api, processEnv) {
  const asked = (processEnv[CONTENTS_ENV] ?? '').trim()
  const askedOff = (processEnv[OFF_ENV] ?? '').trim()

  for (const [name, value] of [
    [CONTENTS_ENV, asked],
    [OFF_ENV, askedOff],
  ]) {
    if (api.target === 'production' && value !== '') {
      throw new Error(
        `${name} is "${value}" on the production worker. A store binary carries the store column of apps/mercurypitch/store-contents.mjs and nothing else: unset it, and change that table through a pull request to change what ships.`,
      )
    }
  }
  if (asked !== '' && asked !== 'store' && asked !== 'all') {
    throw new Error(
      `${CONTENTS_ENV} is "${asked}"; it takes "all" (the store's contents and what is lined up behind them), "store", or nothing at all (the store's contents).`,
    )
  }

  const contents = asked === 'all' ? 'all' : 'store'
  const off = offRows(askedOff, contents)
  return {
    contents,
    switches: Object.fromEntries(
      SWITCHES.map((row) => [
        row.name,
        row[contents] && !off.includes(row.name),
      ]),
    ),
    off,
  }
}

/**
 * The rows `MERCURYPITCH_OFF` names, each one a row of the table that the
 * column has on, in the order given.
 *
 * @param {string} asked the variable, trimmed
 * @param {'store' | 'all'} contents the column the build carries
 * @returns {string[]}
 */
function offRows(asked, contents) {
  if (asked === '') return []
  const rows = SWITCHES.map((row) => row.name).join(', ')
  const off = []
  for (const name of asked.split(',').map((item) => item.trim())) {
    if (name === '') {
      throw new Error(
        `${OFF_ENV} is "${asked}", which has an empty item. It takes rows of apps/mercurypitch/store-contents.mjs, comma separated: ${rows}.`,
      )
    }
    const row = SWITCHES.find((one) => one.name === name)
    if (row === undefined) {
      throw new Error(
        `${OFF_ENV} names ${name}, and apps/mercurypitch/store-contents.mjs has no such row. Its rows: ${rows}.`,
      )
    }
    if (off.includes(name)) {
      throw new Error(`${OFF_ENV} names ${name} twice.`)
    }
    if (!row[contents]) {
      throw new Error(
        `${OFF_ENV} names ${name}, which the ${contents} contents already have off. Name only rows the column has on, so the build's name says what it changed.`,
      )
    }
    off.push(name)
  }
  return off
}

/**
 * The one line that names what a build is: its contents, its worker and
 * every switch's value. vite.config.ts prints it as it builds, assert-bundle
 * prints it as it checks, and the mobile workflow writes it to each job's
 * summary, which is how a run says what it built.
 *
 * @param {{ base: string, target: string }} api
 * @param {{ contents: string, switches: Record<string, boolean>, off?: string[] }} resolved
 * @returns {string}
 */
export function shapeLine(api, resolved) {
  const rows = SWITCHES.map(
    ({ name }) => `${name}=${resolved.switches[name] ? 'on' : 'off'}`,
  ).join(' ')
  const worker = api.base === '' ? '(none)' : api.base
  const off = resolved.off ?? []
  const less = off.length === 0 ? '' : ` less ${off.join(', ')}`
  return `[mercurypitch] shape: ${resolved.contents} contents${less}, worker ${worker} [${api.target}]: ${rows}`
}
