import { assertPurchaseBuildSafe } from '@irchiinnuss/purchase-kit'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import solid from 'vite-plugin-solid'
import { i18nChunk, i18nLanguages, offersLanguageChoice, } from '../../scripts/vite-i18n-languages.mjs'
// @ts-expect-error -- the same kind of plain .mjs helper, shared with
// scripts/assert-bundle.mjs, which must stay dependency-free.
import { portableConsoleFor, readEnvFiles, resolveApiBase, resolveUvrOrigin, } from './api-base.mjs'
// @ts-expect-error -- a plain .mjs helper with no types, like api-base.mjs:
// the suite imports it too (src/native-font-aliases.test.ts).
import { nativeFontAliases } from './native-font-aliases.mjs'
import { foldPremiumAssets } from './premium-asset-fold'
// @ts-expect-error -- a plain .mjs helper with no types, on purpose: it runs
// under bare node for a one-off sync as well as inside this config.
import { NATIVE_PUBLIC_DIR, pitchEngineBytes, syncNativeAssets, } from './scripts/sync-native-assets.mjs'
// @ts-expect-error -- a plain .mjs helper with no types, like api-base.mjs:
// scripts/assert-bundle.mjs checks what it writes (third-party-check.mjs).
import { thirdPartyNotices } from './scripts/third-party-notices.mjs'
// @ts-expect-error -- a plain .mjs helper with no types, like api-base.mjs:
// scripts/assert-bundle.mjs reads the same table.
import { completeLocales, languagesLine, resolveContents, shapeLine, shippedLocales, SWITCHES, } from './store-contents.mjs'

// The same resolution the root config does, for the same constant. `@`
// resolves to the root `src`, so the code reading __COMMIT_SHA__ is literally
// the web app's -- and a constant that one build defines and the other does
// not is not a missing feature, it is a ReferenceError on the phone.
let commitSha = 'unknown'
try {
  const { execSync } = await import('node:child_process')
  commitSha = execSync('git rev-parse --short HEAD', {
    stdio: ['ignore', 'pipe', 'ignore'],
  })
    .toString()
    .trim()
} catch {
  const envSha = [
    process.env.VITE_COMMIT_SHA,
    process.env.GITHUB_SHA,
    process.env.COMMIT_SHA,
  ].find((value): value is string => value !== undefined && value !== '')
  if (envSha !== undefined) commitSha = envSha.substring(0, 7)
}

// Mercury Pitch native — build config.
//
// This app owns almost no source. `@` resolves to the repository's own
// `src/`, so every screen, store and library the native shell renders is the
// SAME file the web app ships, not a copy. Owner answer 1 forbids
// copy-paste; this alias is how that is enforced rather than promised.
// Anything under `apps/mercurypitch/src/` is native-only wiring, and it
// should stay small enough to read in one sitting.
const ROOT_SRC = resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../../src',
)

/**
 * What this app calls itself, and where its two build switches live.
 *
 * The names are prefixed and must stay that way. Beside Cue's are
 * `VITE_BESIDE_CUE_*`; sharing one name would let one app's distribution
 * variable decide the other app's build, which is the failure the shared
 * policy exists to make impossible.
 */
const PURCHASE_POLICY = {
  appName: 'Mercury Pitch',
  distributionEnv: 'VITE_MERCURYPITCH_DISTRIBUTION',
  platformEnv: 'VITE_MERCURYPITCH_NATIVE_PLATFORM',
} as const

/**
 * The Karaoke room's Stage 2 (plan S8): the modules only a build that imports
 * songs uses. Every reference to them from the rest of the app is a plain
 * conditional on KARAOKE_IMPORT (src/lib/native-build.ts), which a store
 * build folds away; declared free of side effects here, a module nothing
 * uses is then dropped whole. Without this the import queue's module-level
 * signals, which read storage as they are made, would keep it in the store
 * build. `assert-bundle.mjs` STAGE 2 checks the result on every build, so a
 * module missing from this list is a red check rather than a quiet leak.
 */
