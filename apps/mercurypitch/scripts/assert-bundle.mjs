// The properties a Mercury Pitch store binary has to have, asserted in one
// place so both CI paths assert the same ones.
//
//   node scripts/assert-bundle.mjs <distDir> [--android-assets <dir>]
//     [--summary <file>]
//
// It prints the line that names the build (store-contents.mjs shapeLine),
// and adds it to <file> as well when given one: the mobile workflow passes
// the job's summary, which is how a run says what it built.
//
// Three checks, and each of them is a bug that already happened:
//
//   PRESENT  The wasm runtime and the SwiftF0 model are in the bundle.
//            scripts/sync-ort-assets.mjs vendors them; when it was an npm
//            `prebuild` hook, `pnpm exec vite build` -- how CI builds -- never
//            ran it and the bundle shipped with neither.
//
//   USED     Something in dist/assets actually names `/ort/`. This is the
//            check the old shell version did not have, and the reason it is
//            here: the app vendored the files and then did not use them.
//            `configurePitchEngineAssets` configured a package nothing in the
//            running graph imports, so the engine resolved its wasm base from
//            VITE_ONNX_WASM_BASE_URL (apps/mercurypitch/.env) and, unset, fell
//            back to a CDN on the first tap that starts the microphone -- the
//            one moment an offline-first app must not need a network. Both CI
//            jobs were green on that build.
//
//   MANIFEST Every entry in ../native-assets.mjs resolved to at least one
//            file in the bundle, and every file it resolved to in the web
//            app's public/ tree arrived. The native dist is index.html +
//            assets/ + models/ + ort/ by design, and the pictures the V1-1
//            surfaces reference by absolute URL live in public/ -- so the
//            first TestFlight build (mp-v0.1.0) came up with no twin
//            portrait, no character art and no room covers, and nothing
//            anywhere said so. A glob that matches nothing is the shape that
//            failure takes now, and it is a red check rather than a blank
//            screen on a phone. An entry can belong to a switch (its `row`):
//            a build with that switch off has none of its files, and the
//            check asks for that instead (leftOutChecks).
//
//   EXAMPLES The Karaoke room's example songs arrived whole: the manifest the
//            room seeds its library from is in the bundle, and every stem it
//            names is there with the size and sha256 it was pinned at
//            (fetch-karaoke-examples.mjs). They are what a first launch with
//            no network sings, so a missing or truncated stem is a room that
//            opens on a song it cannot play -- and on the phone, a packaged
//            file that is not there answers status 0 with no body, which
//            looks like silence rather than an error.
//
//   WORKER   The built JS names exactly the db-worker this build asked for
//            (../api-base.mjs): the dev one unless MERCURYPITCH_API_TARGET=
//            production was set on purpose, and never the other one. The
//            native bundle used to compile VITE_API_BASE_URL in as undefined,
//            so every sign-in on a phone failed with "not configured" and
//            nothing in CI noticed; a test build carrying the production
//            worker would be the same silence the other way round.
//
//   UNSOLD   No built file offers a way to pay. The web app sells credit
//            packs through Stripe and links out to Ko-fi and Sponsors, and
//            `@` aliases to that same source tree; App Store guideline 3.1.1
//            and Play's billing policy each reject a binary carrying any of
//            it. The guard is a build constant (src/lib/native-build.ts) and
//            this is what proves the constant did its job in the bundle
//            rather than only in the UI.
//
//            One literal was not enough. `ko-fi.com` alone passed a bundle
//            whose Settings -> About still read "Buy credit packs (€5 / €10 /
//            €20 / €40) through Stripe's secure checkout" -- the changelog
//            is imported as raw markdown, so the prose describing the panels
//            outlived the guard on the panels. A check that names one string
//            asserts one string, not the property in its header.
//
//   NATIVE   The web Settings panel is not in the binary. The native app has
//            its own Settings, pushed by the shell; the web panel it used to
//            push instead carried links out to web-only pages, install hints
//            for a browser, a directory badge and an admin link (S6 audit,
//            D3 to D8). The panel is folded out behind IS_NATIVE_BUILD in
//            two places, and one static import anywhere would bring every
//            line of it back without a visible change on the web.
//
//   STAGE 2  Each switch of ../store-contents.mjs is in exactly the builds
//            that have it on. The table decides what a build carries: its
//            store column unless the process asks for all, and on the
//            production worker the store column whatever it asks. The
//            native config compiles each row in as a constant of its own
//            (src/lib/native-build.ts) that folds away what it guards. So a
//            build must carry every piece of a switch it has on -- the
//            Karaoke import with the store SDK Cloud is bought through, the
//            premium rooms, the native onboarding, Merc's Ear Lab, the
//            native Progress page -- and none of a switch it has off:
//            absent, not hidden. Community is the one the store build has
//            off. The pieces are filed under headings (carriedWith), each
//            set of switches is one check, and a check that fails names the
//            switch and the build: "the store build carries Community".
//            Play's review access is Cloud's in a build not made for iOS
//            only, so an iOS build is held to carrying none of it.
//
//   CLOUD OFF A build without Cloud (KARAOKE_IMPORT off: Cloud's
//            fallback, which PR Gate builds on every pull request) carries
//            none of Cloud's state or words, where the table's pieces
//            alone let five of them through: the offer's Not now, the
//            plan's songs a month, the free taste's counts, First note's
//            way to the import. A scan of every string its chunks carry
//            (the .js and .mjs files under assets/; not its HTML, CSS or
//            JSON) catches the next one, and every build still carries
//            sign-in and account deletion (cloudOffChecks).
//
//   OFFER    The launch offer is not in the binary. It is the web's (owner,
//            9 Oct): the gift of credits at sign-up, the toasts that say it
//            arrived, and the extra credits on the next pack for using them
//            all, which ride on a Stripe Checkout session. Every reference
//            the native bundle can reach is folded out behind IS_NATIVE_BUILD
//            and its modules are dropped whole (LAUNCH_OFFER in
//            vite.config.ts), so no native build carries any of it.
//
//   PLAN     The plan is not in the binary. The four questions, the plan they
//            make and the layer that hosts them (src/features/plan) are the
//            web's: the native app has its own first run. Every reference the
//            native bundle can reach is folded out behind IS_NATIVE_BUILD
//            (App.tsx, GuideSelection.tsx), and the plan's store is imported
//            only by the importer App builds for the web, so no native build
//            carries a word of it. PLAN_WORDS are words only the plan has;
//            "See every room" is not one of them, First Light's Map says it
//            too.
//
//   SONG PAGES The web's two song pages are not in the binary: a
//            separation in progress (UvrProcessControl.tsx) and its results
//            (UvrResultViewer.tsx). They show the server's GPU, signing in
//            to split a song into parts, a share link built from the web
//            view's own origin, downloads and "Back to Upload", none of it
//            true on a phone, and a studio card opened them from its View
//            results and View progress in both store builds. The studio
//            draws neither page now (UvrPanel.tsx folds both views out
//            behind IS_NATIVE_BUILD and never turns to them there), so a
//            bundle that holds a string of SONG_PAGES has a way back in.
//
//   LANGUAGES The bundle carries the languages its build offers, and no
//            other (bundle-languages.mjs). A surface's id is a string in
//            the bundle wherever the surface is, and so is each catalog's,
//            so the strings say which surfaces a build has and in which
//            languages. A language in the store column of the LOCALES row
//            (store-contents.mjs) has a catalog for every surface; one a
//            test build offers besides, being translated, has its gaps
//            listed; no catalog is in a language the build does not offer,
//            or without its surface; and the pseudo-language is in a test
//            build with the Developer screen, never in the store binary.
//            The Language screen, its Settings row and its words are in a
//            build that offers a choice of language (LANGUAGE_CHOICE), the
//            words also beside the Developer screen's preview, and the
//            pseudo-language's own words only beside that screen: a build
//            that offers English alone carries none of them.
//            Cloud's messages live in *.cloud.messages.ts modules, each
//            filed under KARAOKE_IMPORT in KARAOKE_STAGE_2, so STAGE 2
//            holds them to Cloud's switch, and CLOUD OFF reads Cloud's
//            words in each language a catalog is written in
//            (cloud-words.mjs).
//
//   TV STAGE The TV stage's page is in the bundle, with the script it loads.
//            Every build asks what a connected TV shows as it connects, the
//            store build included (src/shell/tv/tv-choice.ts), and a stage
//            picked in a bundle with no page leaves the TV mirroring the
//            phone, with nothing said: LyricsWindowPlugin.swift's stagePage()
//            finds no page and TVStage.swift puts no window up. The page was
//            built for a test build alone until the chooser (vite.config.ts).
//
//   VERSION FLOOR A binary that ships without the version floor can never be
//            asked to update. Every bundle carries the header the app sends
//            its version in, the route it asks and the screen it shows
//            (apps/mercurypitch/src/shell/update). A production build also
//            carries the link its screen opens: Google Play's with the
//            package name, and the App Store's with the app's Apple ID, both
//            read from src/lib/store-listings.ts. While the listing has no
//            Apple ID the iOS check passes and says so: the screen says where
//            to update instead, and the mobile workflow's target guard
//            refuses a production dispatch, which the PR gate's store-shaped
//            builds never are. And no production build carries the Developer
//            row that shows the screen on purpose.
//
// Every check runs against every bundle root it is given, `--android-assets`
// included. Those are the bytes that reach the APK, `cap sync` copies webDir
// wholesale, and a sync that did not overwrite the previous build leaves a
// tree that is stale rather than absent -- which the PRESENT checks alone
// cannot tell apart from a good one.
//
// It needs only Node and `vite` (through ../api-base.mjs, which reads the env
// files with Vite's own loader): every job that runs it -- the PR gate and
// the reusable Capacitor workflow, which knows nothing about this app -- has
// installed the workspace first.

