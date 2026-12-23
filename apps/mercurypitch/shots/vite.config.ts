// Store-shot bundle — the app's own build, presented the way the store build is.
//
// Four things, each at the store build's value rather than a dev build's,
// forced here whatever the process asks of the app's config:
//
//   - the release channel, which comes with the production worker alone,
//     and this bundle never names it;
//   - every switch at its value in the store column of store-contents.mjs,
//     the table a store binary is built from and nothing else, and the
//     languages of that column;
//   - a store key, which is no key: with it the app looks for a store, and
//     the one shot that needs a price answers for it (stand-in-store.ts).
//     Everywhere else a browser is not a phone, so nothing is for sale;
//
//   - no portable console, so no Developer tile in the More sheet and no
//     console panel over the rail (api-base.mjs `portableConsoleFor`; the
//     tracked `.env` turns it on for every build but the store binary).
//
// The worker the bundle names stays the dev one (apps/mercurypitch/.env):
// nothing here is ever pointed at production. The harness answers that host
// itself from fictional fixtures (shots/stand-in-api.ts), so no request
// leaves the machine.
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ConfigEnv, UserConfig } from 'vite'
import { defineConfig, mergeConfig } from 'vite'
import { offersLanguageChoice } from '../../../scripts/vite-i18n-languages.mjs'
// @ts-expect-error -- a plain .mjs helper with no types, shared with the
// app's config and with scripts/assert-bundle.mjs.
import { shippedLocales, SWITCHES } from '../store-contents.mjs'
import appConfig from '../vite.config'
import { STAND_IN_STORE_KEY } from './stand-in-store'

const outDir =
  process.env.MERCURYPITCH_SHOTS_BUILD_DIR ??
  join(tmpdir(), 'mercurypitch-shots-build')

export default defineConfig(async (environment: ConfigEnv) => {
  const base = (await appConfig(environment)) as UserConfig
  return mergeConfig(base, {
    define: {
      __APP_CHANNEL__: JSON.stringify('release'),
      ...Object.fromEntries(
        (SWITCHES as readonly { name: string; store: boolean }[]).map(
          ({ name, store }) => [`__${name}__`, JSON.stringify(store)],
        ),
      ),
      'import.meta.env.VITE_PORTABLE_CONSOLE': JSON.stringify('false'),
      'import.meta.env.VITE_REVENUECAT_IOS_KEY':
        JSON.stringify(STAND_IN_STORE_KEY),
      __SHIPPED_LOCALES__: JSON.stringify(shippedLocales('store', false)),
      __LANGUAGE_CHOICE__: JSON.stringify(
        offersLanguageChoice(shippedLocales('store', false)),
      ),
    },
    build: { outDir, emptyOutDir: true },
  })
})