const KARAOKE_STAGE_2 = [
  '/src/features/karaoke-room/CloudOffer.tsx',
  '/src/features/karaoke-room/cloud-offer-store.ts',
  '/src/features/karaoke-room/import-gate.ts',
  '/src/features/karaoke-room/KaraokeImport.tsx',
  '/src/features/karaoke-room/KaraokeLibraryImports.tsx',
  '/src/features/karaoke-room/karaoke-import-checks.ts',
  '/src/features/karaoke-room/karaoke-import-queue.ts',
  '/src/features/karaoke-room/karaoke-review-access.ts',
  '/src/features/karaoke-room/karaoke-songs.ts',
  '/src/features/karaoke-room/phone-plan.ts',
  '/apps/mercurypitch/src/shell/karaoke-subscription.ts',
  '/apps/mercurypitch/src/shell/subscription-timing.ts',
  '/apps/mercurypitch/src/shell/settings/CloudGroup.tsx',
  '/apps/mercurypitch/src/shell/settings/cloud-manage.ts',
  '/apps/mercurypitch/src/shell/settings/DeleteAccountCloud.tsx',
  '/apps/mercurypitch/src/shell/settings/KaraokeReviewAccess.tsx',
  '/apps/mercurypitch/src/shell/settings/KaraokeSongsGroups.tsx',
  // Not the songs a phone holds, counted and removed in Storage
  // (karaoke-imported-songs.ts, StorageImportedSongs.tsx and their words):
  // every native build keeps those for songs a build with Cloud made. The
  // owner decided that such songs keep their Remove and their place in
  // Storage in a build without Cloud.
  // The native onboarding rides the same switch (NATIVE_ONBOARDING, in
  // src/lib/native-build.ts): its layer's state and its flag, which the
  // shell imports statically.
  '/apps/mercurypitch/src/onboarding/onboarding-layer.ts',
  '/apps/mercurypitch/src/onboarding/onboarding-flag.ts',
  // Leagues on the phone ride the same switch too (NATIVE_LEAGUES): the
  // league the More sheet's row names, which the sheet and the shell import
  // statically and which reads storage as it is made.
  '/apps/mercurypitch/src/shell/leagues/league-store.ts',
  '/apps/mercurypitch/src/shell/legend/legend-store.ts',
  // And Community (NATIVE_COMMUNITY): the counts the More sheet's row says,
  // which the sheet and the shell import statically, read from storage as
  // the module is made, and the row's words, which only the row reads.
  '/apps/mercurypitch/src/shell/community/community-store.ts',
  '/apps/mercurypitch/src/shell/more-community.messages.ts',
  // And the party on a TV (PARTY_HOST): the words of its row in the Karaoke
  // room's options and of its screen's title, which the shell imports
  // statically.
  '/apps/mercurypitch/src/shell/party/party-way.messages.ts',
]

/**
 * Cloud's messages are on the list by name: a `<surface>.cloud.messages.ts`
 * module holds copy only a build with Cloud says, and when nothing reads it
 * it drops whole, with the loaders of its catalogs in every language.
 * `assert-bundle.mjs` checks that each such surface is filed under
 * KARAOKE_IMPORT, so STAGE 2 proves it gone from a build without Cloud.
 */
const CLOUD_MESSAGES = /\.cloud\.messages\.ts$/u

function isKaraokeStage2(id: string): boolean {
  const path = id.replace(/\?.*$/u, '').replace(/\\/gu, '/')
  return (
    CLOUD_MESSAGES.test(path) ||
    KARAOKE_STAGE_2.some((module) => path.endsWith(module))
  )
}

/**
 * The floating developer console: its panel and the switch that shows it. A
 * test build's, like the portable console, so main.tsx arms it only behind
 * VITE_PORTABLE_CONSOLE, which a store build folds away. The rest of the app
 * reaches these modules only from the web SettingsPanel, and App.tsx folds
 * that out of this build too, but a folded import still runs the module it
 * names: the switch is a persisted signal, made as its module loads, and it
 * kept its storage key in the store binary. Declared free of side effects
 * here, a module nothing uses is dropped whole, as with KARAOKE_STAGE_2.
 * `assert-no-portable-console.mjs --store-binary` checks the store build.
 */
const FLOATING_CONSOLE = [
  '/src/components/FloatingConsole.tsx',
  '/src/stores/developer-console-store.ts',
]

function isFloatingConsole(id: string): boolean {
  const path = id.replace(/\?.*$/u, '').replace(/\\/gu, '/')
  return FLOATING_CONSOLE.some((module) => path.endsWith(module))
}

