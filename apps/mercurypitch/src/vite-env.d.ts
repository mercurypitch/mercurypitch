/// <reference types="vite/client" />

// Native-only build constants, replaced by `define` in vite.config.ts.
//
// The three the web app also has -- __COMMIT_SHA__, __SW_ENABLED__ and
// __NATIVE_BUILD__ -- are declared once in `src/vite-env.d.ts` at the
// repository root, and this package's tsconfig includes that file rather than
// restating them. One declaration per constant, wherever it is defined.

/** Which build produced this bundle: 'dev', 'ci' or 'release'.
 *
 * NOTE: the moment anything under the root `src/` reads it, this declaration
 * has to move to `src/vite-env.d.ts` and the ROOT vite config has to define a
 * value for it -- otherwise the web build gets a bare identifier that throws.
 * __NATIVE_BUILD__ has already made exactly that move; this one is declared
 * here for now because only this build defines it.
 */
declare const __APP_CHANNEL__: 'dev' | 'ci' | 'release'

/**
 * The bytes the pitch engine's wasm pair and model add to the app, measured
 * when it was built (scripts/sync-ort-assets.mjs). Only the shell reads it.
 */
declare const __PITCH_ENGINE_BYTES__: number

/**
 * Whether this is a test build of the store contents. Undefined under vitest
 * and in the store pictures' build. Only the shell reads it.
 */
declare const __STORE_TEST_BUILD__: boolean | undefined

// Build-time configuration this shell reads. Declared rather than left to
// Vite's `[key: string]: any` index signature, so a typo in the name is a
// compile error here instead of an empty string on a phone.
//
// Both are set in the committed .env and documented in .env.example: public
// build constants (checklist M-D1, M-D2), not secrets. Optional here because
// empty is still a supported state — the key is omitted at initialize and the
// provider reports itself unavailable rather than failing mid-sheet.
interface ImportMetaEnv {
  /** iOS OAuth client id — the Google SDK's own audience on that platform. */
  readonly VITE_GOOGLE_IOS_CLIENT_ID?: string
  /** Web OAuth client id — Android's Credential Manager, and the audience
   *  the db-worker verifies every Google token against. */
  readonly VITE_GOOGLE_WEB_CLIENT_ID?: string
  /** The db-worker, resolved by api-base.mjs: the dev one unless the build
   *  was switched to production on purpose. Empty in a local-only build. */
  readonly VITE_API_BASE_URL?: string
  /** RevenueCat's public SDK keys, `appl_` and `goog_` (purchases-setup.ts).
   *  CI compiles in the platform's own; a build without it sells nothing. */
  readonly VITE_REVENUECAT_IOS_KEY?: string
  readonly VITE_REVENUECAT_ANDROID_KEY?: string
  /** `1` marks a debug artifact, the only kind that may use a Test Store key. */
  readonly VITE_REVENUECAT_ALLOW_TEST_STORE?: string
  /** The platform a native build is made for, `ios` or `android`, as CI
   *  names it (capacitor-app.yml). Unset in a local build. */
  readonly VITE_MERCURYPITCH_NATIVE_PLATFORM?: string
}