import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, readdirSync, readFileSync, realpathSync, statSync, } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { API_BASES, portableConsoleFor, readEnvFiles, resolveApiBase, } from '../api-base.mjs'
import { NATIVE_ASSETS, nativeAssetsFor, resolveNativeAssets, resolveNativeAssetSources, totalBytes, } from '../native-assets.mjs'
import { languagesLine, LOCALES, resolveContents, shapeLine, shippedLocales, SWITCHES, } from '../store-contents.mjs'
import { cloudCopyCheck, cloudSurfaces, languageScreenChecks, languageScreenPhrases, languagesChecks, } from './bundle-languages.mjs'
import { ALL_CLOUD_WORDS, bundleLiterals, CLOUD_WORDS, cloudWordsIn, } from './cloud-words.mjs'
import { KARAOKE_EXAMPLE_PINS, NATIVE_ONLY_DIR, } from './fetch-karaoke-examples.mjs'
import { noticesChecks } from './third-party-check.mjs'

/** The examples manifest, relative to a bundle root. */
const EXAMPLES_MANIFEST = 'karaoke/examples/manifest.json'

/** The files sync-ort-assets.mjs vendors, relative to a bundle root. */
const VENDORED = [
  'ort/ort-wasm-simd-threaded.mjs',
  'ort/ort-wasm-simd-threaded.wasm',
  'models/swiftf0.onnx',
]

/**
 * The web app's public/ tree: where the manifest tier is copied FROM.
 *
 * Resolved from this file rather than the working directory, because the
 * reusable Capacitor workflow calls this script from the repository root and
 * the PR gate calls it from wherever it happens to be.
 */
const WEB_PUBLIC = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../public',
)

/** This app's own directory, where the env files the build read live. */
const APP_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The repository, whose source the Cloud messages check reads. */
const REPO_DIR = join(APP_DIR, '..', '..')

/** Must appear in the bundle: the wasm base the engine really reads. */
const WASM_BASE = '/ort/'

/**
 * Must NOT appear in the bundle, each with what it is when it does.
 *
 * `Stripe` is capitalised on purpose: the brand in prose is the thing that
 * sells, while a lowercase `stripe` is as likely to be a CSS comment about a
 * progress bar. `stripe.com` catches every host -- checkout, buy links, the
 * SDK -- whatever case they are written in.
 */
const FORBIDDEN = [
  ['ko-fi.com', 'the Ko-fi donation link-out that DonatePanel renders'],
  ['github.com/sponsors', 'the GitHub Sponsors link-out from the same panel'],
  ['stripe.com', 'a Stripe host: checkout, a buy link, or their SDK'],
  ['Stripe', 'Stripe named in prose, which is how the changelog sold packs'],
  ['credit packs', 'the credit-pack copy'],
]

/**
 * Present in the web SettingsPanel and nowhere else the native bundle has any
 * business reaching. Each is what the panel is, when it shows up.
 */
const WEB_SETTINGS = [
  ['peerpush.com', 'the web Settings panel (SettingsPanel, its About badge)'],
]

/**
 * Present in the web sign-in dialog and nowhere else. The phone signs in
 * through its own sheet (apps/mercurypitch/src/shell/settings/SignInSheet),
 * which has no television row (audit D2).
 */
const WEB_SIGN_IN = [
  [
    'Sign in with your phone',
    'the web sign-in dialog (AuthModal, its television phone row)',
  ],
]

/**
 * Three cards of the website's that the app draws none of. The first two open
 * by a setting that comes to a phone with its account; the third lists keys,
 * voice control's among them, and an iPad's keyboard has a "?".
 */
const WEB_CARDS = [
  ['Run Complete!', "the website's card for a finished run"],
  ['Session Complete!', "the website's card for a finished session"],
  [
    'Voice commands panel',
    "the website's list of keys (KeyboardShortcutOverlay)",
  ],
]

/**
 * The launch offer, in no native build at all. Each is the piece it is, when
 * it shows up.
 */
const LAUNCH_OFFER = [
  ['mp.launchGift', 'the launch gift store (src/stores/launch-gift-store.ts)'],
  ['Try one in Karaoke Night', "the launch gift's claim toast"],
  ['Karaoke Night credits', 'the launch gift on the Keep and Map screens'],
  ['mp.launchOffer', 'the launch offer (src/lib/launch-offer.ts)'],
  ['extra credits', "the launch offer's progress line and reward sheet"],
]

/**
 * The plan, in no native build at all. Each is a word only the plan has, so a
 * native bundle that holds one holds some of the plan. build-plan.test.ts holds
 * the list to that: each word is in the plan's own sources, and in nothing
 * outside them.
 */
const PLAN_WORDS = [
  [
    'mp.plan.text.v1',
    "the plan's typed lines (src/features/plan/plan-keys.ts)",
  ],
  [
    'Change my answers',
    "the way back to the plan's questions (plan-elsewhere.messages.ts)",
  ],
  ['Four quick questions', "Merc's opening line on the first question"],
  // The questions' own copy, which comes with any value import of
  // plan-record.ts (it reads its ids from them), not only with the screens.
  [
    'start you where you can hear yourself',
    "Merc's answer to Singing on the first question (plan-answers.messages.ts)",
  ],
]

/**
 * The web's song pages, in no native build at all: each is a string only
 * that page has, what it is, and the source it is in. assert-bundle.test.mjs
 * holds the list to that, so a bundle that holds one holds the page.
 */
export const SONG_PAGES = [
  [
    'Processing Audio',
    "the processing view's heading",
    'src/components/UvrPanel.tsx',
  ],
  [
    'Stops the job',
    "the processing page's Cancel, which speaks of the GPU and credits",
    'src/components/UvrProcessControl.tsx',
  ],
  [
    'Stems generated successfully',
    'the processing page, once a song is done',
    'src/components/UvrProcessControl.tsx',
  ],
  [
    'Back to Upload',
    "the results view's way back",
    'src/components/UvrPanel.tsx',
  ],
  [
    'Replace this stem with a new file',
    "the results page's stems",
    'src/components/UvrResultViewer.tsx',
  ],
  [
    'Run the split again (replaces the parts)',
    "the results page's band split",
    'src/components/UvrResultViewer.tsx',
  ],
]

/**
 * SONG PAGES for one bundle root: neither of the web's song pages is in it.
 *
 * @param {{ root: string, synced: boolean,
 *   carriedIn: (needle: string) => string[] }} build `carriedIn` answers
 *   the bundle's files that hold a string
 * @returns {{ ok: boolean, label: string, fix: string }}
 */
export function songPagesCheck({ root, synced, carriedIn }) {
  const found = SONG_PAGES.flatMap(([needle, what, source]) =>
    carriedIn(needle).map(
      (file) => `${needle} (${what}, ${source}) in ${file}`,
    ),
  )
  return {
    ok: found.length === 0,
    label: `${root}: the web's song pages are not in the bundle`,
    fix: `Found ${found.join('; ')}. Something reaches the processing or results page from a path the IS_NATIVE_BUILD fold does not guard: UvrPanel.tsx draws both views and turns to them (setCurrentView), and UvrSessionResult.tsx draws View Results and View Progress, each for the web alone${synced ? '; or this is a stale bundle cap sync did not overwrite' : ''}. A native card says how far a song is, and the room plays it.`,
  }
}

/**
 * Starts a run of pieces in KARAOKE_STAGE_2: each piece after it, up to the
 * next heading, is in a build exactly when every switch named is on there
 * (../store-contents.mjs has the rows, src/lib/native-build.ts the
 * constants).
 */
const carriedWith = (...names) => ({ all: names })

/** The same, for pieces a build carries when any one of the switches is on. */
const carriedWithEither = (...names) => ({ any: names })

/**
 * The pieces each switch of the table carries, found by what a file says or
 * by its name, under the heading of the switches they ride: a build carries
 * every piece of a switch it has on and none of one it has off (STAGE 2).
 */
