#!/usr/bin/env node
// ============================================================
// check-prod-secrets — a production secret nobody set is said out loud
// ============================================================
//
// Every secret the workers read is optional in the code, so a deploy without
// one is green, and the feature behind it answers "not configured" to the
// first person who needs it. This asks wrangler which secrets the production
// workers hold and warns about each one that is missing, with what does not
// work without it. It reads names; Cloudflare never gives back a value.
//
// It warns and never fails. A secret can be set after a deploy or a build,
// and a name that is missing for a day must not hold back either. The one
// pair a release does stop for, the seller's name and address, has a check
// of its own (assert-prod-trader-details.mjs).
//
// It runs in the production deploy (.github/workflows/deploy-db.yml), and
// with --store beside the store binary's build
// (.github/workflows/mercurypitch-mobile.yml), where it also asks for the
// two that only a store review needs. By hand it needs a wrangler login:
//
//   node scripts/check-prod-secrets.mjs [--store]
//     [--api <file>] [--site <file>] [--jam <file>]
//
// --api, --site and --jam read the JSON of `wrangler secret list --format
// json` from a file instead of asking Cloudflare (the tests do).
//
// A NEW SETTING goes in the table below: a test holds the table to each
// worker's Env, so one that is in neither the table nor wrangler.jsonc's
// production vars fails it.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { listSecrets, secretNames } from './assert-prod-trader-details.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

/**
 * Missing, these leave something open that nobody outside should hear of. A
 * run's page on a public repository is read by anybody, so it counts them,
 * and every switch that is for dev only, and names none.
 */
const GUARDS = [
  'ACCESS_AUD',
  'ACCESS_STRICT',
  'ACCESS_TEAM_DOMAIN',
  'FREE_SONG_EMAIL_SECRET',
]

/** An older name the code still takes in a newer one's place. */
const STANDS_IN = { RUNPOD_ENDPOINT_ID_GPU: 'RUNPOD_ENDPOINT_ID' }

/**
 * What each production worker reads that wrangler.jsonc does not set.
 *
 *   needed    must be there. The sentence says what does not work without it.
 *   review    must be there while a store reviews a build (--store).
 *   optional  has a default, or is a choice; nothing is said.
 *   never     must not be there: a switch for dev and previews.
 *   gated     a release already stops without it, or with it in the wrong
 *             place (assert-prod-trader-details.mjs).
 *   passed    the deploy hands it over as a var, from a GitHub secret, and
 *             stops without one (deploy-db.yml). `wrangler secret list`
 *             never names a var, so there is nothing here to ask for.
 */
export const WORKERS = {
  api: {
    label: 'API worker',
    config: 'workers/db-worker/wrangler.jsonc',
    env: 'workers/db-worker/src/auth.ts',
    needed: {
      JWT_SECRET: 'Nobody can sign in.',
      TURNSTILE_SECRET: 'Every sign-up and every mailed code is refused.',
      RESEND_API_KEY:
        'No mail goes out: no sign-in code, no receipt, no report.',
      GOOGLE_CLIENT_SECRET: 'Sign in with Google does not work on the web.',
      TOTP_KEK: 'Two-step sign-in cannot be turned on or used.',
      APPLE_SIGNIN_PRIVATE_KEY:
        "Deleting an account cannot withdraw it at Apple, which Apple's review asks for.",
      APPLE_SIGNIN_KEY_ID:
        "Deleting an account cannot withdraw it at Apple, which Apple's review asks for.",
      APPLE_TEAM_ID:
        "Deleting an account cannot withdraw it at Apple, which Apple's review asks for.",
      STRIPE_SECRET_KEY: 'Nobody can buy credits on the web.',
      STRIPE_WEBHOOK_SECRET:
        'Credits bought on the web never reach the account.',
      REVENUECAT_WEBHOOK_AUTH:
        'A singer pays for the subscription in the app and gets no songs.',
      REVENUECAT_SECRET_KEY:
        'A deleted account stays a customer at RevenueCat.',
      REVENUECAT_PROJECT_ID:
        'A deleted account stays a customer at RevenueCat.',
      BILLING_SERVICE_KEY: 'A song import that fails keeps the song it cost.',
      BILLING_ALERT_EMAIL:
        'Billing alerts and the daily report of flagged content reach nobody.',
      FREE_SONG_EMAIL_SECRET:
        "The month's free song is counted per account only, so a new account gets another.",
      NEWSLETTER_LINK_SECRET: 'No newsletter can go out.',
      BACKGROUND_CAPABILITY_SECRET: 'The premium room pictures do not open.',
      ACCESS_TEAM_DOMAIN: 'The admin routes are guarded by a shared key alone.',
      ACCESS_AUD: 'The admin routes are guarded by a shared key alone.',
      ACCESS_STRICT:
        'The shared admin key fallback remains enabled alongside Cloudflare Access.',
    },
    review: {
      REVENUECAT_SANDBOX_ON_PRODUCTION:
        'A store reviewer who buys the subscription gets no songs.',
      REVIEW_ACCESS_CODE_SHA256:
        "Google's reviewer cannot use the review code.",
    },
    optional: [
      // Not needed once ACCESS_STRICT retires it.
      'ADMIN_KEY',
      'ACCESS_ALLOWED_EMAILS',
      'APP_GIFT_SONGS',
      'APP_ORIGINS',
      'AXIOM_API_TOKEN',
      'AXIOM_DATASET',
      'AXIOM_EDGE_URL',
      'CF_ACCOUNT_ID',
      'CF_D1_DATABASE_ID',
      'CF_DIAGNOSTICS_READ_TOKEN',
      'DIAGNOSTICS_D1_ROWS_READ_WARN',
      'EMAIL_FROM',
      'FREE_MONTHLY_SONG',
      'REVENUECAT_SANDBOX_DAILY_SONGS',
      'REVIEW_ACCESS_ACCOUNTS',
      'REVIEW_ACCESS_SONGS',
      'SONGS_PER_PERIOD',
      'SONGS_ROLLOVER_CAP',
    ],
    never: [
      'ALLOW_TEST_ACCOUNT_PROVISIONING',
      'EMAIL_PREVIEW',
      'PR_PREVIEW',
      'TESTING_PROVISION_KEY',
    ],
    gated: ['TRADER_NAME', 'TRADER_ADDRESS', 'TRADER_VAT_ID'],
    passed: [
      'PUBLIC_COMPANY_NAME',
      'PUBLIC_COMPANY_STREET',
      'PUBLIC_COMPANY_CITY',
      'PUBLIC_COMPANY_COUNTRY',
      'SELLER_REGISTRY_NUMBER',
    ],
  },
  site: {
    label: 'site worker',
    config: 'wrangler.jsonc',
    env: 'src/worker.ts',
    needed: {
      JWT_SECRET: 'Every song import is refused.',
      RUNPOD_API_KEY: 'Nobody can import a song.',
      RUNPOD_ENDPOINT_ID_GPU: 'Nobody can import a song.',
      BILLING_SERVICE_KEY: 'A song import that fails keeps the song it cost.',
    },
    review: {},
    optional: [
      'RUNPOD_ENDPOINT_ID',
      'RUNPOD_ENDPOINT_ID_CPU',
      'RUNPOD_BASE_URL',
      'UVR_REQUIRE_SIGNED_SESSION',
    ],
    never: [],
    gated: [],
    passed: [],
  },
  jam: {
    label: 'Jam worker',
    config: 'workers/jam-worker/wrangler.jsonc',
    env: 'workers/jam-worker/src/env.ts',
    needed: {
      TURN_KEY_ID: 'Nobody behind a strict firewall can join a Jam.',
      TURN_KEY_API_TOKEN: 'Nobody behind a strict firewall can join a Jam.',
      RELAY_USAGE_TOKEN: 'Nobody behind a strict firewall can join a Jam.',
      RELAY_ACCOUNT_ID: 'Nobody behind a strict firewall can join a Jam.',
    },
    review: {},
    optional: ['ALLOWED_ORIGINS', 'TURN_ENABLED'],
    never: [],
    gated: [],
    passed: [],
  },
}

