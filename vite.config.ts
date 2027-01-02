import ssl from '@vitejs/plugin-basic-ssl'
import { appendFileSync, copyFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { visualizer } from 'rollup-plugin-visualizer'
import typegpuPlugin from 'unplugin-typegpu/vite'
import type { ResolvedConfig } from 'vite'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { qrcode } from 'vite-plugin-qrcode'
import solidPlugin from 'vite-plugin-solid'
import { i18nChunk, i18nLanguages, offersLanguageChoice, } from './scripts/vite-i18n-languages.mjs'
import { VOICE_CARE } from './src/features/lessons/kit/voice-care'
import { ENTRY_PAGES } from './src/seo/entry-pages'
import { legacyCssFallbacksPlugin } from './tools/css-legacy-fallbacks'
import { devLogRelayPlugin } from './tools/dev-log-relay'
import { DRAFT_LESSONS_ENV, isDraftLessonsShown, lessonInputs, lessonPaths, lessonStatesPlugin, liveByDefault, } from './tools/draft-lessons'
import { EXPERIMENTAL_FEATURES_ENV, experimentalFeaturesPlugin, isExperimentalFeaturesOn, unlistedExperimentSlugs, } from './tools/experimental-features'
import { fontAliasesPlugin } from './tools/font-aliases'
import { writeEntryPages } from './tools/generate-entry-pages'
import { writeErrorPages } from './tools/generate-error-pages'
import { glassGameAssetsPlugin } from './tools/glass-game-assets'
import { GLASSWORKS_LISTED_ENV, glassworksListingPlugin, isGlassworksListed, unlistedEntrySlugs, } from './tools/glassworks-listing'
import { HUB_DOCUMENT, learnHubPlugin } from './tools/learn-hub'
import { lessonWaysPlugin } from './tools/lesson-ways'
import { olderBrowsersPlugin } from './tools/older-browsers'
import { localesOf, offersInForce, PAGE_LANGUAGES_ENV, pageWords, } from './tools/page-words'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Only use SSL in dev mode - production builds don't need it
const isDev = process.env.NODE_ENV !== 'production'

// A self-signed certificate costs a human one click and an agent a wall: an
// automated browser cannot accept the warning, so it sees a blank page. The
// `app-http` launch entry sets this to serve dev over plain http instead.
const wantsPlainHttp = process.env.MP_DEV_HTTP === '1'

// Relays the browser's console to `.dev-logs/` and to this server's stdout.
// For a device whose console is out of reach — an iPhone on the LAN, where
// the inspector needs a cable and a Mac, and where the bug being chased
// kills the tab before anyone can open one.
const wantsDevLogs = process.env.MP_DEV_LOGS === '1'

let commitSha = 'unknown'
try {
  const { execSync } = await import('node:child_process')
  commitSha = execSync('git rev-parse --short HEAD', {
    stdio: ['ignore', 'pipe', 'ignore'],
  })
    .toString()
    .trim()
} catch {
  // Fallback to environment variables if git command fails (common in CI/CD like Deno Deploy)
  const envSha = [
    process.env.VITE_COMMIT_SHA,
    process.env.GITHUB_SHA,
    process.env.COMMIT_SHA,
    process.env.GIT_SHA,
    process.env.DENO_DEPLOYMENT_ID,
    process.env.DENO_DEPLOY_BUILD_ID,
    process.env.VERCEL_GIT_COMMIT_SHA,
    process.env.CF_PAGES_COMMIT_SHA,
  ].find((value): value is string => value !== undefined && value !== '')

  if (envSha !== undefined) {
    commitSha = envSha.substring(0, 7)
  }
}

// Production has real HTML entries for Voice Mirror, the vocal-range test,
// Karaoke Night, Guitar Night, Piano Night and Drum Night. Dev and preview servers need
// equivalent clean-path rewrites. The tone-deaf legacy entry is a redirect
// because this product measures pitch matching and cannot diagnose amusia
// (public/_redirects handles prod).
const TONE_DEAF_PATH = '/tone-deaf-test'

// The account deletion page (delete-account.html): a plain document with no
// script, like the 404, that Google Play links as the place to ask for
// deletion without the app. Production serves it at the asset layer through
// html_handling; the dev and preview servers need the rewrite below, and the
// service worker must leave it alone (STANDALONE_DOCUMENT_PATHS).
const DELETE_ACCOUNT_PATH = '/delete-account'

// The karaoke party's page for search (karaoke-on-tv.html): a plain document
// too, served and left alone in the same way. The party itself, /tv and
// /party, is a worker of its own (workers/party-worker).
const KARAOKE_ON_TV_PATH = '/karaoke-on-tv'

// The Cast receiver (cast-receiver.html): the Karaoke room's stage on a
// Google Cast device, at the path both registered receiver applications
// point at (src/lib/cast-receiver/cast-config.ts). Production serves it
// through the site worker, which gives it a policy of its own
// (`run_worker_first` in wrangler.jsonc); the dev and preview servers need
// the rewrite below, and the service worker must leave it alone
// (STANDALONE_DOCUMENT_PATHS).
const CAST_RECEIVER_PAGE_PATH = '/cast-receiver'

// The 3D highway's frame-rate screen (highway-check.html): a tester's page,
// in development mode alone (`pnpm dev`, `build:dev`: the dev deploy and PR
// previews), so a phone's browser can read a number before there is a test
// build of the app. The production build has no such document.
const HIGHWAY_CHECK_PATH = '/highway-check'

// The phone app's Piano and Guitar rooms in a phone's browser
// (instrument-rooms.html): a tester's page too, in development mode alone.
const INSTRUMENT_ROOMS_PATH = '/instrument-rooms'

// The web lessons (Find Your Pitch, docs/plans/find-your-pitch/): each lesson
// is its own hand-written document under learn/, like delete-account.html,
// with the whole lesson in its markup and a module that adds the sound and
// the toys. Production serves /learn/01 from learn/01.html through
// html_handling; dev and preview need the rewrite below, and the service
// worker must leave the path alone (STANDALONE_DOCUMENT_PATHS). Every
// learn/NN.html is a lesson page, served the same way and built in every
// mode, one still waiting on a sign-off (src/features/lessons/kit/drafts.ts)
// included: whether a lesson is live is the site worker's to answer at run
// time (src/lesson-gate.ts, tools/draft-lessons.ts).
//
// The series' hub, learn/index.html, is a plain document at /learn/: its
// season map is filled in from season.ts and the lesson documents by
// tools/learn-hub.ts. Production serves it at /learn/ through the site
// worker (src/lesson-gate.ts) and html_handling, which redirects /learn and
// /learn/index.html there; dev and preview need the rewrite below for both
// /learn and /learn/.
const LEARN_HUB_PATH = '/learn'

// Clean path -> generated document, straight off the model in
// src/seo/entry-pages.ts. Production does this at Cloudflare's asset layer
// (html_handling) plus the alias handling in src/worker.ts; the dev and
// preview servers have neither, so they need the same table built here.
// Adding an entry to the model adds it to both without touching this file.
const ENTRY_REWRITES = new Map<string, string>(
  ENTRY_PAGES.flatMap((page) =>
    page.paths.map((path) => [path, `/${page.slug}.html`] as const),
  ),
)
// Two entries boot the full studio rather than a standalone mini-app (their
// `boot` in the model is /src/index.tsx): /ear-lab and /jam each open the
// studio on their own tab, so the feature has a real URL a crawler can fetch.
// Glass's aliases are worker-routed in production (wrangler `run_worker_first`
// + src/worker.ts) — deliberately NO alias HTML files are emitted for them,
// unlike /karaoke-night and /jam-rooms (standaloneAliasFilesPlugin below).

function standaloneEntryRewritePlugin(lessonPaths: readonly string[]) {
  const lessons = new Set(lessonPaths)
  const rewrite = (server: {
    middlewares: {
      use: (
        fn: (
          req: { url?: string },
          res: {
            statusCode: number
            setHeader(name: string, value: string): void
            end(): void
          },
          next: () => void,
        ) => void,
      ) => void
    }
  }) => {
    server.middlewares.use((req, res, next) => {
      if (req.url !== undefined) {
        const queryAt = req.url.indexOf('?')
        const pathname = queryAt === -1 ? req.url : req.url.slice(0, queryAt)
        const search = queryAt === -1 ? '' : req.url.slice(queryAt)
        const path =
          pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname
        if (path === TONE_DEAF_PATH) {
          res.statusCode = 301
          res.setHeader('Location', `/mirror${search}`)
          res.end()
          return
        }
        if (path === DELETE_ACCOUNT_PATH) {
          req.url = `${DELETE_ACCOUNT_PATH}.html${search}`
        }
        if (path === KARAOKE_ON_TV_PATH) {
          req.url = `${KARAOKE_ON_TV_PATH}.html${search}`
        }
        if (path === CAST_RECEIVER_PAGE_PATH) {
          req.url = `${CAST_RECEIVER_PAGE_PATH}.html${search}`
        }
        if (path === HIGHWAY_CHECK_PATH) {
          req.url = `${HIGHWAY_CHECK_PATH}.html${search}`
        }
        if (path === INSTRUMENT_ROOMS_PATH) {
          req.url = `${INSTRUMENT_ROOMS_PATH}.html${search}`
        }
        if (lessons.has(path)) {
          req.url = `${path}.html${search}`
        }
        // the voice-care film's page: under /learn/, and no lesson
        if (path === VOICE_CARE.path) {
          req.url = `${path}.html${search}`
        }
        if (path === LEARN_HUB_PATH) {
          req.url = `${LEARN_HUB_PATH}/index.html${search}`
        }
        const entry = ENTRY_REWRITES.get(path)
        if (entry !== undefined) req.url = entry
      }
      next()
    })
  }
  return {
    name: 'standalone-entry-rewrite',
    configureServer: rewrite,
    configurePreviewServer: rewrite,
  }
}

// Production: the Cloudflare asset layer serves files directly, so every
// distinct search landing is a real Rollup HTML input. The only byte copy left
// is /karaoke-night: /karaoke is the source entry filename while the campaign
// URL is the canonical path. base:'/' keeps absolute asset URLs stable.
//
// Glass takes the newer route instead: its aliases are listed in wrangler's
// `assets.run_worker_first`, which invokes src/worker.ts BEFORE the asset
// layer for those exact paths — the worker serves glass.html content at the
// alias URL. One HTML file, no byte copies. (/glass itself needs neither:
// Cloudflare's html_handling maps it to glass.html, like /karaoke.)
function standaloneAliasFilesPlugin() {
  return {
    name: 'standalone-alias-files',
    // writeBundle runs after every file is on disk. (generateBundle is too
    // early: Vite emits the HTML assets after this plugin's hook.)
    writeBundle(options: { dir?: string }) {
      const outDir = options.dir ?? resolve(__dirname, 'dist')
      // /karaoke maps to karaoke.html via Cloudflare's html_handling; the
      // canonical /karaoke-night needs its own real file.
      copyFileSync(
        resolve(outDir, 'karaoke.html'),
        resolve(outDir, 'karaoke-night.html'),
      )
      // /jam maps to jam.html via Cloudflare's html_handling; the /jam-rooms
      // alias needs its own real file, same as karaoke-night.
      copyFileSync(
        resolve(outDir, 'jam.html'),
        resolve(outDir, 'jam-rooms.html'),
      )
    },
  }
}

// dev.mercurypitch.com and every PR preview serve the same documents as
// production, with the same `index, follow` meta and the same allow-all
// robots.txt — so a crawler that finds one can index a second copy of the
// whole site and pick the wrong host as canonical. The cross-host canonical
// tag is the only thing arguing against it today, and a canonical is a hint.
//
// It has to happen at build time. `_headers` is served by the Cloudflare asset
// layer, which answers most requests without ever reaching src/worker.ts
// (assets.run_worker_first lists only the alias paths), so a header set in the
// Worker would not reach the browser. Both non-production deploys build with
// `build:dev`, i.e. mode === 'development', which is what this keys on.
function nonProductionNoindexPlugin(isProductionBuild: boolean) {
  // The build's own output directory, as tools/glassworks-listing.ts reads it:
  // a fixed `dist` here let `build:dev --outDir <dir>` ship a copy that asked
  // to be indexed (SEO audit, 6 Nov 2026).
  let outDir = resolve(__dirname, 'dist')
  return {
    name: 'non-production-noindex',
    configResolved(config: ResolvedConfig) {
      outDir = resolve(config.root, config.build.outDir)
    },
    // After writeBundle, so it lands on top of the copied public/ files rather
    // than being overwritten by them.
    closeBundle() {
      if (isProductionBuild) return
      writeFileSync(
        resolve(outDir, 'robots.txt'),
        '# Not the production site. mercurypitch.com is the one to index.\n' +
          'User-agent: *\nDisallow: /\n',
        'utf-8',
      )
      appendFileSync(
        resolve(outDir, '_headers'),
        '\n# Non-production deploy: never index this copy.\n/*\n' +
          '  X-Robots-Tag: noindex, nofollow\n',
        'utf-8',
      )
    },
  }
}

function removeWasmAssetsPlugin() {
  return {
    name: 'remove-wasm-assets',
    generateBundle(_options: unknown, bundle: Record<string, unknown>) {
      for (const fileName in bundle) {
        // UVR's other runtimes stay CDN-backed, but explicit post-stop guitar
        // refinement must work entirely from this origin. Preserve its exact
        // non-JSEP WASM asset, emitted by the worker's package ?url import.
        if (
          fileName.endsWith('.wasm') &&
          !/^assets\/ort-wasm-simd-threaded-[\w-]+\.wasm$/.test(fileName)
        ) {
          delete bundle[fileName]
        }
      }
    },
  }
}

export default defineConfig(({ command, mode }) => {
  const modeEnv = loadEnv(mode, __dirname, '')

  // Whether this build offers Glassworks anywhere a visitor or a crawler
  // could find it. On for development mode (`pnpm dev`, `build:dev`: the dev
  // deploy and PR previews), off for production mode (the `v*` tag deploy).
  // The museum is served either way. See tools/glassworks-listing.ts.
  const glassworksListed = isGlassworksListed(
    process.env[GLASSWORKS_LISTED_ENV] ?? modeEnv[GLASSWORKS_LISTED_ENV],
  )

  // Whether a page no worker served shows the Find Your Pitch lessons that
  // still wait on a sign-off: yes in development mode (`pnpm dev`,
  // `build:dev`) and in `build:e2e`, no in the production build. Every build
  // carries every lesson page; where one is served, the site worker's state
  // decides (src/lesson-gate.ts). See tools/draft-lessons.ts.
  const draftsShown = isDraftLessonsShown(
    process.env[DRAFT_LESSONS_ENV] ?? modeEnv[DRAFT_LESSONS_ENV],
  )

  // This build's default for every experimental feature: on in development
  // mode (`pnpm dev`, `build:dev`: the dev deploy and PR previews) and in
  // `build:e2e`, off in production mode (the `v*` tag deploy). A feature on
  // in production (Studio, src/lib/experimental-feature-defaults.ts) is on
  // and listed in every web build whatever this says. The owner's switch
  // overrides the default at runtime either way; a feature off by default
  // has its pages served but listed nowhere. See
  // tools/experimental-features.ts.
  const experimentsOn = isExperimentalFeaturesOn(
    process.env[EXPERIMENTAL_FEATURES_ENV] ??
      modeEnv[EXPERIMENTAL_FEATURES_ENV],
  )
  // What each page offers besides English: the table's languages
  // (src/lib/i18n/page-languages.ts), nothing while the website is English,
  // and all there are for the pages a test build's switch names, as
  // `build:e2e`'s does. See tools/page-words.ts.
  const offers = offersInForce(
    process.env[PAGE_LANGUAGES_ENV] ?? modeEnv[PAGE_LANGUAGES_ENV],
  )
  const locales = localesOf(offers)
  const words = pageWords(__dirname, offers)

  const unlisted = [
    ...unlistedEntrySlugs(glassworksListed),
    ...unlistedExperimentSlugs(experimentsOn),
  ]

  // Written before Vite resolves the inputs below, so dev, preview, build and
  // the tests all read the same documents. Git-ignored; the model is the
  // reviewable artefact.
  const entryInputs = writeEntryPages(__dirname, { unlisted })
  // The error documents, the same way, from src/error-kit/.
  writeErrorPages(__dirname, { unlisted })

  const configuredApiBase =
    process.env.VITE_API_BASE_URL ?? modeEnv.VITE_API_BASE_URL
  const guidedMediaTarget =
    configuredApiBase === undefined || configuredApiBase === ''
      ? 'http://localhost:8788'
      : configuredApiBase

  return {
    plugins: [
      // A translation in a language no page offers is left out, its words and
      // the way to them (scripts/vite-i18n-languages.mjs). The others are cut
      // by page, and a page loads its own (tools/page-words.ts).
      i18nLanguages({ ownLoaders: false }),
      words.plugin,
      // Ahead of Vite's CSS pipeline: emits legacy fallbacks for color-mix()
      // so TV browsers (Chrome 79-83) render accents instead of dropping the
      // declaration and showing grey. See tools/css-legacy-fallbacks.ts.
      legacyCssFallbacksPlugin(),
      olderBrowsersPlugin(),
      fontAliasesPlugin(),
      // The phone's console, on this machine's disk. Off unless MP_DEV_LOGS=1
      // asks for it — on by default it would write a file on every ordinary
      // `pnpm dev`, and the shim reads every console call in the app, so that
      // gate is the whole safety of it. It covers `vite preview` too: the dev
      // server hands out thousands of unbundled modules, which is its own
      // weight on a phone, so a bug seen only there is a different bug from
      // one on the built site. See tools/dev-log-relay.ts.
      wantsDevLogs ? devLogRelayPlugin({ root: __dirname }) : [],
      // A built bundle served over plain http is not a secure context, so it
      // gets no service worker and no Cache Storage — which is not the site
      // being reproduced. Certificates for the preview server too when it is
      // carrying logs.
      (isDev || wantsDevLogs) && !wantsPlainHttp ? ssl() : [],
      qrcode(),
      solidPlugin(),
      glassGameAssetsPlugin(),
      glassworksListingPlugin(glassworksListed),
      experimentalFeaturesPlugin(experimentsOn),
      // Embeds TGSL shader metadata for typegpu (the glass TypeGPU renderer's
      // vertexFn/fragmentFn closures) — same setup as chaos-master.
      typegpuPlugin({}),
      standaloneEntryRewritePlugin(lessonPaths(__dirname)),
      // The hub's season map, written in before the readings in it are
      // marked just below.
      learnHubPlugin(__dirname, liveByDefault(__dirname, draftsShown)),
      // Each lesson page's visible trail back to the hub, written from its
      // own BreadcrumbList, and its foot's links to the lessons either side.
      lessonWaysPlugin(__dirname),
      // A lesson page's words about which lessons are ready: both readings
      // stay for the worker and the page's script to settle, and the one
      // false by this build's default is marked hidden until they do.
      lessonStatesPlugin(liveByDefault(__dirname, draftsShown)),
      standaloneAliasFilesPlugin(),
      nonProductionNoindexPlugin(mode === 'production'),
      removeWasmAssetsPlugin(),
      // PWA. `injectManifest` — not `generateSW` — because the caching rules
      // are the risky part of shipping a worker here (see src/sw.ts for the two
      // hazards) and they have to be readable and reviewable, not generated.
      //
      // The plugin's only jobs are to bundle src/sw.ts to dist/sw.js at the
      // root, so its scope is the whole origin, and to inject the list of URLs
      // this build shipped. It must not touch HTML: the manifest is
      // hand-maintained in public/site.webmanifest and already linked, and
      // registration happens in src/index.tsx where the rest of the boot
      // sequence lives.
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        injectRegister: null,
        manifest: false,
        injectManifest: {
          // Classic script rather than an ES module worker, so Firefox and
          // older WebKit can register it without `{ type: 'module' }`.
          rollupFormat: 'iife',
          // This list is an allowlist of "safe to serve from cache", so it
          // names only immutable hashed build output plus the few small,
          // stable files the shell needs. Deliberately absent:
          // public/models/** (ONNX/WASM, hundreds of MB), the OG images, and
          // icon-512/maskable-512/screenshots — those are read by the OS
          // install sheet, never by the page, and the sheet does not go
          // through the worker.
          globDirectory: 'dist',
          globPatterns: [
            'assets/**/*.{js,css}',
            'site.webmanifest',
            'favicon.svg',
            'favicon-32.png',
            'icon-192.png',
            'apple-touch-icon.png',
          ],
          globIgnores: ['**/*.map', 'sw.js', 'workbox-*.js'],
          // The vendor chunk alone is 2.5 MB. Above the default 2 MB cap
          // Workbox silently drops a file from the manifest, which here would
          // mean the biggest chunk is the one asset never cached.
          maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
          // Hashed filenames are already their own revision.
          dontCacheBustURLsMatching: /-[A-Za-z0-9_-]{8}\.(?:js|css)$/,
        },
      }),
      // Bundle attribution, opt-in: `ANALYZE=1 pnpm build`. Off by default so
      // it never costs a normal build; `stats.html` + `stats.json` land in
      // dist/ and are gitignored.
      process.env.ANALYZE === '1'
        ? [
            visualizer({
              filename: 'dist/stats.html',
              template: 'treemap',
              gzipSize: true,
              brotliSize: true,
              sourcemap: true,
            }),
            visualizer({
              filename: 'dist/stats.json',
              template: 'raw-data',
              gzipSize: true,
              brotliSize: true,
              sourcemap: true,
            }),
          ]
        : [],
    ],
    // Absolute base so asset URLs resolve from the site root. Required for
    // path-based deep-links (e.g. /exercises/<slug>): a relative './' base would
    // resolve ./assets/* against /exercises/, 404, and fall back to the SPA
    // shell (text/html) — blocked by X-Content-Type-Options: nosniff.
    base: '/',
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    server: {
      // VITE_DEV_PORT is the explicit override. PORT is what a supervisor
      // assigns when 3000 is already taken -- several worktrees of this repo
      // can have a dev server up at once, and only one of them can hold 3000.
      port:
        Number(process.env.VITE_DEV_PORT) || Number(process.env.PORT) || 3000,
      headers: {
        // Cross-origin isolation for multi-threaded WASM (ONNX Runtime)
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'credentialless',
      },
      proxy: {
        '/api/guided-media': {
          target: guidedMediaTarget,
          changeOrigin: true,
        },
        // The karaoke party (pnpm dev:party), on the app's own address as a
        // guest would have it, so its phone page finds the songs the app keeps
        // in the browser. The host stays as asked: the party compares it with
        // the page's origin.
        '^/(tv(\\?|$)|[PH]/|party(/|\\?|$)|api/party(/|$))': {
          target: 'http://127.0.0.1:8791',
          changeOrigin: false,
          ws: true,
        },
        '/api/jam': {
          target: 'http://localhost:8787',
          changeOrigin: true,
          ws: true,
        },
        '/api/uvr': {
          // 127.0.0.1, not localhost: node resolves localhost to ::1 first,
          // and the docker container only publishes on IPv4 — the proxy
          // would hang on the unreachable IPv6 socket.
          target: `http://127.0.0.1:${Number(process.env.VITE_UVR_PROXY_PORT) || 8000}`,
          changeOrigin: true,
          // The FastAPI container serves /process at its root — strip the
          // prefix. The Cloudflare worker (wrangler dev; VITE_UVR_WORKER=1)
          // serves the full /api/uvr/* paths — keep it, so the real
          // auth/metering/RunPod chain can be exercised locally.
          ...(process.env.VITE_UVR_WORKER === '1'
            ? {}
            : { rewrite: (path) => path.replace(/^\/api\/uvr/, '') }),
        },
        // Proxy the large model to bypass CORS during development
        '/models/UVR-MDX-NET-Inst_HQ_3.onnx': {
          target: 'https://pub-2aafe9bb91454abb998beb378a16d44a.r2.dev',
          changeOrigin: true,
        },
      },
    },
    preview: {
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'credentialless',
      },
      proxy: {
        '/api/guided-media': {
          target: guidedMediaTarget,
          changeOrigin: true,
        },
        '/models/UVR-MDX-NET-Inst_HQ_3.onnx': {
          target: 'https://pub-2aafe9bb91454abb998beb378a16d44a.r2.dev',
          changeOrigin: true,
        },
      },
    },
    build: {
      target: 'esnext',
      sourcemap: true,
      rollupOptions: {
        external: [/.*\.wasm$/],
        // Voice Mirror is a second, standalone entry (mirror.html) so its
        // bundle stays tiny — it must not pull in the app shell or ONNX.
        input: {
          index: resolve(__dirname, 'index.html'),
          // Every crawlable entry, generated from src/seo/entry-pages.ts just
          // above. Adding a page to the model adds a build input here, a dev
          // rewrite, and a cross-link on every other entry — nothing to keep
          // in step by hand.
          ...entryInputs,
          // Served by the asset layer for every unmatched path, with a 404
          // status (wrangler.jsonc `not_found_handling`). Generated just above
          // from src/error-kit/, and a build input rather than a public/ file
          // so its stylesheet goes through the build like every other.
          notFound: resolve(__dirname, '404.html'),
          // Plain, like the 404, but answered with a 200 at its clean path.
          deleteAccount: resolve(__dirname, 'delete-account.html'),
          // The karaoke party's page: plain, with its films.
          karaokeOnTv: resolve(__dirname, 'karaoke-on-tv.html'),
          // The Cast receiver: the stage on a Cast device, loading nothing
          // of the app (src/cast-receiver/main.ts).
          castReceiver: resolve(__dirname, 'cast-receiver.html'),
          // The highway's frame-rate screen and the phone app's two rooms, on
          // dev and previews alone.
          ...(mode === 'development'
            ? {
                highwayCheck: resolve(__dirname, 'highway-check.html'),
                instrumentRooms: resolve(__dirname, 'instrument-rooms.html'),
              }
            : {}),
          // Find Your Pitch's lesson pages, learn/NN.html at /learn/NN
          // (lesson01, lesson02, lesson03): every one, in every mode, the
          // lessons still waiting on a sign-off included. Whether one is
          // live is the site worker's to answer (src/lesson-gate.ts).
          ...lessonInputs(__dirname),
          // The series' hub, learn/index.html at /learn/: always served.
          learnHub: resolve(__dirname, HUB_DOCUMENT),
          // The voice-care film's page, at /learn/voice-care: always served.
          voiceCare: resolve(__dirname, VOICE_CARE.document),
        },
        output: {
          manualChunks(id) {
            // Vite's own virtual helpers, above every other rule.
            //
            // `__vitePreload` is imported by EVERY chunk that contains a
            // dynamic import, so wherever it lands, the whole graph points
            // at that chunk. Falling through the rules below, it was
            // grouped into 'pitch-core' — and because pitch-core imports
            // 'vendor' for real, that closed a chunk cycle:
            //   Circular chunk: vendor -> pitch-core -> vendor
            // Rollup emits both halves of a cycle and the app can die at
            // first paint on "Cannot access 'X' before initialization",
            // which only a production build shows and only E2E catches.
            // The helper depends on nothing but the DOM, so its own chunk
            // has no back-edge for anything to close a cycle through.
            if (id.startsWith('\0vite/') || id.includes('vite/preload-helper'))
              return 'vite-helpers'
            // Every translation catalog with the page that draws it,
            // `i18n-<lang>-<page>`, or with the ones the small pages share,
            // `i18n-<lang>-base` (tools/page-words.ts), ahead of the rules
            // below, which would otherwise file a catalog with its room.
            const language = words.chunk(id) ?? i18nChunk(id)
            if (language !== undefined) return language
            // The language layer itself, which every catalog imports. It
            // reaches nothing of the app's (Solid alone), so it is a leaf.
            // Unnamed, the rule above would take it, and every unnamed
            // module it reaches, into the first language chunk to import
            // it, and every page that reads a message would then load that
            // language before its first paint.
            // Its formatting of dates and numbers goes in a chunk of its own:
            // Drum Night loads `i18n` before its first paint and writes none.
            if (id.includes('/src/lib/i18n/format.')) return 'language-format'
            if (id.includes('/src/lib/i18n/')) return 'i18n'
            // Keep the dependency-free picker contract in a tiny shared chunk.
            // Otherwise Rollup can co-locate it with UvrPanel's `advanced`
            // chunk and make standalone song pickers download the app UI.
            if (id.includes('/src/lib/audio-upload-contract.'))
              return 'audio-upload-contract'
            // The native file-picker probe is shared by standalone song
            // rooms and UvrPanel. Without a dedicated leaf chunk, Rollup can
            // co-locate it with UvrPanel's broad `advanced` chunk, turning a
            // permission-free local-file button into a static dependency on
            // stores, IndexedDB and media tooling.
            if (id.includes('/src/lib/file-picker.')) return 'file-picker'
            // Perceptual fader math is another dependency-free leaf shared by
            // standalone rooms and the full mixer. Pin it before `advanced`
            // so a route-local gain write cannot preload stores/DB/media.
            if (id.includes('/src/lib/volume-curve.')) return 'volume-curve'
            // Voice Mirror's band edges (15, 35, 60 cents): a leaf with no
            // imports. The lesson pages draw the band on first paint and load
            // the scorer only when someone presses Start; left to the
            // `pitch-core` rule below, three numbers would bring the whole
            // chunk (the scorer, the mic, consent, auth) onto their first
            // paint.
            if (id.includes('/src/lib/mirror/match-bands.'))
              return 'match-bands'
            // These dependency-free UI leaves are shared by the app and
            // standalone rooms. If Rollup co-locates either one with
            // LibraryModal, a standalone first paint inherits the complete
            // app library graph (stores, IndexedDB and media code).
            if (id.includes('/src/components/icons.')) return 'shared-icons'
            if (id.includes('/src/lib/use-focus-trap.')) return 'focus-trap'
            // The shared A/B rail uses this Solid-only pointer primitive, but
            // the main app also reaches it through library-owned surfaces.
            // Without its own chunk Rollup files the primitive under
            // `library`, making Drum Night preload stores, Dexie and media
            // code just to bind a timeline drag gesture.
            if (id.includes('/src/components/shared/drag-gesture.')) {
              return 'drag-gesture'
            }
            // The synthesized drum recipes are dependency-free Web Audio
            // leaves shared by the main app and Drum Night. Without a pin,
            // Rollup co-locates them with LibraryModal and turns that entire
            // IndexedDB/media graph into Drum Night first-paint work.
            if (
              id.includes('/src/lib/drum-voices.') ||
              id.includes('/src/lib/drum-voice-map.')
            ) {
              return 'drum-voices'
            }
            // Shared by the app's sign-in surface (statically, via
            // AuthModal → PhoneSignIn) and the sync modal that Karaoke
            // Night lazy-loads. Without a pin it is hoisted into the APP
            // ENTRY chunk, and opening the sync door on the standalone
            // page then executes that entry — which renders the whole app
            // under the karaoke stage (2026-08-14, found on a phone).
            if (id.includes('/src/components/QrCode.')) return 'qr-code'
            // The sync dialog's open-state (sync-ui) and its always-
            // mounted host run in BOTH entries at first paint (app shell
            // and Karaoke Night) and depend only on solid-js. Unpinned,
            // Rollup hoists them into the app ENTRY chunk and the
            // standalone page executes the whole app to read one signal
            // — the QrCode failure all over again.
            if (
              id.includes('/src/stores/sync-ui-store.') ||
              id.includes('/src/components/sync/SyncHost.')
            ) {
              return 'sync-ui'
            }
            // These dependency-free runtime leaves are shared with the main
            // app, but putting them into its broad pitch-core/advanced chunks
            // turns those chunks into static Piano Night dependencies.
            if (id.includes('/src/lib/note-utils.')) return 'note-utils'
            if (id.includes('/src/lib/audio-unlock.')) return 'audio-unlock'
            // Shared with rooms that load no pitch-core, which would claim it.
            if (id.includes('/src/lib/sound-start.')) return 'sound-start'
            // Same shape, found the same way (2026-08-26): the clamp behind
            // Karaoke Night's stage alpha, Guitar Night's room clarity, Piano
            // Night's room glass AND the stem mixer's music level. It depends
            // on nothing, but the mixer's copy lives in 'library'/'advanced',
            // so the first Piano Night import of it made those two chunks a
            // static Piano Night dependency and dragged in twenty-odd stores.
            if (id.includes('/src/lib/clamped-preference.')) {
              return 'clamped-preference'
            }
            // Imported by every entry (standalone rooms included) AND by the
            // stem mixer inside 'advanced'. device-tier depends only on
            // solid-js and frame-rate-limiter on nothing; without a pin,
            // Rollup co-locates the limiter with its 'advanced' importers and
            // the standalone entries statically inherit that whole graph —
            // the exact first-paint tax the piano-night smoke test rejects.
            if (
              id.includes('/src/lib/device-tier.') ||
              id.includes('/src/lib/frame-rate-limiter.')
            ) {
              return 'device-tier'
            }
            // Piano Night consumes the shared background controller and picker
            // without booting the App-owned library/store graph. Keep every
            // route-neutral background leaf together, while deliberately
            // excluding background-access (it owns billing/perk resolution).
            if (
              /\/src\/lib\/backgrounds\/background-(catalog(?:-store)?|runtime|selection|surface)\./.test(
                id,
              )
            ) {
              return 'background-runtime'
            }
            if (
              id.includes('/src/features/backgrounds/PremiumBackgroundPicker.')
            ) {
              return 'background-picker'
            }
            // These shared UI leaves are tiny, but their main-app importers can
            // otherwise cause Rollup to file them under advanced/library and
            // make that payload a static dependency of the standalone room.
            if (id.includes('/src/lib/use-scroll-lock.')) return 'scroll-lock'
            if (id.includes('/src/lib/use-viewport.')) return 'viewport'
            // App-wide navigation and standalone Night rooms share this
            // Solid-only save registry. Left organic, the app import can file
            // it under `advanced`, making an explicit local Keep pull the
            // complete library/DB graph into Piano Night's first paint.
            if (id.includes('/src/lib/local-save-navigation-lock.')) {
              return 'local-save-navigation-lock'
            }
            // MediaRecorder take capture and waveform inspection are browser-
            // only leaves shared by standalone Night rooms and app-owned
            // vocal surfaces. Keep them out of `advanced`, whose StemMixer
            // importer otherwise makes Drum Night preload stores and media.
            if (id.includes('/src/lib/voice-capture.')) return 'voice-capture'
            // Voice control is an ambient overlay in five surfaces, and its
            // controller reads three Solid-and-localStorage stores plus the
            // mic sentinel. Left organic, Rollup files those under `library`
            // and `advanced` — chunks that carry Dexie — so a room asking
            // "is the wake word on?" downloaded the app's whole persistence
            // layer. None of the four depends on a database; they need only
            // `runtime-storage` and the already-pinned mic manager.
            if (
              id.includes('/src/stores/settings-store.') ||
              id.includes('/src/stores/mic-store.') ||
              id.includes('/src/stores/practice-timer-store.') ||
              id.includes('/src/lib/mic-sentinel.')
            ) {
              return 'app-preferences'
            }
            // The route vocabulary: the tab id list (a pure data leaf) and
            // the hash builder every surface navigates through. Rollup files
            // them under `library` and `community`, so a standalone room
            // whose only spoken command is "go home" inherited the app's
            // persistence and social graphs to build one URL.
            if (
              id.includes('/src/features/tabs/constants.') ||
              id.includes('/src/lib/hash-router.') ||
              id.includes('/src/lib/pending-friend-code.') ||
              id.includes('/src/lib/room-code.') ||
              id.includes('/src/lib/share-codec.') ||
              id.includes('/src/lib/scale-data.')
            ) {
              return 'hash-routing'
            }
            // Modal holds need no command vocabulary on a silent first paint.
            if (
              id.includes('/src/features/voice-control/voice-command-blockers.')
            ) {
              return 'voice-command-blockers'
            }
            // The voice-command vocabulary: a Solid-only registry, the
            // command type, and the phrase lists. The app shell imports all
            // three, so left organic Rollup files them under `advanced` —
            // and `advanced` holds the karaoke playlist store, which opens
            // Dexie. Drum Night's lazy-asset audit caught that the moment
            // its voice control was wired: the room asked for five phrases
            // and got a database.
            if (
              id.includes(
                '/src/features/voice-control/voice-command-registry.',
              ) ||
              id.includes('/src/features/voice-control/shared-phrases.') ||
              id.includes('/src/features/voice-control/types.')
            ) {
              return 'voice-vocabulary'
            }
            // The Space-bar transport rule is a leaf with no imports, used by
            // every standalone room and -- since the jam room's transport took
            // it up -- by the main app. Left organic, Rollup filed it under a
            // heavy app chunk the moment the app imported it, and Piano
            // Night's first paint pulled `advanced`, `library` and
            // `pitch-core` in to reach thirty lines of key handling. The
            // first-paint audit (assert-piano-night-bundle) caught it.
            if (id.includes('/src/lib/space-playback.')) return 'space-playback'
            // Persisted standalone-room preferences need only Solid and
            // localStorage. Keeping this primitive inside the broad
            // pitch-core chunk makes any standalone setting inherit the main
            // app's notification store on first paint.
            if (id.includes('/src/lib/storage.')) return 'runtime-storage'
            // Background catalog refresh needs only the auth revision signal
            // and API base. Isolate those leaves before the broad pitch-core
            // rule below so the standalone controller does not inherit it.
            if (
              id.includes('/src/db/services/user-service.') ||
              id.includes('/src/lib/defaults.')
            ) {
              return 'runtime-config'
            }
            // The consent regions are a leaf the lesson pages' answer beacon
            // reads (src/features/lessons/kit/telemetry.ts). Unnamed, they
            // rode consent.ts into the broad pitch-core chunk below, and a
            // lesson page's first answer downloaded pitch-core and the seven
            // chunks it hoists, 147 KB (54 gzipped), to read one list of
            // time zones (learn-answer-events.spec.ts).
            if (id.includes('/src/lib/consent-regions.')) {
              return 'consent-regions'
            }
            if (id.includes('node_modules')) {
              if (id.includes('onnxruntime')) return undefined
              // A dependency reached ONLY through `await import(...)` still
              // ships on first paint if manualChunks files it under 'vendor':
              // 'vendor' has static importers, so Rollup makes the whole chunk
              // a static dependency of every entry and the dynamic boundary in
              // the source is erased. These two were 2.16 MB of the 2.41 MB
              // vendor chunk — on every entry, including the standalone ones
              // that exist to stay small. Each needs its OWN chunk, not a
              // shared one: co-locating them with a statically-imported
              // package would re-create exactly the bug.
              //
              // alphaTab is the Guitar Pro parser + engraver, reached only
              // from `gp-import.ts`'s dynamic import when a user opens a .gp
              // file (`gp-to-midi-song.ts` takes it as `import type`, which
              // erases).
              if (/@coderline[+/]alphatab/.test(id)) return 'vendor-alphatab'
              // The WASM AAC encoder is the fallback for browsers with no
              // WebCodecs AAC — Firefox everywhere, every browser on desktop
              // Linux. `jam/stem-encoder.ts` imports it dynamically for that
              // reason and says so. It must not share a chunk with mediabunny
              // core, which IS statically reachable (jam-store).
              if (/@mediabunny[+/]aac-encoder/.test(id)) return 'vendor-aac'
              if (id.includes('mediabunny')) return 'vendor-media'
              // Signalsmith Stretch, the key-change engine (111 KB). The
              // main-thread half is reached only from `pitch-shift-node.ts`'s
              // dynamic import, the first time a song plays off its own key
              // or speed; a song at key 0 and 1x never needs it. Its worklet
              // half is a separate `?worker&url` asset. Filed under 'vendor'
              // it rode every app document's first paint, which
              // assert-first-paint-budgets.mjs now refuses.
              if (id.includes('/signalsmith-stretch/'))
                return 'vendor-key-shift'
              // The self-hosted brand fonts belong to index.html alone, the one
              // page that ever linked them (src/lib/self-hosted-fonts.ts).
              // Inside 'vendor' their @font-face rules would ride the shared
              // vendor stylesheet onto every entry page that links it.
              // Gabarito (Glass) stays where it was.
              if (
                /@fontsource-variable[\\/](?:inter|outfit|plus-jakarta-sans)[\\/]/.test(
                  id,
                )
              ) {
                return 'vendor-fonts'
              }
              // IndexedDB is the only third-party runtime the standalone song
              // readers need. Isolate it from the generic app vendor payload.
              if (id.includes('/dexie/')) return 'vendor-db'
              // TypeGPU rides its own chunk: only the lazily-imported glass
              // TypeGPU backend (and, later, tab-3d's) pulls it — the generic
              // vendor chunk must never drag typegpu into first paints, and
              // vendor must never be dragged in BY the gpu backend.
              //
              // wgpu-matrix deliberately does NOT ride with it. Its one
              // importer is `Canvas2dTabRenderer`, the 2D FALLBACK renderer,
              // which is statically reachable — so while the two shared a
              // chunk, the fallback's `mat4` import made the whole TypeGPU
              // stack a first-paint dependency, which is the exact outcome the
              // paragraph above set out to prevent.
              if (id.includes('typegpu')) return 'vendor-gpu'
              // Three.js belongs to the Glassworks renderer. Filing
              // it under generic vendor makes unrelated standalone rooms
              // download the museum renderer before their first paint.
              if (id.includes('/node_modules/three/')) return 'vendor-three'
              // VexFlow is only needed after a user opens a notation surface.
              // Keep its engraving/font payload out of the initial app vendor
              // chunk so adding sheet music does not tax every first visit.
              if (id.includes('vexflow')) return 'vendor-vexflow'
              // The YAML parser, reached only when somebody opens a
              // .lyricsfile. `parseLyricsfile` imports it dynamically for
              // exactly that reason, and the generic vendor chunk IS first
              // paint — landing there would undo the split entirely.
              if (id.includes('node_modules/yaml')) return 'vendor-yaml'
              // solid-js gets its own chunk so the standalone mirror entry
              // (which uses nothing else from node_modules) doesn't drag the
              // whole app vendor bundle onto mobile 4G.
              // Only the lazy StemMixerLyricsPanelBody currently imports
              // solid-js/store. Keep that optional runtime out of every
              // standalone room's core Solid payload.
              if (id.includes('/solid-js/store/')) return 'vendor-solid-store'
              if (id.includes('solid-js')) return 'vendor-solid'
              return 'vendor'
            }
            // Small pitch/mic/consent modules shared by the app and the
            // standalone entries (mirror, karaoke). Without this, Rollup
            // co-locates them with app chunks and the standalone entries
            // transitively load the whole app vendor bundle — legal-links
            // landing in the 'advanced' chunk once dragged ~2.7 MB of static
            // JS into the mirror's first paint via ConsentBanner.
            // `mic-lock`, `mic-level`, `input-health` and `id` are here for a
            // second reason on top of payload size: `mic-manager` and
            // `pitch-f0-stream` import them, and leaving them in 'library'
            // made the two chunks import each other. A cycle across a chunk
            // boundary is not a warning — Rollup emits both halves and the
            // app dies at first paint on "Cannot access 'ge' before
            // initialization", with no clue which module 'ge' was. Whatever
            // pitch-core reaches has to be in pitch-core.
            // The stem Blob seam (stem-blob-data, uvr-stem-migration,
            // durable-write) rides with its reader. All three are leaves,
            // but `uvr-read-service` imports the first two statically — left
            // organic they land in 'library', which gave this chunk a
            // library edge and closed the library → pitch-core →
            // local-song-library → library cycle: Guitar Night died at
            // first paint on "Cannot access 'At' before initialization"
            // (2026-08-31, melody-store reading scale-data's KEY_OFFSETS).
            //
            // The db bootstrap (index, seed, persistent-storage, the hybrid
            // and server adapters) rides here too. Organic, Rollup filed it
            // under pitch-core, which made vendor-db a hoisted static dep of
            // EVERY pitch-core importer — a standalone room's account chip
            // (auth-service + notifications-store) preloaded Dexie on first
            // paint and broke Drum Night's projects-stay-lazy contract. The
            // services pitch-core keeps (auth/user/billing) import no db
            // code, so this direction has no cycle back.
            if (
              /src\/db\/(index\.|seed|persistent-storage|local-database|adapters\/(dexie-adapter|hybrid-adapter|server-adapter)|services\/uvr-read-service|services\/uvr-stem-migration|stem-blob-data|durable-write)/.test(
                id,
              ) ||
              /src\/lib\/wav-meta/.test(id)
            ) {
              return 'local-song-library'
            }
            // What the glass room says of the last visit, and its words: that
            // page alone reads them. The rule below would file them under
            // pitch-core, and the formatting of their figures would ride onto
            // the first paint of every page that loads it (Voice Mirror, the
            // Ear Quiz, Glassworks).
            if (/src\/lib\/glass\/(baseline|glass-since)\./.test(id)) {
              return undefined
            }
            if (
              /src\/lib\/(mirror\/|glass\/|pitch-measurements\/|pitch-pipeline\/(?:log-pitch|running-median)|pitch-f0-stream|pitch-detector|swift-f0-detector|scale-data|note-utils|mic-manager|mic-lock|mic-level|input-health|id\.|defaults|frequency-to-note|vocal-analyzer|legal-links|analytics\.|consent\.)/.test(
                id,
              ) ||
              /src\/stores\/notifications-store/.test(id) ||
              /src\/db\/services\/(auth-service|user-service|billing-service)/.test(
                id,
              )
            ) {
              // These are all app-store-free leaves shared by the app and the
              // standalone entries (the toast host, the karaoke account chip +
              // server-mode toggle). Without pinning them here Rollup co-locates
              // them in the heavy 'library' chunk — which also holds app-store —
              // and the karaoke entry statically pulls the whole thing.
              return 'pitch-core'
            }
            // No rule names a whole FEATURE into a chunk. Three used to
            // ('community', 'advanced', 'library', by component name), and
            // they were the cause of most of the pins above.
            //
            // A module named into a manual chunk takes every static
            // dependency that has no name of its own with it, transitively
            // (Rollup's addStaticDependenciesToManualChunk). So "StemMixer
            // goes in 'advanced'" also meant "and so does every unnamed
            // helper the mixer reaches" -- and the first broad rule to reach
            // a shared helper owned it. A standalone page that needed that
            // one helper then loaded the whole chunk, and those chunks
            // imported each other, so it loaded all of them: the Voice
            // Mirror downloaded 3.1 MB to run 89 modules, needing 1 of 148
            // in 'library', 1 of 30 in 'community' and 0 of 340 in
            // 'advanced'.
            //
            // Left alone, Rollup places a module by which entries actually
            // reach it, which is cycle-free by construction and is what a
            // standalone page needs. The cost is more, smaller chunks for
            // the main app (same bytes). What keeps this honest now is
            // scripts/assert-first-paint-budgets.mjs, which weighs every
            // document the build emits.
            //
            // Do not add a rule here that matches a component or a feature.
            // Name a LEAF (no app imports of its own) or a vendor package.
          },
        },
      },
    },
    worker: {
      format: 'es',
    },
    define: {
      'process.env': {},
      __COMMIT_SHA__: JSON.stringify(commitSha),
      // dist/sw.js only exists after a build, so `vite dev` must not try to
      // register it. Keyed on the command rather than the mode because
      // `build:dev` is a real deploy that should carry the worker.
      __SW_ENABLED__: JSON.stringify(command === 'build'),
      // False here, true in apps/mercurypitch. Both builds compile this same
      // `src/` tree, so the constant has to exist in both or the one that
      // omits it evaluates a bare identifier and throws.
      __NATIVE_BUILD__: JSON.stringify(false),
      // The native Karaoke room's import (plan S8, Stage 2). The web has its
      // own upload, and separates on its own origin: `/api/uvr` as it was.
      __KARAOKE_IMPORT__: JSON.stringify(false),
      __UVR_ORIGIN__: JSON.stringify(''),
      // The languages some page of the web offers (src/lib/i18n/locale.ts).
      // Each page has a list of its own, below.
      __SHIPPED_LOCALES__: JSON.stringify(locales),
      // Those of them a device may follow the web into: every one, since a
      // page offers a language once it is whole in it.
      __COMPLETE_LOCALES__: JSON.stringify(locales),
      // Whether there is a language to choose on any page.
      __LANGUAGE_CHOICE__: JSON.stringify(offersLanguageChoice(locales)),
      // What each page offers besides English, or null: no page does, and
      // the way to another language folds out of every one
      // (src/lib/i18n/page-language.ts).
      __PAGE_LANGUAGES__: JSON.stringify(offers),
      // Normalized to exactly "1" or "0" so the client's comparison folds
      // and agrees with the build-side decision above, whatever spelling the
      // env file used (src/lib/glassworks-listing.ts).
      [`import.meta.env.${GLASSWORKS_LISTED_ENV}`]: JSON.stringify(
        glassworksListed ? '1' : '0',
      ),
      // The same for the draft lessons: the default of a page no worker
      // served, which a production bundle reads as drafts held back
      // (src/features/lessons/kit/draft-switch.ts).
      [`import.meta.env.${DRAFT_LESSONS_ENV}`]: JSON.stringify(
        draftsShown ? '1' : '0',
      ),
      // And for the experimental features' default, which the owner's
      // switches override at runtime
      // (src/stores/experimental-features-store.ts).
      [`import.meta.env.${EXPERIMENTAL_FEATURES_ENV}`]: JSON.stringify(
        experimentsOn ? '1' : '0',
      ),
    },
    optimizeDeps: {
      exclude: ['onnxruntime-web'],
      // Pre-bundled at server start rather than discovered mid-session.
      //
      // Vite optimizes a dependency the first time something imports it, and
      // then RELOADS THE PAGE to pick up the new module graph. These three
      // are reached only from a worker or a lazy import, so the first time
      // they are discovered is in the middle of doing the thing that needs
      // them — `@huggingface/transformers` while a song is downloading and
      // decoding, which is where it cost an afternoon: the load stopped
      // mid-sentence and a fresh document appeared at the same URL, with no
      // error, and read exactly like the iOS content-process kill we were
      // hunting. Declared here, they are bundled before the first request
      // and nothing reloads.
      //
      // A worker's imports are a separate module graph, which is why a
      // static `import` inside src/workers still counts as late discovery.
      include: [
        // src/workers/whisper-worker.ts, src/workers/voice-stt-worker.ts
        '@huggingface/transformers',
        // Guitar tab rendering, behind a lazy import
        '@coderline/alphatab',
        // Take export, behind a lazy import
        '@mediabunny/aac-encoder',
      ],
    },
    css: {
      transformer: 'lightningcss',
      lightningcss: {
        drafts: { nesting: true } as Record<string, unknown>,
        // Television browsers are the floor here, not old desktops: the Android
        // TV WebView on a 2020 Philips set is Chrome 83 and LG's webOS shell is
        // Chrome 79. Declaring them makes Lightning CSS down-level nesting,
        // `:is()`, logical properties and vendor prefixes instead of emitting
        // syntax those engines drop on the floor. (`color-mix()` with a var()
        // argument is beyond what any compiler can resolve — that one is
        // handled by legacyCssFallbacksPlugin above.)
        targets: {
          chrome: 79 << 16,
          edge: 79 << 16,
          firefox: 78 << 16,
          safari: (13 << 16) | (1 << 8),
        },
      },
      modules: {
        localsConvention: 'camelCaseOnly',
      },
    },
  }
})