export const KARAOKE_STAGE_2 = [
  // The Karaoke import, and Mercury Pitch Cloud, which pays for it
  // (KARAOKE_IMPORT, plan S8 Stage 2).
  carriedWith('KARAOKE_IMPORT'),
  ['Import a song', "the Karaoke room's Import button"],
  ['Sing your own songs', 'the Cloud offer'],
  // The offer's words (cloud-offer.cloud.messages.ts), and those of the
  // month's songs and how the subscription stands, which the import, the
  // offer and Settings share (karaoke-songs.cloud.messages.ts).
  ['i18n:cloud-offer', "the Cloud offer's words, in the build's languages"],
  [
    'i18n:karaoke-songs-cloud',
    "the month's songs and the subscription, in the build's languages",
  ],
  // The import's own words (karaoke-import.cloud.messages.ts), and those of
  // its queue: why a file is refused, what each song waits for, and what can
  // be done about it (karaoke-queue.cloud.messages.ts).
  ['i18n:karaoke-import-cloud', "the import's words, in the build's languages"],
  [
    'i18n:karaoke-queue-cloud',
    "the import queue's words, in the build's languages",
  ],
  // The Karaoke door's line for a build with Cloud, in a messages module of
  // its own (alley.cloud.messages.ts): a build without Cloud says what its
  // room does with the example songs instead.
  ['i18n:alley-cloud', "the Karaoke door's line, in the build's languages"],
  // Settings' words for the songs a singer brings, in a messages module of
  // their own (settings.cloud.messages.ts): the Karaoke row's line and the
  // count on the Karaoke screen.
  [
    'i18n:settings-cloud',
    "Settings' words for a singer's own songs, in the build's languages",
  ],
  // Keep's free song, its caveat and the launch gift, for a build that
  // sells Cloud (keep.cloud.messages.ts).
  [
    'i18n:keep-cloud',
    "Keep's free song and launch gift, in the build's languages",
  ],
  // The Ear Lab's lines that name a singer's own songs, in a messages module
  // of their own (src/lib/ear/ear-lab.cloud.messages.ts): a build without
  // Cloud names the example songs instead.
  [
    'i18n:ear-lab-cloud',
    "the Ear Lab's lines on a singer's own songs, in the build's languages",
  ],
  // What a song's card says while its original is looked for or can be sent
  // again, in a messages module of its own
  // (src/lib/karaoke-studio.cloud.messages.ts): a build without Cloud can
  // finish no song left half way, and its card offers the delete alone.
  [
    'i18n:karaoke-studio-cloud',
    "a song card's words for sending a song again, in the build's languages",
  ],
  // The Karaoke room's lines on a song of the singer's own, and the studio's
  // guide on adding one, in a messages module of their own
  // (src/components/karaoke-room.cloud.messages.ts): a build without Cloud
  // draws none of the first, and its guide names the example songs instead.
  [
    'i18n:karaoke-room-cloud',
    "the Karaoke room's and its guide's words for a singer's own songs, in the build's languages",
  ],
  [
    'Sign up and confirm your email for 1 free song a month',
    "the Cloud offer's free account",
  ],
  [
    'The Sing room, the Ear Lab drills and the example songs are free without a subscription.',
    "the Cloud offer's line on what stays free",
  ],
  // The offer's art, found by file name: it folds with this switch
  // (premium-asset-fold.ts).
  [/\/paywall-two-lights-[\w-]{8}\.webp$/u, "the Cloud offer's art"],
  ['karaoke-room-imports', 'the import queue'],
  ['karaoke-remove-imported', "Settings' Karaoke group for imported songs"],
  ['Songs this month', 'the songs left, in the room and in Settings'],
  ['See the plan', "Settings' Mercury Pitch Cloud group"],
  // The Delete account screen's group for a subscriber: deleting the account
  // does not cancel the subscription (DeleteAccountCloud.tsx).
  [
    'Deleting your account does not cancel it',
    "the Delete account screen's line on the subscription",
  ],
  // The words of those two groups (cloud-group.cloud.messages.ts).
  [
    'i18n:cloud-group',
    "Settings' words on the subscription, in the build's languages",
  ],
  ['RevenueCatUI', "the store's paywall and subscription pages (RevenueCat)"],
  // A purchase made signed out goes to the account signed in to after it,
  // by the note the phone keeps of it, and the Cloud offer says so when the
  // store's subscription is another account's (karaoke-subscription.ts,
  // TestFlight build 919).
  ['mp:cloud-signed-out-purchase', 'the note of a purchase made signed out'],
  [
    'subscription is on this account now',
    'the line a subscription carried to the account gets',
  ],
  [
    'Tap Restore purchase to move it here',
    "the Cloud offer's line for another account's subscription",
  ],
  // Merc by the Cloud offer's art (CloudOffer.tsx), and the Cloud offer's
  // and the import gate's counts (cloud-measure.ts, S7b §7), among them the
  // offer the native onboarding's own Not now opens, counted apart from the
  // one at its end (owner, 20 Oct 2026).
  ['cloud-offer-guest', "Merc by the Cloud offer's art"],
  ['cloud_view_', "the Cloud offer's counts"],
  ['import_tap_', "the import gate's counts"],
  [
    'cloud_view_onboarding_exit',
    "the Cloud offer from the native onboarding's Not now",
  ],
  // The premium exercises, which the subscription opens once their free
  // taste is used (PREMIUM_EXERCISES, src/lib/native-build.ts).
  carriedWith('PREMIUM_EXERCISES'),
  ['long-note-room', 'the premium Long note exercise'],
  // Found by file name, not by what a file says: nothing in a build without
  // the room names the Long note lantern's plates, and the store build
  // carried them anyway until the native config folded the room's pictures
  // (premium-asset-fold.ts).
  [/\/lantern-[a-z-]+-[\w-]{8}\.webp$/u, "the Long note lantern's plates"],
  // The same for every premium exercise painted after it: each plate and
  // sprite is named for its room (echo-, bridge-, bay-, warm- for the
  // Warm-up's night and orbs, harbour- for Home note's painting, cliffs-
  // for Leap's and lake- for Harmony's), and the folders they sit in fold
  // with Long note's (premium-asset-fold.ts).
  [
    /\/(?:echo|bridge|bay|warm|harbour|cliffs|lake)-[a-z0-9-]+-[\w-]{8}\.webp$/u,
    "the premium exercises' plates",
  ],
  // Merc's voice for Echo's calls, found by file name the same way: the ten
  // sung "ooh" notes fold with the room's pictures (premium-asset-fold.ts).
  [
    /\/echo-merc-ooh-\d+-[A-Za-z0-9]+-[\w-]{8}\.mp3$/u,
    "Merc's voice for Echo's calls",
  ],
  // And his spoken lines in the Ear rooms (Home note, First note and Leap),
  // Echo, Long note, Lip roll and Ng slides, each named merc-says- for its
  // line, in voice/ folders that fold with Echo's.
  [
    /\/merc-says-[a-z-]+-[\w-]{8}\.mp3$/u,
    "Merc's spoken lines in the premium rooms",
  ],
  // And the band First note's demo leads in on: a clip of an example
  // song's own lead-in, named demo-band- for its song, in the room's demo/
  // folder, which folds with its voice/ (premium-asset-fold.ts).
  [/\/demo-band-[a-z-]+-[\w-]{8}\.mp3$/u, "First note's demo band"],
  // The Sing room's way in to them: its exercise row, the picker, the
  // options' row and the record of the last one opened. The row and the
  // picker are lazy islands and the options' section a ternary, all on
  // PREMIUM_EXERCISES (SingRoomStage.tsx, SingRoomOptions.tsx).
  ['sing-exercise-row', "the Sing room's exercise row"],
  ['sing-exercise-picker', 'the exercise picker'],
  ['sing-options-exercises', "the Sing options' exercises row"],
  ['mp_last_exercise', 'the last exercise opened'],
  // The catalogue's own words. The four above are the way in; this is the
  // catalogue (catalogue.ts), the head of the chain into Long note's entry,
  // its remembered note, its bests and its demo's record, each a persisted
  // signal built at import. A static import of the catalogue from the store
  // graph carries none of the four, and this line with it (review C of
  // PR 973, minor 1).
  [
    'Hold one note and fill the lantern with light',
    "the exercise picker's Long note card",
  ],
  // Long note's control for the level the premium exercises are at: built
  // with the room and folded away with it. The level itself is the
  // accuracy tier from Settings (src/stores/exercise-level.ts), which every
  // build carries, so its key is no marker; this control is.
  ['long-note-level', "Long note's level control"],
  // Echo, the second premium exercise: its room, its card in the picker
  // and its level control, built and folded exactly as Long note's.
  ['echo-room', 'the premium Echo exercise'],
  [
    'Merc sings a phrase. Sing it back and light the stars',
    "the exercise picker's Echo card",
  ],
  ['echo-level', "Echo's level control"],
  // Its demo rides with the room: its take pill and its record of being
  // seen.
  ['echo-demo-take', "Echo's demo"],
  ['mp_echo_demo_seen', "Echo's demo record"],
  // Ng slides, the third: its room, its card in the picker and its level
  // control, built and folded exactly as Echo's. Its plates are the
  // bridge- files above. The level control is found by its Pro line: its
  // test id is too short to be a safe marker.
  ['ng-slides-room', 'the premium Ng slides exercise'],
  [
    'Hum five slides up a fifth and back, and light the bridge',
    "the exercise picker's Ng slides card",
  ],
  [
    'Quick slides, close to the line, and no notes in the breaths',
    "Ng slides' level control",
  ],
  // Its demo rides with the room, as Echo's does: its take pill and its
  // record of being seen.
  ['ng-demo-take', "Ng slides' demo"],
  ['mp_ng_demo_seen', "Ng slides' demo record"],
  // Lip roll, the fourth: its room, its card in the picker and its level
  // control, built and folded exactly as Ng slides'. Its plates are the
  // bay- files above.
  ['lip-roll-room', 'the premium Lip roll exercise'],
  [
    'Buzz your lips over three waves and light the bay',
    "the exercise picker's Lip roll card",
  ],
  [
    'Quick waves, close to the dots, and no notes in the breaths',
    "Lip roll's level control",
  ],
  // Its demo rides with the room, as Ng slides' does: its take pill and
  // its record of being seen.
  ['lip-demo-take', "Lip roll's demo"],
  ['mp_lip_demo_seen', "Lip roll's demo record"],
  // The Warm-up, the fifth: its path (a test id of the screen's own), its
  // card in the picker, its level lines and its run of the day, built and
  // folded exactly as the rooms are. Its night and orbs are the warm- files
  // above. Not the screen's first test id, which is also the Warm-up's id:
  // since the web opens the Warm-up (16 Nov 2026) the id is an exercise
  // type, and every build names those (the Exercises page asks whether one
  // is a room of the web's, and the drills' tables are keyed by them), as
  // every build names the other rooms' ids.
  ['warm-up-top', 'the premium Warm-up and its path'],
  [
    'Five stops, about four minutes, then a song',
    "the exercise picker's Warm-up card",
  ],
  [
    'Slow waves and slides with plenty of room',
    "the Warm-up path's level lines",
  ],
  ['mp_warm_up_today', "the Warm-up's run of the day"],
  ['mp_warm_up_opened', "the Warm-up path's first open of the day"],
  // Home note, the first Ear room: its room, its card in the picker, its
  // level lines and its bests, built and folded exactly as the rooms are.
  // Each Ear room's bests sync under a pitchperfect_ key, named in the
  // settings sync only with the premium exercises (settings-progress.ts),
  // and are adopted from their old mp_ key: both stay out.
  // Its harbour painting is found by file name with the plates above. The
  // Ear Lab's way in to it (EarMercRow.tsx) is a lazy
  // island on the same switch (EarLabPage.tsx).
  ['home-note-room', 'the premium Home note exercise'],
  [
    'The band plays an intro. Sing the note that feels like home',
    "the exercise picker's Home note card",
  ],
  ['Two chords only, and less room around home', "Home note's level control"],
  ['mp_home_note_bests', "Home note's bests"],
  ['pitchperfect_home_note_bests', "Home note's bests, as they sync"],
  ['ear-merc-row', "the Ear Lab's way in to the Ear rooms"],
  // And the Ear rooms' row Merc's bench draws, in the same lazy island
  // (ear-entry.ts, EarLabPage.tsx).
  ['ear-rooms-row', "the Ear Lab with Merc's Ear rooms row"],
  // First note, the second Ear room: its room, its card, its level lines,
  // its result and its bests, on the same switch. Its theatre and songs are
  // the Karaoke room's, which every build ships.
  ['first-note-room', 'the premium First note exercise'],
  [
    'A song plays up to the singer. Come in on their first note',
    "the exercise picker's First note card",
  ],
  [
    'No line until you land, and less room around the note',
    "First note's level control",
  ],
  ['Came in on the note', "First note's result"],
  ['mp_first_note_bests', "First note's bests"],
  ['pitchperfect_first_note_bests', "First note's bests, as they sync"],
  // Leap, the third Ear room: its room, its card, its level lines, its
  // result and its bests, on the same switch. Its cliffs are drawn.
  ['leap-room', 'the premium Leap exercise'],
  [
    'Merc sings a note and names a leap. Sing his note, then leap',
    "the exercise picker's Leap card",
  ],
  [
    'Thirds to the octave, up and down, named by the interval alone',
    "Leap's level control",
  ],
  ['Leaps landed at', "Leap's result"],
  ['mp_leap_bests', "Leap's bests"],
  ['pitchperfect_leap_bests', "Leap's bests, as they sync"],
  // Harmony, the fourth Ear room: its room, its card, its level lines, its
  // result, its bests and the way it is sung, on the same switch. Its lake
  // is drawn.
  ['harmony-room', 'the premium Harmony exercise'],
  [
    'Merc sings a short line. Sing it a third above him',
    "the exercise picker's Harmony card",
  ],
  ['Five notes with a leap, some a third below', "Harmony's level control"],
  ['Lines in harmony at', "Harmony's result"],
  ['mp_harmony_bests', "Harmony's bests"],
  ['pitchperfect_harmony_bests', "Harmony's bests, as they sync"],
  ['mp_harmony_way', "Harmony's way, kept for next time"],
  // Its songs (the singer's own, read on the phone), its words hint and
  // its way on to the Karaoke room (owner, 28 Oct 2026), in the same lazy
  // chunk: the Songs sheet, the reads it keeps, the hint's switch and Sing
  // on. The read itself is a chunk of its own that only the room imports.
  ['first-note-songs-sheet', "First note's Songs sheet"],
  ['mp_first_note_own_entries', "First note's reads of the singer's songs"],
  ['mp_first_note_words', "First note's words hint"],
  ['Sing on in Karaoke', "First note's way on to the Karaoke room"],
  // The days warmed up, the week's dots, synced with the account: its key
  // and its pull merge (settings-progress.ts) fold with the rest.
  ['pitchperfect_warm_up_days', "the Warm-up's days warmed up"],
  // First note's words that only a build with Cloud shows, in a messages
  // module of their own (first-note-songs.cloud.messages.ts): the steps to
  // the import and Your songs on a phone with none. A build carries them
  // where it carries both the room and Cloud.
  carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT'),
  [
    'i18n:first-note-songs-cloud',
    "First note's words for the import, in the build's languages",
  ],
  [
    'i18n:ear-rooms-cloud',
    "the Ear rooms' Premium tag, in the build's languages",
  ],
  ['i18n:warm-up-cloud', "the Warm-up's padlock, in the build's languages"],
  // A room's free runs on its card (src/lib/free-taste.cloud.messages.ts).
  [
    'i18n:free-taste-cloud',
    "the free taste on a room's card, in the build's languages",
  ],
  // The native onboarding (NATIVE_ONBOARDING, src/lib/native-build.ts): its
  // flag, which the shell imports statically (vite.config.ts lists it), and
  // its layer, a lazy chunk behind the switch.
  carriedWith('NATIVE_ONBOARDING'),
  ['mp:native-onboarding', 'the native onboarding flag'],
  ['onboarding-skip', "the native onboarding's Skip"],
  ["Hi, I'm Merc.", "the native onboarding's first line"],
  // What he says of it aloud, found by file name as his lines in the rooms
  // are, and folded the same way (premium-asset-fold.ts).
  [
    /\/merc-onboarding-[a-z-]+-[\w-]{8}\.mp3$/u,
    "Merc's spoken lines in the native onboarding",
  ],
  // Its range and reveal, in the same lazy chunk. The range also opens from
  // Keep, but only once the layer registered it (onboarding-layer.ts).
  ['onboarding-got-it', "the native onboarding's check, a take that is in"],
  [
    "That's your voiceprint. It changes as you practice.",
    "the native onboarding's reveal",
  ],
  // Beat 7, Keep over the layer (KeepView.tsx), and the first note's ways on
  // for a range this phone already keeps (saved-range.ts), in the same lazy
  // chunk. Keep's own sheet ships in every build, so it marks nothing here.
  ['onboarding-keep', "the native onboarding's Keep beat"],
  [
    'onboarding-see-saved',
    "the native onboarding's See my voice, a range kept",
  ],
  ['Find my range again', "the native onboarding's Find my range again"],
  // Beat 8, the sung line (useLine.ts, LineView.tsx), in the same lazy
  // chunk.
  ['Listen first, then sing it back.', "the native onboarding's sung line"],
  ['onboarding-sung-line', "the native onboarding's sung line beat"],
  // The last beat (NextView.tsx): past pitch, and where to go next.
  ['onboarding-next', "the native onboarding's last beat, three doors"],
  // Part 5: beat 1, Merc's welcome in the alley (AlleyGuide.tsx, a lazy
  // chunk of its own behind the switch), the beats giving way by a View
  // Transition (beat-swap.ts), the one way on from a refused mic, and the
  // onboarding's counts (S7b §7).
  ['alley-guide', "beat 1, Merc's welcome in the alley"],
  ['mp-beat-swap', "the native onboarding's beats giving way"],
  [
    'onboarding-without-mic',
    "the native onboarding's Continue without the mic",
  ],
  ['native_onboarding_', "the native onboarding's counts"],
  // Beat 9's rules for the Cloud offer (onboarding-offer.ts), in the same
  // lazy chunk: the onboarding's, and Cloud's. The offer's sheet is the
  // import's (CloudOffer.tsx), filed above with it.
  carriedWith('NATIVE_ONBOARDING', 'KARAOKE_IMPORT'),
  [
    'mp:onboarding-offer-group',
    "the native onboarding's Cloud offer holdout group",
  ],
  [
    'mp:onboarding-cloud-offer',
    "the native onboarding's Cloud offer, once an install",
  ],
  // Its last beat's line for a build with Cloud, in a messages module of its
  // own (onboarding.cloud.messages.ts): a build without Cloud says what the
  // Karaoke room does with the example songs instead.
  [
    'i18n:onboarding-cloud',
    "the native onboarding's Sing karaoke, in the build's languages",
  ],
  // The Ear Lab with Merc (EAR_LAB_WITH_MERC, src/lib/native-build.ts): the
  // tab and the drill room are one lazy chunk behind it (EarStage.tsx,
  // EarLabPage.tsx); the Ear rooms' row on its tab rides PREMIUM_EXERCISES,
  // filed above. Crimson Pro, Merc's serif, is imported by that chunk alone
  // and found by file name.
  carriedWith('EAR_LAB_WITH_MERC'),
  ['merc-bench', "the Ear Lab with Merc's tab"],
  ['data-merc-room', "the Ear Lab with Merc's drill room"],
  ["New here? Start with today's three.", "Merc's line on a first visit"],
  [
    'Nothing from this run is kept, and Today stays as it was.',
    "the drill room's End the run",
  ],
  ['mercurypitch_ear_merc_today', "the day's moves, kept for its close"],
  [
    'The microphone is off for Mercury Pitch, so nothing started.',
    "the drill room's refused microphone",
  ],
  // The day's close's reminder switch, and what the phone shows each
  // morning (merc/reminder.ts): the words that set one, which fold with
  // the room, and with them the bridge that schedules it (native-device.ts).
  ['Remind me tomorrow at 8:30', "the day's close's reminder switch"],
  ["Today's three are waiting in the Ear Lab.", "Merc's morning reminder"],
  // Hairline's loupe as the room draws it, upright (merc/RoomLoupe.tsx).
  ['upright-loupe', "the room's upright loupe for Hairline"],
  [
    /\/crimson-pro-latin-wght-normal-[\w-]{8}\.woff2$/u,
    "Merc's serif (Crimson Pro)",
  ],
  // The Wild's glasshouse at night, behind the Field Book.
  [
    /\/glasshouse-night-[\w-]{8}\.webp$/u,
    "the Wild's glasshouse in the Ear Lab with Merc",
  ],
  // Merc's stills, imported by the chunk at the size it shows them: the
  // coach's own live in the web's public/, which no native build lists. The
  // Legend room imports the same three files (legend-stills.ts), which
  // build under the same names, so a build carries them with either room.
  carriedWithEither('EAR_LAB_WITH_MERC', 'NATIVE_LEAGUES'),
  [
    /\/merc-(?:point|listen|celebrate)-[\w-]{8}\.webp$/u,
    "Merc's stills, in the Ear Lab with Merc and the Legend room",
  ],
  // Leagues and the Legend room (NATIVE_LEAGUES, slices 2 and 3) have no
  // pieces of their own here: they have been in every build since the
  // owner's go (3 Nov 2026), the store build among them, and their row is
  // on in both columns of the table.
  // Community (slice 4c), held back from the store build until its
  // moderation is live (NATIVE_COMMUNITY): its two screens are lazy chunks
  // behind it, the counts its More row says are free of side effects in the
  // native config, and the row's line is worked out inside the folded
  // Together group.
  carriedWith('NATIVE_COMMUNITY'),
  ['shell-community', 'the Community screen'],
  ['shell-shared-result', 'a shared result opened from Community'],
  [
    'Sign in to see your runs, your best and your streak here.',
    "Community's profile, signed out",
  ],
  ['mp:community-card', "the counts the More sheet's Community row says"],
  ['What other singers shared', "the More sheet's Community row"],
  // The row's two-people chip (PeopleIcon, shell/icons.tsx): its last
  // stroke's path data, written verbatim into the template that draws it.
  ['M17.6 13.7a6.5 6.5 0 0 1 3.4 5.8', "the Community row's chip"],
  // The party on a TV (PARTY_HOST): its screen is a lazy chunk
  // behind it, with the party's own sending and listening
  // (workers/party-worker/stage), and the words of the way in are on the
  // native config's list of modules free of side effects.
  carriedWith('PARTY_HOST'),
  ['party-screen', "the party's screen"],
  ['PartyPhoneSongs', "the party's sending of a song"],
  ['PartyPhoneMic', "the party's microphone"],
  // A sentence, not the list's own mark: `i18n:party` is a part of the next
  // one, so it would be found without its words.
  ['A party code has 8 letters and digits', "the party's words"],
  ['i18n:party-way', "the words of the party's row and title"],
  // The Piano and Guitar rooms (PIANO_GUITAR), which App.tsx folds out of a
  // build without them. What they play on stays in
  // every build (App owns both controllers), and so do the web tours, which
  // name parts of both rooms: each piece is one that only a page names. Nor
  // the two room chips, which lead to the web's performance rooms and are in
  // no phone build.
  carriedWith('PIANO_GUITAR'),
  ['piano-octave-down', "the Piano room's step buttons"],
  ['piano-range', "the Piano room's keys"],
  ['guitar-neck', "the Guitar room's neck"],
  ['i18n:instrument-rooms', "the two rooms' words"],
  // The Progress tab's own page (NATIVE_PROGRESS): a lazy chunk the shell
  // lends the app through the bridge (NativeShell.tsx, App.tsx), which a
  // build without it has none of, its tab drawing the web page instead.
  // Found by its test ids and its own words, none of which the web page
  // says. A piece added at the end of the list is the page's.
  carriedWith('NATIVE_PROGRESS'),
  ['shell-progress', 'the native Progress page'],
  ['progress-week-sheet', "the native Progress page's week sheet"],
  ['Tap a week', "the native Progress page's rhythm"],
  [
    'Your progress starts with one run.',
    "the native Progress page's first visit",
  ],
  // Voice Constellation as the phone's own screen, pushed over that page
  // (ConstellationScreen.tsx): a lazy chunk on the same switch.
  ['native-constellation', "the native Progress page's Voice Constellation"],
]