/**
 * What to say about one worker that holds these names. `anybodyReads` leaves
 * the names in GUARDS and the dev switches out, and says how many there are.
 */
export function findings(
  worker,
  names,
  { store = false, anybodyReads = false } = {},
) {
  const wanted = { ...worker.needed, ...(store ? worker.review : {}) }
  const missing = Object.entries(wanted).filter(
    ([name]) =>
      !names.includes(name) && !names.includes(STANDS_IN[name] ?? name),
  )
  const devOnly = worker.never.filter((name) => names.includes(name))
  const told = missing.filter(
    ([name]) => !anybodyReads || !GUARDS.includes(name),
  )
  const kept = anybodyReads ? missing.length - told.length + devOnly.length : 0
  return [
    ...told.map(
      ([name, without]) =>
        `The production ${worker.label} has no ${name}. ${without} Set it with: pnpm exec wrangler secret put ${name} --config ${worker.config} --env prod`,
    ),
    ...(anybodyReads ? [] : devOnly).map(
      (name) =>
        `The production ${worker.label} has ${name}, which is for dev only. Remove it with: pnpm exec wrangler secret delete ${name} --config ${worker.config} --env prod`,
    ),
    ...(kept === 0
      ? []
      : [
          `The production ${worker.label} has ${kept} ${kept === 1 ? 'setting' : 'settings'} to look at that ${kept === 1 ? 'is' : 'are'} not named here, because anybody can read this page. See ${kept === 1 ? 'it' : 'them'} with: node scripts/check-prod-secrets.mjs`,
        ]),
  ]
}

const ON_GITHUB = process.env.GITHUB_ACTIONS === 'true'

/** The run's page shows a warning on GitHub; a terminal just prints it. */
function warn(message) {
  console.log(
    ON_GITHUB ? `::warning title=Production secrets::${message}` : message,
  )
}

function main() {
  const args = process.argv.slice(2)
  const store = args.includes('--store')
  let said = 0
  for (const [key, worker] of Object.entries(WORKERS)) {
    const flag = args.indexOf(`--${key}`)
    const listed =
      flag === -1
        ? listSecrets(join(ROOT, worker.config))
        : { stdout: readFileSync(args[flag + 1], 'utf8'), stderr: '' }
    const names = secretNames(listed.stdout)
    const lines =
      names === null
        ? [
            `Could not read which secrets the production ${worker.label} has, so nothing is known about them.`,
          ]
        : findings(worker, names, { store, anybodyReads: ON_GITHUB })
    for (const line of lines) warn(line)
    said += lines.length
  }
  if (said === 0) console.log('The production secrets are all set.')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