/**
 * The launch offer, which is the web's (owner, 9 Oct): the gift's store, with
 * its claim toasts, and the offer's words and storage. Every reference this
 * bundle can reach is a plain conditional on IS_NATIVE_BUILD
 * (VerifyEmailBanner, HeaderAccount), or a lazy import folded behind
 * CAN_TAKE_PAYMENT; the stores' module-level signals would still keep them
 * here, so they are declared free of side effects and a module nothing uses
 * is dropped whole, as with KARAOKE_STAGE_2. `assert-bundle.mjs` OFFER checks
 * every native build.
 */
const LAUNCH_OFFER = [
  '/src/stores/launch-gift-store.ts',
  '/src/lib/launch-offer.ts',
]

function isLaunchOffer(id: string): boolean {
  const path = id.replace(/\?.*$/u, '').replace(/\\/gu, '/')
  return LAUNCH_OFFER.some((module) => path.endsWith(module))
}

/**
 * The browsers this bundle's CSS is written for: the iOS floor, and nothing
 * else.
 *
 * The app runs on iOS 16 and up (IPHONEOS_DEPLOYMENT_TARGET 16.0 in
 * ios/App/App.xcodeproj/project.pbxproj, `.iOS(.v16)` in
 * ios/App/CapApp-SPM/Package.swift). Before Safari 18, WebKit honours only
 * `-webkit-backdrop-filter`, and every WebKit honours only
 * `-webkit-user-select`, so a stylesheet that says them unprefixed draws no
 * glass blur on iOS 16 and 17 and selects text it was told not to. Without a
 * CSS target this build adds no prefixes at all (the web build's Lightning
 * CSS has its own Safari targets and does). With this one, esbuild adds them
 * as it minifies. Measured 17 Oct 2026 against the build without it, the
 * test build gained 83 `-webkit-backdrop-filter` and 29
 * `-webkit-user-select: none`, the store build 83 and 25, and nothing else
 * changed: after it, every rule with either property also has the prefixed
 * one. The owner accepted the blur's GPU cost on those phones (17 Oct).
 *
 * Chrome and Android are left out on purpose. Their WebView updates through
 * the Play Store whatever the device (minSdk 29), and naming an old Chrome
 * here rewrites CSS that already works there: measured the same day,
 * `chrome74` lowered `inset` into four properties in 198 rules, and
 * `chrome60` rewrote 1,556 colours and shadows.
 *
 * Three places name the iOS floor and none reads another: this list, the
 * pbxproj and Package.swift. Raise them together;
 * src/native-css-target.test.ts fails when they disagree.
 */
const NATIVE_CSS_TARGET = ['safari16', 'ios16']