/**
 * Cloud's as well, but only in a build not made for iOS: an iOS build folds
 * it away on purpose (KaraokeReviewAccess.tsx, IN_A_PLAY_BUILD). So a build
 * without Cloud carries none of it, an iOS build with Cloud none either, and
 * any other build with Cloud all of it (review of PR 882, nit 10). Its words
 * (review-access.cloud.messages.ts) go with it, so they are filed here: under
 * the heading of the list above, every iOS build would be missing them.
 */
export const KARAOKE_STAGE_2_ANDROID = [
  carriedWith('KARAOKE_IMPORT'),
  ['api/billing/review-access', "Play's review access (Settings, Android)"],
  [
    'i18n:review-access-cloud',
    "Play's review access's words, in the build's languages",
  ],
]

/**
 * The env var a native build is told its platform in (capacitor-app.yml
 * exports it to each verify step as to the build); unset in a local build and
 * in the PR gate's.
 */
const NATIVE_PLATFORM_ENV = 'VITE_MERCURYPITCH_NATIVE_PLATFORM'

/** The platform this build was made for, read the way the build read it: the
 *  process first, then the env files for mode production. '' when unset. */
function nativePlatform() {
  return (readEnvFiles(APP_DIR, 'production')[NATIVE_PLATFORM_ENV] ?? '').trim()
}

const failures = []

/** One line per check, whichever way it went. */
function record(ok, label, fix) {
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label}`)
  if (!ok) failures.push(`${label}\n        ${fix}`)
}

/** Every file under `dir`, recursively. Missing directory means no files. */
function walk(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else out.push(full)
  }
  return out
}

/**
 * Read as bytes, not text. dist/assets holds fonts and images alongside the
 * chunks, and decoding those as UTF-8 would be wasted work at best.
 */
function contains(file, needle) {
  return readFileSync(file).includes(needle)
}

/**
 * The files of a switch that is off, held to be gone: one check for each
 * manifest entry whose row of the table (native-assets.mjs, `row`) this
 * build has off.
 *
 * @param {{ root: string, synced: boolean,
 *   switches?: Record<string, boolean> }} build
 */
export function leftOutChecks({ root, synced, switches }) {
  const kept = new Set(nativeAssetsFor(switches))
  const out = NATIVE_ASSETS.filter((entry) => !kept.has(entry))
  return resolveNativeAssets(root, out).entries.map(({ glob, row, files }) => ({
    ok: files.length === 0,
    label: `no file of ${glob}, as ${row}=off says`,
    fix: `Here: ${files.slice(0, 4).join(', ')}${files.length > 4 ? ` (+${files.length - 4} more)` : ''}. ${
      synced
        ? 'cap sync did not take away what an earlier build left: sync again after the build.'
        : 'The build stages none of them (scripts/sync-native-assets.mjs): check that vite.config.ts hands it the switches of this build.'
    }`,
  }))
}

/**
 * Each piece of `list` with the switches of the heading above it. A piece
 * before any heading, a heading that names no switch and a switch the table
 * has no row for all throw: any of them would hold a build to nothing.
 *
 * @param {readonly unknown[]} list KARAOKE_STAGE_2, or a list like it
 * @returns {{ needle: string | RegExp, what: string,
 *   carriedWith: { all?: string[], any?: string[] } }[]}
 */
export function markersBySwitch(list) {
  const rows = new Set(SWITCHES.map(({ name }) => name))
  let heading
  return list.flatMap((entry) => {
    if (Array.isArray(entry)) {
      if (heading === undefined) {
        throw new Error(
          `KARAOKE_STAGE_2 lists ${String(entry[0])} before any heading (carriedWith).`,
        )
      }
      return [{ needle: entry[0], what: entry[1], carriedWith: heading }]
    }
    const names = entry.all ?? entry.any ?? []
    if (names.length === 0) {
      throw new Error('A KARAOKE_STAGE_2 heading names no switch.')
    }
    for (const name of names) {
      if (!rows.has(name)) {
        throw new Error(
          `KARAOKE_STAGE_2 names ${name}, which store-contents.mjs has no row for.`,
        )
      }
    }
    heading = entry
    return []
  })
}

// ── CLOUD OFF ────────────────────────────────────────────────
//
// A build without Cloud is the store contents with KARAOKE_IMPORT off:
// Cloud's fallback, built and checked on every pull request before anyone
// has to change the table. The table's pieces (KARAOKE_STAGE_2) are the
// modules Cloud brings; what they let through is the state and the words
// that ride in on modules the rest of the app reaches. Its own lists are
// kept here, apart from the table, so the table's heading at its end and
// the end of this file stay free for other branches.

/**
 * Cloud's state and words that a build without it leaked, under the
 * switches that show them, held two ways as the table's pieces are: in a
 * build exactly when every switch of their heading is on. All of them are in
 * the store build as it ships today.
 */
export const CLOUD_OFF_PIECES = [
  carriedWith('KARAOKE_IMPORT'),
  [
    'mp:cloud-offer-not-now',
    "the Cloud offer's Not now (cloud-offer-store.ts)",
  ],
  ['songsPerMonth', "the plan's songs a month (karaoke-songs.ts)"],
  [
    'Our servers take the voice out',
    "the import's steps (cloud-offer.cloud.messages.ts, first-note-songs.cloud.messages.ts)",
  ],
  // The free taste is the gate, the rooms with Cloud (PREMIUM_GATE in
  // src/lib/native-build.ts), and First note, a room, points at the import.
  carriedWith('PREMIUM_EXERCISES', 'KARAOKE_IMPORT'),
  ['Free runs used', "a room card's free taste (free-taste.cloud.messages.ts)"],
  [
    'Your free warm-up',
    "the Warm-up card's free taste (free-taste.cloud.messages.ts)",
  ],
  ['Warm up with Premium', "the Warm-up's padlock (warm-up.cloud.messages.ts)"],
  [
    'No songs of your own yet',
    "First note's steps to the import (FirstNoteSongs.tsx)",
  ],
  [
    'Split a song in the Karaoke room first',
    "First note's Your songs choice on a phone with none (FirstNoteSongs.tsx)",
  ],
]

/** What turning a row off must never take with it, in any build. */
export const CLOUD_OFF_MUST_CARRY = [
  ['Continue with Google', 'sign-in (account-copy.ts)'],
  ['Delete account', 'account deletion (SettingsScreen.tsx)'],
]

/** One check per heading of CLOUD_OFF_PIECES, two ways. */
function cloudPieceChecks({ root, build, switches, carriedIn }) {
  const whatOf = (name) => SWITCHES.find((row) => row.name === name).what
  const value = (name) => `${name}=${switches[name] === true ? 'on' : 'off'}`
  const groups = new Map()
  for (const marker of markersBySwitch(CLOUD_OFF_PIECES)) {
    const { all, any } = marker.carriedWith
    const names = all ?? any
    const says = names.map(value).join(all === undefined ? ' or ' : ' and ')
    const group = groups.get(says) ?? {
      what: names.map(whatOf).join(all === undefined ? ' or ' : ' with '),
      on:
        all === undefined
          ? any.some((name) => switches[name] === true)
          : all.every((name) => switches[name] === true),
      says,
      pieces: [],
    }
    group.pieces.push({ ...marker, files: carriedIn(marker.needle) })
    groups.set(says, group)
  }
  const named = (pieces) =>
    pieces.map(({ needle, what }) => `${needle} (${what})`).join('; ')
  return [...groups.values()].map(({ what, on, says, pieces }) => {
    const count = `${pieces.length} ${pieces.length === 1 ? 'piece' : 'pieces'}`
    if (on) {
      const missing = pieces.filter(({ files }) => files.length === 0)
      return missing.length === 0
        ? {
            ok: true,
            label: `${root}: ${build} carries the state and words of ${what} (${count}, ${says})`,
            fix: '',
          }
        : {
            ok: false,
            label: `${root}: ${build} is missing state or words of ${what}, which ${says} compiles in`,
            fix: `Missing: ${named(missing)}. The store build carried each of these when this list was written; a fold that takes one out of a build with Cloud on took too much (src/lib/native-build.ts).`,
          }
    }
    const found = pieces.filter(({ files }) => files.length > 0)
    return found.length === 0
      ? {
          ok: true,
          label: `${root}: ${build} carries no state or words of ${what}, as ${says} says`,
          fix: '',
        }
      : {
          ok: false,
          label: `${root}: ${build} carries state or words of ${what}, which ${says} holds back`,
          fix: `Found ${found.map(({ needle, what: piece, files }) => `${needle} (${piece}) in ${files.join(', ')}`).join('; ')}. Something reaches it from a path the switch does not fold away: fold the reference behind the switch's constant (src/lib/native-build.ts), and a module nothing else needs goes in KARAOKE_STAGE_2 in vite.config.ts, so Rollup drops it whole.`,
        }
  })
}