export default defineConfig(({ mode, command }) => {
  // Fail before producing a bundle, not after shipping one. The Cloud
  // subscription sells through RevenueCat wherever the build carries its
  // platform's key (src/infrastructure/purchases-setup.ts), so a store build
  // without that key, or with a Test Store one, stops here.
  //
  // process.env last: CI exports these directly and must win over a stray
  // .env.local on whoever's machine ran the build.
  if (command === 'build') {
    assertPurchaseBuildSafe(
      PURCHASE_POLICY,
      {
        ...loadEnv(mode, fileURLToPath(new URL('.', import.meta.url))),
        ...process.env,
      },
      (process.env.GITHUB_REF ?? '').startsWith('refs/tags/mp-v'),
    )
  }

  // Which db-worker the bundle talks to: the dev one unless the process says
  // MERCURYPITCH_API_TARGET=production on purpose (api-base.mjs says why).
  // Compiled in through `define` so the switch wins over the env files, and
  // printed on every build so a log answers the question without the binary.
  const env = readEnvFiles(
    fileURLToPath(new URL('.', import.meta.url)),
    mode,
  ) as Record<string, string>
  const api = resolveApiBase(env, process.env) as {
    base: string
    target: string
    source: string
  }
  // Where the Karaoke room's songs are separated: the web host that goes
  // with the worker (api-base.mjs).
  const uvrOrigin = resolveUvrOrigin(api, process.env) as string
  // What the build carries: one row of store-contents.mjs per switch, the
  // store column unless the process asks for all, less any rows it turns
  // off (MERCURYPITCH_OFF), and on the production worker the store column
  // whatever it asks (that module says why).
  const contents = resolveContents(api, process.env) as {
    contents: string
    switches: Record<string, boolean>
    off: string[]
  }
  // The portable console and the Developer screen: what the env says (the
  // committed .env turns them on), and never on the production worker.
  const portableConsole = portableConsoleFor(api, env) as boolean
  // The languages the build offers: its column of the LOCALES row, and the
  // pseudo-language beside the Developer screen, which previews it.
  const locales = shippedLocales(
    contents.contents,
    portableConsole,
  ) as readonly string[]
  if (command === 'build') {
    console.log(
      `[mercurypitch] API base compiled in: ${api.base === '' ? '(none: a local-only build, sign-in is off)' : api.base} [${api.target}; ${api.source}]`,
    )
    console.log(shapeLine(api, contents) as string)
    console.log(
      `[mercurypitch] Songs separated on ${uvrOrigin === '' ? '(no host: this build cannot separate)' : uvrOrigin}`,
    )
    console.log(
      `[mercurypitch] Portable console and Developer screen: ${portableConsole ? 'in (not a store binary)' : 'out'}`,
    )
    console.log(languagesLine(locales) as string)
  }

  return {
    // Generated, never authored: scripts/sync-native-assets.mjs wipes and
    // refills it from the repository's public/ tree on every build and every
    // dev server. Vite's default (`<root>/public`) would be a directory that
    // looks hand-maintained and is not.
    publicDir: NATIVE_PUBLIC_DIR,

    // NOT './'. Beside Cue uses a relative base, and that was reviewed and
    // rejected here (implementation plan §3.0, decision 8, 2026-09-10):
    // Capacitor serves `webDir` at the origin root on both platforms, so '/'
    // is correct and a relative base only buys ambiguity for the router.
    base: '/',

    plugins: [
      // A translation in a language the build does not offer is left out, its
      // words and the way to them: the store build carries the store column's
      // languages and no other (scripts/vite-i18n-languages.mjs,
      // assert-bundle.mjs LANGUAGES).
      i18nLanguages(),
      solid(),
      {
        // The engine's own script names this file by address, and Vite copies
        // what is named so. The app has it already (the alias below).
        name: 'mercurypitch:one-plain-engine',
        generateBundle(_options, bundle) {
          for (const file in bundle)
            if (/^assets\/ort-wasm-simd-threaded-[\w-]+\.wasm$/u.test(file))
              delete bundle[file]
        },
      },
      // The licences of what this bundle ships: dist/third-party-notices.json.
      thirdPartyNotices(),
      {
        // Fill the staged publicDir before anything is bundled: the wasm
        // runtime, the SwiftF0 model, and the manifest tier of public/
        // pictures (native-assets.mjs). This was an npm `prebuild` hook and
        // that was wrong: `pnpm exec vite build` -- how CI builds, to avoid
        // repeating tsc -- does not run lifecycle scripts, so the hook
        // silently did nothing and the bundle shipped without the assets it
        // is supposed to carry. A plugin runs for every build and every dev
        // server, however each was started.
        //
        // `configResolved`, NOT `buildStart`/`configureServer`. Measured
        // 2026-09-11: the dev server takes ONE snapshot of publicDir's file
        // names before any `configureServer` hook runs, and only serves a
        // path that is in it (`initPublicFiles`). Filling the directory from
        // that hook therefore produced a dev server that answered
        // /legends/mid/adele.webp with index.html -- the SPA fallback, 200,
        // 2 KB of HTML where a picture should be. `configResolved` runs at
        // the end of resolveConfig, which is before both the snapshot and the
        // build, so one hook covers `vite`, `vite build` and `vite preview`.
        //
        // Awaited: Vite awaits every configResolved hook before it goes on,
        // and the staging now starts by making sure the Karaoke room's
        // example stems are here and exactly the pinned files
        // (scripts/fetch-karaoke-examples.mjs), which may mean a download.
        name: 'mercurypitch:sync-native-assets',
        async configResolved() {
          await syncNativeAssets({ switches: contents.switches })
        },
      },
      // Each premium picture, voice and font, out of a build without the
      // switch that shows it (premium-asset-fold.ts says why).
      foldPremiumAssets(contents.switches),
    ],

    css: {
      // The bundled fonts under the names the shared stacks ask for:
      // 'Inter', not fontsource's 'Inter Variable' (native-font-aliases.mjs).
      postcss: {
        plugins: [nativeFontAliases()],
      },
    },

    resolve: {
      alias: {
        '@': ROOT_SRC,
        // Already in the app, where sync-ort-assets.mjs puts it: an import by
        // address adds a second copy, 13 MB.
        'onnxruntime-web/ort-wasm-simd-threaded.wasm?url': fileURLToPath(
          new URL('./src/vendored-engine-url.ts', import.meta.url),
        ),
      },
      // The root app, this shell and the workspace packages must agree on one
      // copy of Solid, or reactivity silently stops crossing the boundary.
      dedupe: ['solid-js'],
    },

    define: {
      // Vite replaces a bare `process` with nothing at all, so a dependency
      // that reads `process.env.NODE_ENV` at module scope throws on the phone
      // -- the same class of failure as an unreplaced `__SW_ENABLED__`, and
      // just as invisible until the module happens to be evaluated. The root
      // config has defined this since before the native app existed; parity
      // is the fix, and `src/define-parity.test.ts` is what keeps it.
      'process.env': {},

      // Every constant the ROOT config defines must be defined here too. `@`
      // aliases to that same source tree, so any module reachable from this
      // entry can read one; Vite replaces only what it is told about, and an
      // unreplaced `__SW_ENABLED__` is a bare identifier that throws the moment
      // its module is evaluated. `src/lib/pwa-service-worker.ts` really is in
      // this graph -- main.tsx never CALLS registerServiceWorker, but something
      // it imports imports the module, and a define is about the module being
      // evaluated, not the function being called.
      __COMMIT_SHA__: JSON.stringify(commitSha),
      // Always false. The store is this app's update channel; a service worker
      // inside a signed binary would be a second one, serving code review never
      // saw. `registerServiceWorker` is not called from main.tsx either -- this
      // is the belt to that brace.
      __SW_ENABLED__: JSON.stringify(false),

      // The native build is a distinct target from the web build, and code
      // that must not run inside a WebView keys off this rather than
      // sniffing the user agent.
      __NATIVE_BUILD__: JSON.stringify(true),
      // What the pitch engine adds to the app, for the Storage screen.
      __PITCH_ENGINE_BYTES__: JSON.stringify(pitchEngineBytes()),

      // The resolved worker, over whatever the env files said: this is how
      // the production switch outranks the dev default in `.env`.
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(api.base),
      // Same move for the console the committed `.env` turns on: a store
      // build compiles it out, and the Developer screen with it, whatever
      // the env files or the process said. Every gate reads it as a plain
      // `=== 'true'`, so the branch folds and the dynamic imports go with it.
      'import.meta.env.VITE_PORTABLE_CONSOLE': JSON.stringify(
        portableConsole ? 'true' : 'false',
      ),
      // Each row of store-contents.mjs as a define of its own
      // (`__KARAOKE_IMPORT__`, `__NATIVE_COMMUNITY__`, ...), read only in
      // src/lib/native-build.ts, and the host that separates the Karaoke
      // room's songs, which goes with the worker above (api-base.mjs).
      ...Object.fromEntries(
        (SWITCHES as readonly { name: string }[]).map(({ name }) => [
          `__${name}__`,
          JSON.stringify(contents.switches[name] === true),
        ]),
      ),
      // A test build of the store contents, which says so beside its version
      // number (src/shell/settings/device-facts.ts). Never the store binary:
      // the word folds out of it (scripts/assert-no-portable-console.mjs).
      __STORE_TEST_BUILD__: JSON.stringify(
        contents.contents === 'store' && api.target !== 'production',
      ),
      __UVR_ORIGIN__: JSON.stringify(uvrOrigin),
      // The languages the build offers (src/lib/i18n/locale.ts), as above.
      __SHIPPED_LOCALES__: JSON.stringify(locales),
      // Those of them that are complete, the store column's in every build:
      // the only ones "Match this phone" follows a device into.
      __COMPLETE_LOCALES__: JSON.stringify(completeLocales()),
      // Whether there is a language to choose: more than one besides the
      // pseudo-language. The Language screen, its Settings row and its push
      // fold on it, so a build that offers English alone, as the store
      // binary does today, carries none of them (assert-bundle.mjs
      // LANGUAGES).
      __LANGUAGE_CHOICE__: JSON.stringify(offersLanguageChoice(locales)),
      // Always null: what each page of the website offers. This app has one
      // page and its own way to a language (src/shell/app-language.ts).
      __PAGE_LANGUAGES__: JSON.stringify(null),
      // Always "0". The web build's Glassworks listing switch
      // (tools/glassworks-listing.ts) decides whether Home and its tour offer
      // the museum; this app renders neither, and the museum ships in Beside
      // Cue, not here.
      'import.meta.env.VITE_GLASSWORKS_LISTED': JSON.stringify('0'),
      // Always "0". The web build's draft-lessons switch
      // (tools/draft-lessons.ts) is the default of a lesson page no worker
      // served: whether a Find Your Pitch lesson waiting on a sign-off is
      // linked there. This app ships no lesson page, so every draft reads as
      // a planned lesson here.
      'import.meta.env.VITE_DRAFT_LESSONS': JSON.stringify('0'),
      // Always "0". The web build's experimental-features switch
      // (tools/experimental-features.ts) is the default of a feature still
      // being built. A store build keeps the shape it was reviewed with: the
      // shell has no door to one, and this app never asks the db-worker for
      // the owner's runtime switches, so a feature on here could not be
      // switched off. Studio, on in every web build
      // (src/lib/experimental-feature-defaults.ts), stays off here too: the
      // store leaves that list out of a native build
      // (src/stores/experimental-features-store.ts).
      'import.meta.env.VITE_EXPERIMENTAL_FEATURES': JSON.stringify('0'),
      __APP_CHANNEL__: JSON.stringify(
        (process.env.GITHUB_REF ?? '').startsWith('refs/tags/')
          ? 'release'
          : mode === 'production'
            ? 'ci'
            : 'dev',
      ),
    },

    build: {
      target: 'es2022',
      // The CSS is written for the oldest WebView this app runs in, not for
      // whatever the JS target implies: NATIVE_CSS_TARGET, above.
      cssTarget: NATIVE_CSS_TARGET,
      rollupOptions: {
        // The app's one document, and the TV stage's. The web build emits
        // an entry page per SEO route; none of them belong in a bundle that
        // ships inside an app, and a second document of the app is also a
        // second AudioContext waiting to happen. The stage is not that: a
        // page with no audio, no plugins and no storage, which a web view of
        // its own shows on a connected TV once the singer picks the stage
        // for it (stage.html, src/stage/main.ts, ios/App/App/LyricsWindow/
        // TVStage.swift). Every build asks what a connected TV shows, the
        // store build included (src/shell/tv/tv-choice.ts), so every build
        // carries the page; without it the stage could be picked and the TV
        // would only mirror. assert-bundle.mjs checks it is there.
        input: {
          index: resolve(
            fileURLToPath(new URL('.', import.meta.url)),
            'index.html',
          ),
          stage: resolve(
            fileURLToPath(new URL('.', import.meta.url)),
            'stage.html',
          ),
        },
        treeshake: {
          // A Karaoke Stage 2, floating console or launch offer module that
          // nothing uses is dropped whole, its module-level state included
          // (KARAOKE_STAGE_2, FLOATING_CONSOLE and LAUNCH_OFFER, above).
          moduleSideEffects: (id) =>
            !isKaraokeStage2(id) &&
            !isFloatingConsole(id) &&
            !isLaunchOffer(id),
        },
        output: {
          // Every translation catalog of one language in one chunk,
          // `i18n-<lang>`, so a language loads once and registers every
          // catalog it has. Every other module is left where Rollup puts
          // it: this answers nothing for them.
          manualChunks: i18nChunk,
          // And nothing goes with the catalogs. Otherwise Rollup files every
          // static dependency of a named module that has no name of its
          // own into that module's chunk: copy.ts and the Solid runtime
          // moved into `i18n-es`, and the entry chunk then imported the
          // language's chunk statically, so every launch loaded Spanish.
          // Rollup 5 makes this the default; until then it is an option.
          onlyExplicitManualChunks: true,
        },
      },
    },

    // The pitch stream's detector worker imports the detector, which Rollup
    // splits into its own chunk — and Vite's default `iife` worker format
    // cannot express a code-split build. `audioWorklet.addModule` loads its
    // file as a module regardless, so ES is the only format serving both.
    // Every WebView above our minimum handles module workers.
    worker: {
      format: 'es',
    },

    optimizeDeps: {
      // Same reason as the root app: onnxruntime-web is reached only from the
      // detector worker, the first time a microphone starts. If Vite discovers
      // it late it re-bundles and RELOADS the page — so the tap that starts
      // the mic would be answered by a fresh document, with no error shown.
      exclude: ['onnxruntime-web'],
    },
  }
})