/** Sign-in and account deletion, in every build. */
function mustCarryCheck({ root, build, carriedIn }) {
  const missing = CLOUD_OFF_MUST_CARRY.filter(
    ([needle]) => carriedIn(needle).length === 0,
  )
  return missing.length === 0
    ? {
        ok: true,
        label: `${root}: ${build} carries sign-in and account deletion (${CLOUD_OFF_MUST_CARRY.length} pieces)`,
        fix: '',
      }
    : {
        ok: false,
        label: `${root}: ${build} is missing sign-in or account deletion, which every build carries`,
        fix: `Missing: ${missing.map(([needle, what]) => `${needle} (${what})`).join('; ')}. Turning a row off must take neither with it: an app that lets a singer make an account has to let them delete it (App Store guideline 5.1.1(v)).`,
      }
}

/** The scan: no string of a build without Cloud says a word of it. */
function cloudWordsCheck({ root, build, switches, literals }) {
  if (switches.KARAOKE_IMPORT === true) {
    return {
      ok: true,
      label: `${root}: ${build} is not held to Cloud's words, as KARAOKE_IMPORT=on says`,
      fix: '',
    }
  }
  const { said, read } = cloudWordsIn(literals())
  return said.length === 0
    ? {
        ok: true,
        label: `${root}: ${build} says none of Cloud's words (${ALL_CLOUD_WORDS.length} words, ${CLOUD_WORDS.length} in English, ${read} strings read)`,
        fix: '',
      }
    : {
        ok: false,
        label: `${root}: ${build} says Cloud's words, which KARAOKE_IMPORT=off holds back`,
        fix: `Found ${said.join('; ')}. Two ways out: fold each one behind the switch that shows it (KARAOKE_IMPORT in src/lib/native-build.ts; a native build without Cloud must leave it out of the bundle, not only off the screen), or, if it is not about Cloud, add the string to CLOUD_WORDS_ALLOWED in apps/mercurypitch/scripts/cloud-words.mjs with its reason, in a diff someone reviews.`,
      }
}

/**
 * CLOUD OFF for one bundle root: Cloud's own state and words two ways, sign-in
 * and account deletion in every build, and in a build without Cloud a scan of
 * every string it carries for Cloud's words.
 *
 * @param {{ root: string, contents: string,
 *   switches: Record<string, boolean>,
 *   carriedIn: (needle: string | RegExp) => string[],
 *   literals: () => { file: string, literal: string }[] }} build `contents`
 *   names the shape ('store' is the store build), `literals` answers every
 *   string of every chunk, and is asked only where Cloud is off
 * @returns {{ ok: boolean, label: string, fix: string }[]}
 */
export function cloudOffChecks({
  root,
  contents,
  switches,
  carriedIn,
  literals,
}) {
  const build = contents === 'store' ? 'the store build' : 'this build'
  return [
    ...cloudPieceChecks({ root, build, switches, carriedIn }),
    mustCarryCheck({ root, build, carriedIn }),
    cloudWordsCheck({ root, build, switches, literals }),
  ]
}

/**
 * STAGE 2 for one bundle root: a check for each set of switches the pieces
 * ride, and one for Play's review access. Each piece is expected exactly
 * when its switches are on in `switches`, Play's review access when Cloud
 * is and the build is not made for iOS.
 *
 * @param {{ root: string, contents: string,
 *   switches: Record<string, boolean>, platform: string, synced: boolean,
 *   carriedIn: (needle: string | RegExp) => string[] }} build `carriedIn`
 *   answers the bundle's files that carry a piece
 * @returns {{ ok: boolean, label: string, fix: string }[]}
 */
export function switchChecks({
  root,
  contents,
  switches,
  platform,
  synced,
  carriedIn,
}) {
  const build = contents === 'store' ? 'the store build' : 'this build'
  const stale = synced
    ? ', or this is a stale bundle cap sync did not overwrite'
    : ''
  const whatOf = (name) => SWITCHES.find((row) => row.name === name).what
  const value = (name) => `${name}=${switches[name] === true ? 'on' : 'off'}`

  /** The pieces, grouped by the switches they ride. */
  const groups = new Map()
  for (const marker of markersBySwitch(KARAOKE_STAGE_2)) {
    const { all, any } = marker.carriedWith
    const names = all ?? any
    const joint = all === undefined ? ' or ' : ' and '
    const says = names.map(value).join(joint)
    if (!groups.has(says)) {
      groups.set(says, {
        what: names.map(whatOf).join(all === undefined ? ' or ' : ' with '),
        on:
          all === undefined
            ? any.some((name) => switches[name] === true)
            : all.every((name) => switches[name] === true),
        compiles: `which ${says} compiles in`,
        holds: `which ${says} holds back`,
        says,
        pieces: [],
      })
    }
    groups.get(says).pieces.push(marker)
  }
  const ios = platform === 'ios'
  groups.set('review', {
    what: "Play's review access",
    on: switches.KARAOKE_IMPORT === true && !ios,
    compiles: `which ${value('KARAOKE_IMPORT')} compiles in for a build not made for iOS`,
    holds: ios
      ? `which an iOS build folds away (KaraokeReviewAccess.tsx, ${NATIVE_PLATFORM_ENV}=ios)`
      : `which ${value('KARAOKE_IMPORT')} holds back`,
    says: `${value('KARAOKE_IMPORT')} for ${platform === '' ? 'no named platform' : platform}`,
    pieces: markersBySwitch(KARAOKE_STAGE_2_ANDROID),
  })

  return [...groups.values()].map(
    ({ what, on, compiles, holds, says, pieces }) => {
      const carried = pieces.map((piece) => ({
        ...piece,
        files: carriedIn(piece.needle),
      }))
      if (on) {
        const missing = carried.filter(({ files }) => files.length === 0)
        return missing.length === 0
          ? {
              ok: true,
              label: `${root}: ${build} carries ${what} (${pieces.length} ${pieces.length === 1 ? 'piece' : 'pieces'}, ${says})`,
              fix: '',
            }
          : {
              ok: false,
              label: `${root}: ${build} is missing pieces of ${what}, ${compiles}`,
              fix: `Missing: ${missing.map(({ needle, what: piece }) => `${needle} (${piece})`).join('; ')}. The build compiles each switch in from its row of store-contents.mjs (vite.config.ts, src/lib/native-build.ts), and folds a picture, a voice or a font with the switch that shows it (premium-asset-fold.ts)${synced ? '; or this is a stale bundle' : ''}.`,
            }
      }
      const extra = carried.filter(({ files }) => files.length > 0)
      return extra.length === 0
        ? {
            ok: true,
            label: `${root}: ${build} carries no ${what}, as ${says} says`,
            fix: '',
          }
        : {
            ok: false,
            label: `${root}: ${build} carries ${what}, ${holds}`,
            fix: `Found ${extra.map(({ needle, what: piece, files }) => `${needle} (${piece}) in ${files.join(', ')}`).join('; ')}. Something reaches it from a path the switch does not fold away (src/lib/native-build.ts, premium-asset-fold.ts)${stale}.`,
          }
    },
  )
}

/**
 * VERSION FLOOR: what every native bundle carries for the version floor,
 * each with what it is.
 */
export const VERSION_FLOOR = [
  [
    'X-App-Version',
    'the header a native build sends its version in (src/lib/app-version.ts)',
  ],
  [
    '/api/app/floor',
    'the route it asks whether the API still serves its version',
  ],
  [
    'update-required',
    'the update screen (apps/mercurypitch/src/shell/update/UpdateRequired.tsx)',
  ],
]

/** The Developer row that shows the update screen on purpose: a test build's. */
const UPDATE_SCREEN_ROW = 'Show the update screen'

/** What the store link builders write before the ID (src/lib/store-listings.ts). */
const PLAY_LINK = 'https://play.google.com/store/apps/details?id='
const APP_STORE_LINK = 'https://apps.apple.com/app/id'

/**
 * The Apple ID and the Play package name, read off the source of
 * src/lib/store-listings.ts, which this script cannot import. Throws when
 * either is not where it reads them: a check that guessed would hold a
 * build to nothing.
 *
 * @param {string} source
 * @returns {{ appleId: string, packageName: string }}
 */
export function storeListingFrom(source) {
  const appleId = /appleId: '(\d*)'/u.exec(source)?.[1]
  const packageName = /packageName: '([a-z][a-z0-9_.]*)'/u.exec(source)?.[1]
  if (appleId === undefined || packageName === undefined) {
    throw new Error(
      "src/lib/store-listings.ts: no appStore.appleId or googlePlay.packageName written as `appleId: '…'` and `packageName: '…'`",
    )
  }
  return { appleId, packageName }
}

/**
 * VERSION FLOOR, for one bundle root: the floor's pieces in every build, and
 * in a production build the store link its screen opens and no Developer row.
 *
 * @param {{ root: string, target: string, platform: string,
 *   listing: { appleId: string, packageName: string },
 *   carriedIn: (needle: string) => string[] }} input `target` is the
 *   API target (api-base.mjs), `platform` the one the build was made for
 *   ('' for none), `carriedIn` the built files that hold a string
 * @returns {{ ok: boolean, label: string, fix: string }[]}
 */
export function versionFloorChecks({
  root,
  target,
  platform,
  listing,
  carriedIn,
}) {
  const checks = VERSION_FLOOR.map(([needle, what]) => ({
    ok: carriedIn(needle).length > 0,
    label: `${root}: the bundle carries ${what}`,
    fix: `No built file names "${needle}". Without it a binary that ships can never be asked to update. main.tsx installs the floor (sendAppVersion, installUpdateCheck) and NativeShell.tsx draws the screen.`,
  }))
  if (target !== 'production') return checks
  const binary =
    platform === 'android'
      ? 'the Android store binary'
      : platform === 'ios'
        ? 'the iOS store binary'
        : 'the store binary'
  const row = carriedIn(UPDATE_SCREEN_ROW)
  checks.push({
    ok: row.length === 0,
    label: `${root}: the store binary has no Developer row that shows the update screen`,
    fix: `Found "${UPDATE_SCREEN_ROW}" in ${row.join(', ')}. main.tsx registers the row behind VITE_PORTABLE_CONSOLE, which a production build folds away, with its import: something reaches it from outside that branch.`,
  })
  if (platform !== 'ios') {
    checks.push({
      ok:
        carriedIn(PLAY_LINK).length > 0 &&
        carriedIn(listing.packageName).length > 0,
      label: `${root}: ${binary} carries its Google Play link (${listing.packageName})`,
      fix: `No built file holds both ${PLAY_LINK} and ${listing.packageName}, so the update screen has no way to Google Play. It builds the link with googlePlayUrl() from STORE_LISTINGS (apps/mercurypitch/src/shell/update/update-link.ts).`,
    })
  }
  if (platform !== 'android') {
    if (listing.appleId === '') {
      checks.push({
        ok: true,
        label: `${root}: ${binary} has no App Store link to carry yet: appStore.appleId in src/lib/store-listings.ts is empty, so the iOS update screen says where to update, and the mobile workflow refuses a production dispatch until it is filled`,
        fix: '',
      })
    } else {
      checks.push({
        ok:
          carriedIn(APP_STORE_LINK).length > 0 &&
          carriedIn(listing.appleId).length > 0,
        label: `${root}: ${binary} carries its App Store link (Apple ID ${listing.appleId})`,
        fix: `No built file holds both ${APP_STORE_LINK} and ${listing.appleId}, so the update screen has no way to the App Store. It builds the link with appStoreUrl() from STORE_LISTINGS (apps/mercurypitch/src/shell/update/update-link.ts).`,
      })
    }
  }
  return checks
}

export function main(argv) {
  failures.length = 0
  const args = argv.slice(2)
  let distDir
  let androidAssetsDir
  let summaryFile

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--android-assets') {
      androidAssetsDir = args[i + 1]
      i += 1
    } else if (args[i] === '--summary') {
      summaryFile = args[i + 1] ?? ''
      i += 1
    } else if (distDir === undefined) {
      distDir = args[i]
    } else {
      console.error(`assert-bundle: unexpected argument ${args[i]}`)
      return 1
    }
  }

  if (
    distDir === undefined ||
    (androidAssetsDir !== undefined && androidAssetsDir === '') ||
    summaryFile === ''
  ) {
    console.error(
      'usage: node scripts/assert-bundle.mjs <distDir> [--android-assets <dir>] [--summary <file>]',
    )
    return 1
  }

  console.log(`assert-bundle: ${distDir}`)

  // WORKER -- what this build ASKED for, resolved the way vite.config.ts
  // resolved it: the same env files for mode production, the same process.
  let api
  try {
    api = resolveApiBase(readEnvFiles(APP_DIR, 'production'), process.env)
    console.log(
      `      API base requested: ${api.base === '' ? '(none)' : api.base} [${api.target}; ${api.source}]`,
    )
  } catch (error) {
    record(
      false,
      'the requested API base resolves',
      error instanceof Error ? error.message : String(error),
    )
  }
  // CONTENTS -- what this build carries, resolved the way vite.config.ts
  // resolved it: the table, and MERCURYPITCH_CONTENTS from the process.
  let contents
  if (api !== undefined) {
    try {
      contents = resolveContents(api, process.env)
    } catch (error) {
      record(
        false,
        'the requested contents resolve',
        error instanceof Error ? error.message : String(error),
      )
    }
  }
  if (contents !== undefined) {
    const line = shapeLine(api, contents)
    console.log(line)
    if (summaryFile !== undefined) {
      const checked = [distDir, androidAssetsDir].filter(
        (dir) => dir !== undefined,
      )
      appendFileSync(
        summaryFile,
        `- \`${line}\`, checked in ${checked.join(' and ')}\n`,
      )
    }
  }

  // LANGUAGES: what this build offers, resolved the way vite.config.ts
  // resolved it: the LOCALES row of the table, and the pseudo-language
  // beside the Developer screen, which the production worker never has.
  let languages
  if (contents !== undefined) {
    languages = shippedLocales(
      contents.contents,
      portableConsoleFor(api, readEnvFiles(APP_DIR, 'production')),
    )
    console.log(languagesLine(languages))
  }
  // The Language screen's phrases and the pseudo-language row's, read from
  // the source once, for the LANGUAGES checks of each root.
  const screenPhrases = languageScreenPhrases(REPO_DIR)
  // Cloud's messages, read from the source once: each Cloud surface is
  // filed under KARAOKE_IMPORT, so STAGE 2 holds it to Cloud's switch.
  const cloudCopy = cloudCopyCheck({
    surfaces: cloudSurfaces(REPO_DIR),
    pieces: markersBySwitch([...KARAOKE_STAGE_2, ...KARAOKE_STAGE_2_ANDROID]),
  })
  record(cloudCopy.ok, cloudCopy.label, cloudCopy.fix)

  const platform = nativePlatform()
  console.log(
    `      Native platform: ${platform === '' ? '(unset)' : platform} [${NATIVE_PLATFORM_ENV}]`,
  )

  // VERSION FLOOR: the listing the store links are built from, read once.
  let listing
  try {
    listing = storeListingFrom(
      readFileSync(join(REPO_DIR, 'src/lib/store-listings.ts'), 'utf8'),
    )
  } catch (error) {
    record(
      false,
      'the store listing reads',
      error instanceof Error ? error.message : String(error),
    )
  }

  // Every root gets every check. The Android copy is what `cap sync` left
  // behind, and a sync that did not overwrite the previous build leaves the
  // last bundle sitting there -- present, complete, and wrong.
  const roots = [
    ['dist', distDir],
    ...(androidAssetsDir === undefined
      ? []
      : [['android assets', androidAssetsDir]]),
  ]

  for (const [label, root] of roots) {
    const synced = label !== 'dist'

    // NOTICES: the licences of what this root ships (third-party-check.mjs).
    for (const check of noticesChecks(root, { synced })) {
      record(check.ok, `${label}: ${check.label}`, check.fix)
    }

    // PRESENT -- a file missing from only the Android copy means cap sync
    // did not copy it, which is a different fix from the build not
    // producing it.
    for (const file of VENDORED) {
      record(
        existsSync(join(root, file)),
        `${label}: ${file} is present`,
        `Run scripts/sync-ort-assets.mjs (the vite.config.ts plugin runs it for every build) and rebuild${synced ? ', then cap sync' : ''}.`,
      )
    }

    const assets = walk(join(root, 'assets'))
    record(
      assets.length > 0,
      `${label}: ${join(root, 'assets')} holds built files`,
      `${synced ? 'cap sync copied no bundle here' : 'The build produced no assets directory'}. Nothing below this line means anything until it does.`,
    )

    // USED
    record(
      assets.some((file) => contains(file, WASM_BASE)),
      `${label}: a built chunk names ${WASM_BASE}`,
      `No chunk references ${WASM_BASE}, so the engine will resolve its wasm base to the CDN fallback at runtime. Check that VITE_ONNX_WASM_BASE_URL is set in apps/mercurypitch/.env and that the build read it.`,
    )

    // TV STAGE -- the page, and the module script it names, under this root.
    const stagePage = join(root, 'stage.html')
    const stageMarkup = existsSync(stagePage)
      ? readFileSync(stagePage, 'utf8')
      : ''
    const stageScript =
      /<script\b[^>]*\bsrc="\.?\/?(assets\/[^"]+\.js)"/u.exec(
        stageMarkup,
      )?.[1] ?? null
    record(
      stageScript !== null && existsSync(join(root, stageScript)),
      `${label}: stage.html is present, with the script it loads`,
      `${stageMarkup === '' ? 'There is no stage.html' : `stage.html names no script that is there${stageScript === null ? '' : ` (${stageScript})`}`}. vite.config.ts builds it as the "stage" input in every build${synced ? ', and cap sync copies it' : ''}; without it a TV whose singer picks the stage only mirrors the phone.`,
    )

    // MANIFEST -- resolve the same globs against this bundle root that
    // sync-native-assets.mjs resolved against public/ and native-only/ on the
    // way in. An entry that matched four files there and none here is a
    // publicDir that was not copied; an entry that matches nothing in either
    // is a rename, and the staging step has already refused to build.
    const manifest = nativeAssetsFor(contents?.switches)
    const staged = resolveNativeAssetSources(
      { public: WEB_PUBLIC, native: NATIVE_ONLY_DIR },
      manifest,
    )
    const bundled = resolveNativeAssets(root, manifest)

    for (const entry of bundled.entries) {
      record(
        entry.files.length > 0,
        `${label}: ${entry.glob} resolves (${entry.files.length} file${entry.files.length === 1 ? '' : 's'})`,
        `Nothing in ${root} matches this manifest entry. ${entry.reason} ${
          synced
            ? 'cap sync did not copy the publicDir, or this is a stale bundle.'
            : 'Check that vite.config.ts still points publicDir at the staged directory scripts/sync-native-assets.mjs fills.'
        }`,
      )
    }

    for (const check of leftOutChecks({
      root,
      synced,
      switches: contents?.switches,
    })) {
      record(check.ok, `${label}: ${check.label}`, check.fix)
    }

    // Every file the manifest resolves to in its source trees has to be here
    // too. The per-entry check above passes on a partial copy; this one does
    // not.
    const absent = staged.files
      .map((file) => file.path)
      .filter((file) => !existsSync(join(root, file)))
    record(
      staged.files.length > 0 && absent.length === 0,
      `${label}: all ${staged.files.length} manifest files were copied`,
      staged.files.length === 0
        ? `The manifest resolved to no files at all under ${WEB_PUBLIC} or ${NATIVE_ONLY_DIR}. Either a source tree is missing from this checkout or every glob in native-assets.mjs is stale.`
        : `Missing here: ${absent.slice(0, 8).join(', ')}${absent.length > 8 ? ` (+${absent.length - 8} more)` : ''}. Rebuild${synced ? ', then cap sync' : ''}.`,
    )

    // EXAMPLES -- the songs a first launch with no network sings.
    const examplesFile = join(root, EXAMPLES_MANIFEST)
    /** @type {string[]} */
    let named = []
    try {
      const examples = JSON.parse(readFileSync(examplesFile, 'utf8'))
      named = examples.songs.flatMap((song) => [
        song.stems.vocal,
        song.stems.instrumental,
      ])
    } catch (error) {
      named = []
      record(
        false,
        `${label}: ${EXAMPLES_MANIFEST} is readable`,
        `${error instanceof Error ? error.message : String(error)}. The Karaoke room seeds its example songs from this file.`,
      )
    }
    const wrong = named.flatMap((url) => {
      const path = String(url).replace(/^\//u, '')
      const pin = KARAOKE_EXAMPLE_PINS.find(
        (candidate) => candidate.path === path,
      )
      const file = join(root, path)
      if (pin === undefined) return [`${path} (no pin)`]
      if (!existsSync(file)) return [`${path} (missing)`]
      const bytes = readFileSync(file)
      const hash = createHash('sha256').update(bytes).digest('hex')
      return bytes.byteLength === pin.bytes && hash === pin.sha256
        ? []
        : [`${path} (${bytes.byteLength} bytes, sha256 ${hash.slice(0, 12)})`]
    })
    record(
      named.length > 0 && wrong.length === 0,
      `${label}: the ${named.length} example stems the Karaoke room names are here, as pinned`,
      named.length === 0
        ? `${EXAMPLES_MANIFEST} names no stems.`
        : `Wrong or missing: ${wrong.join(', ')}. The build stages them from native-only/ after scripts/fetch-karaoke-examples.mjs verified them${synced ? '; cap sync did not copy them, or this is a stale bundle' : ''}.`,
    )

    const manifestBytes = totalBytes(root, bundled.files)
    console.log(
      `      manifest tier: ${bundled.files.length} files, ${manifestBytes} bytes (${(manifestBytes / 1024 / 1024).toFixed(2)} MiB)`,
    )
    if (!synced) {
      for (const entry of bundled.entries) {
        console.log(
          `        ${String(totalBytes(root, entry.files)).padStart(9)} B  ${entry.glob}`,
        )
      }
    }

    // WORKER -- the requested base is in the JS, and no other known one is.
    if (api !== undefined) {
      const chunks = assets.filter((file) => file.endsWith('.js'))
      const named = (needle) => chunks.some((file) => contains(file, needle))
      if (api.base === '') {
        console.log(
          `warn  ${label}: no API base compiled in -- a local-only build, sign-in and sync are off (apps/mercurypitch/.env names the dev worker; see .env.example)`,
        )
      } else {
        record(
          named(api.base),
          `${label}: the built JS names the requested API base ${api.base}`,
          `No chunk carries ${api.base}, so auth-service throws "VITE_API_BASE_URL is not configured" on the phone. Check that vite.config.ts still compiles api-base.mjs's answer in through \`define\`${synced ? ', or this is a stale bundle cap sync did not overwrite' : ''}.`,
        )
      }
      const others = Object.values(API_BASES).filter(
        (base) => base !== api.base && named(base),
      )
      record(
        others.length === 0,
        `${label}: no other db-worker is compiled in`,
        `Found ${others.join(', ')} beside the requested ${api.base === '' ? '(none)' : api.base}. A test build must not carry the production worker, and a store build must not carry the dev one${synced ? '; or this is a stale bundle' : ''}.`,
      )
    }

    // UNSOLD
    const selling = []
    for (const file of assets) {
      for (const [needle, what] of FORBIDDEN) {
        if (contains(file, needle))
          selling.push(`${needle} (${what}) in ${file}`)
      }
    }
    record(
      selling.length === 0,
      `${label}: no built file offers a way to pay`,
      `Found ${selling.join('; ')}. Something reaches a paid surface from a path CAN_TAKE_PAYMENT does not guard (src/lib/native-build.ts)${synced ? ', or this is a stale bundle cap sync did not overwrite' : ''}. A store binary that carries a payment page, its link or its prose is rejected, not warned.`,
    )

    // NATIVE
    const webSettings = []
    for (const file of assets) {
      for (const [needle, what] of WEB_SETTINGS) {
        if (contains(file, needle))
          webSettings.push(`${needle} (${what}) in ${file}`)
      }
    }
    record(
      webSettings.length === 0,
      `${label}: the web Settings panel is not in the bundle`,
      `Found ${webSettings.join('; ')}. Something imports the web SettingsPanel without the IS_NATIVE_BUILD fold (src/App.tsx) or reaches it from the shell${synced ? ', or this is a stale bundle cap sync did not overwrite' : ''}. The native Settings is apps/mercurypitch/src/shell/settings.`,
    )

    // STAGE 2 -- decided from the same answers as WORKER and CONTENTS, so
    // it can only be asked once both resolved. Each file is read once.
    if (contents !== undefined) {
      const bytes = new Map()
      const bytesOf = (file) => {
        if (!bytes.has(file)) bytes.set(file, readFileSync(file))
        return bytes.get(file)
      }
      // A row turned off makes a shape that is not the store build, from
      // whichever column it started: its checks say "this build".
      const shape =
        contents.off.length === 0
          ? contents.contents
          : `${contents.contents} less ${contents.off.join(', ')}`
      const carriedIn = (needle) =>
        assets.filter((file) =>
          needle instanceof RegExp
            ? needle.test(file.replace(/\\/gu, '/'))
            : bytesOf(file).includes(needle),
        )
      const checks = switchChecks({
        root: label,
        contents: shape,
        switches: contents.switches,
        platform,
        synced,
        carriedIn,
      })
      for (const check of checks) record(check.ok, check.label, check.fix)
      // CLOUD OFF and LANGUAGES: the strings are read once, and only
      // from the .js and .mjs files under assets/. A word in the bundle's
      // HTML, CSS or JSON is not read.
      let strings
      const literals = () => {
        strings ??= assets
          .filter((file) => /\.m?js$/u.test(file))
          .flatMap((file) =>
            bundleLiterals(bytesOf(file).toString('utf8')).map((literal) => ({
              file: file
                .replace(/\\/gu, '/')
                .replace(/^.*\/assets\//u, 'assets/'),
              literal,
            })),
          )
        return strings
      }
      for (const check of cloudOffChecks({
        root: label,
        contents: shape,
        switches: contents.switches,
        carriedIn,
        literals,
      })) {
        record(check.ok, check.label, check.fix)
      }
      // LANGUAGES: the catalogs and the pseudo-language the strings name,
      // held to the languages the build offers (bundle-languages.mjs).
      for (const check of languagesChecks({
        root: label,
        contents: shape,
        languages,
        storeLanguages: LOCALES.store,
        literals,
      })) {
        record(check.ok, check.label, check.fix)
      }
      // LANGUAGES: the Language screen and the pseudo-language's row, in a
      // build exactly as its languages say (bundle-languages.mjs).
      for (const check of languageScreenChecks({
        root: label,
        contents: shape,
        languages,
        literals,
        phrases: screenPhrases,
      })) {
        record(check.ok, check.label, check.fix)
      }
    }

    const webSignIn = []
    for (const file of assets) {
      for (const [needle, what] of WEB_SIGN_IN) {
        if (contains(file, needle))
          webSignIn.push(`${needle} (${what}) in ${file}`)
      }
    }
    record(
      webSignIn.length === 0,
      `${label}: the web sign-in dialog is not in the bundle`,
      `Found ${webSignIn.join('; ')}. Something renders the web AuthModal without the IS_NATIVE_BUILD fold (src/App.tsx) or reaches it from the shell${synced ? ', or this is a stale bundle cap sync did not overwrite' : ''}. The native way in is the shell's sign-in sheet; openAuthModal routes to it.`,
    )

    const webCards = []
    for (const file of assets) {
      for (const [needle, what] of WEB_CARDS) {
        if (contains(file, needle))
          webCards.push(`${needle} (${what}) in ${file}`)
      }
    }
    record(
      webCards.length === 0,
      `${label}: the website's result cards and list of keys are not in the bundle`,
      `Found ${webCards.join('; ')}. Something draws them without the IS_NATIVE_BUILD fold (src/App.tsx)${synced ? ', or this is a stale bundle cap sync did not overwrite' : ''}. A take has its own sheet in the Sing room.`,
    )

    // OFFER
    const launchOffer = []
    for (const file of assets) {
      for (const [needle, what] of LAUNCH_OFFER) {
        if (contains(file, needle))
          launchOffer.push(`${needle} (${what}) in ${file}`)
      }
    }
    record(
      launchOffer.length === 0,
      `${label}: the launch offer is not in the bundle`,
      `Found ${launchOffer.join('; ')}. Something reaches the launch gift or the offer from a path the IS_NATIVE_BUILD fold does not guard, or one of its modules is missing from LAUNCH_OFFER in vite.config.ts${synced ? ', or this is a stale bundle cap sync did not overwrite' : ''}. The offer is the web's; its bonus rides on Stripe Checkout.`,
    )

    // PLAN
    const planWords = []
    for (const file of assets) {
      for (const [needle, what] of PLAN_WORDS) {
        if (contains(file, needle))
          planWords.push(`${needle} (${what}) in ${file}`)
      }
    }
    record(
      planWords.length === 0,
      `${label}: the plan is not in the bundle`,
      `Found ${planWords.join('; ')}. Something reaches the plan from a path the IS_NATIVE_BUILD fold does not guard (src/App.tsx, src/components/GuideSelection.tsx), or imports one of its modules statically${synced ? ', or this is a stale bundle cap sync did not overwrite' : ''}. The plan is the web's.`,
    )

    // SONG PAGES
    const songPages = songPagesCheck({
      root: label,
      synced,
      carriedIn: (needle) => assets.filter((file) => contains(file, needle)),
    })
    record(songPages.ok, songPages.label, songPages.fix)

    // VERSION FLOOR -- in the chunks, where the app's code is.
    if (api !== undefined && listing !== undefined) {
      const chunks = assets.filter((file) => /\.m?js$/u.test(file))
      for (const check of versionFloorChecks({
        root: label,
        target: api.target,
        platform,
        listing,
        carriedIn: (needle) => chunks.filter((file) => contains(file, needle)),
      })) {
        record(check.ok, check.label, check.fix)
      }
    }
  }

  if (failures.length > 0) {
    console.error(`\nassert-bundle: ${failures.length} check(s) failed.`)
    for (const failure of failures) console.error(`  - ${failure}`)
    return 1
  }

  console.log('\nassert-bundle: every check passed.')
  return 0
}

/**
 * Whether node was given this file to run, and not a module that imports it
 * (assert-bundle.test.mjs). Both sides are compared as real paths, so a
 * symlinked folder or a space in a folder's name still runs the checks: a
 * comparison that missed would exit 0 having checked nothing, and pass any
 * bundle. With no script given to node, this is not it.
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
