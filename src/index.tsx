// ============================================================
// index.tsx — Application mount point
// ============================================================

// quiet-console comes before every app module: it silences production
// console narration before anything can log (src/lib/quiet-console.ts).
import '@/lib/quiet-console'
import { render } from 'solid-js/web'
import '@/styles/app.css'
import '@/styles/dark-stage.css'
import '@/styles/mobile-kit.css'
import '@/styles/mixer-shared.css'
import '@/styles/vocal-analysis.css'
import '@/styles/uvr.css'
import '@/styles/exercises.css'
import '@/styles/mobile-polish.css'
// After mobile-polish: the short-viewport rules are the same fixes keyed on
// height, and where both apply they should win the tie.
import '@/styles/short-viewport.css'
// Last of the global sheets: its rules are deliberate overrides of everything
// above, gated on the device tier written onto <html> by initDeviceTier().
import '@/styles/performance-mode.css'
import { App } from './App'

import { setupConsent } from '@/components/ConsentBanner'
import { consumeConfirmLink } from '@/db/services/auth-confirm-link-service'
import { consumeEmailVerifyRedirect, consumeGoogleRedirect, } from '@/db/services/auth-service'
import { installForegroundSessionRefresh } from '@/features/account/session-refresh'
import { normalizeAdminEntryRoute } from '@/lib/admin-entry-route'
import { installChunkLoadRecovery } from '@/lib/chunk-load-recovery'
import { initDeviceTier } from '@/lib/device-tier'
import { configurePitchEngineAssetsFromEnv } from '@/lib/pitch-engine-assets'
import { connectTabExperiments } from '@/features/tabs/constants'
import { announceVoiceDiagnostics, initVoiceDiagnostics, } from '@/features/voice-control/voice-diagnostics'
import { initGlobalErrorHandlers } from '@/lib/global-error-handler'
import { inPageLanguage } from '@/lib/i18n/page-language'
import { installPwaInstallListeners } from '@/lib/pwa-install'
import { registerServiceWorker } from '@/lib/pwa-service-worker'
import { knowEveryClock } from '@/lib/sound-start'
import { WEB_SHELL } from '@/lib/web-shell.messages'
import { showActionNotification } from '@/stores/notifications-store'
import { experimentalFeatureOn, experimentalFeaturesPending, loadExperimentalFeatures, } from '@/stores/experimental-features-store'
import { stepAsideForLesson } from '@/stores/onboarding-store'
import { initTheme } from '@/stores/theme-store'
import { armDeveloperConsole } from '@/components/developer-console-arming'

// Before anything else: the pitch engine is a package now, and it reads its
// wasm and model locations from module state that has to be set before the
// first detector exists — which is the moment anything opens the microphone.
configurePitchEngineAssetsFromEnv()

// The head prepaint script covers the network gap. Reconcile the persisted
// source and install system/time watchers before Solid mounts.
initTheme()
// Publish the device tier on <html> before the first paint, so nothing ever
// renders a frame of full-quality glass on a television and then downgrades.
initDeviceTier()
// Before anything makes an AudioContext: on an iPhone's browser the sound is
// started over with every clock of the page, whoever made it.
knowEveryClock()

// Voice control and the on-device console are per DOCUMENT, and several rooms
// here are separate documents — walking into Karaoke Night is a full page
// load. Wiring only the main entry left the one transition worth watching
// unrecorded (2026-09-10).
// Synchronously, before anything can start listening. Voice control resumes
// from a saved preference during boot, so a recorder that waited even one
// tick missed the session it was built to watch — which is what happened on
// the 2026-09-10 retest: Karaoke Night logged a page turn with `live=true`
// and not one line about the session that made it live.
initVoiceDiagnostics()

// The flag is read inline rather than imported from `lib/defaults`, because
// that module is pinned into the `pitch-core` chunk and one constant would
// drag the whole thing into this room's first paint. Vite substitutes the
// literal either way, so a normal build still folds this to `if (false)` and
// never bundles the module.
if (import.meta.env.VITE_PORTABLE_CONSOLE === 'true') {
  void import('@/components/PortableConsole').then((m) => {
    m.setupPortableConsole()
    // The capture missed the opening lines by a tick; say them again.
    announceVoiceDiagnostics()
  })
}

// The shipping in-app console, on whichever page the bug is on, toggled from
// Settings' danger zone. Nothing of it loads until somebody turns it on; the
// buffer behind it is filled by initGlobalErrorHandlers either way. Unrelated
// to the portable console above, which is dev-only and must never reach a
// build.
armDeveloperConsole()
installChunkLoadRecovery()
initGlobalErrorHandlers()
// `beforeinstallprompt` can fire before the first render and is never
// replayed, so the listener has to exist before anything else runs.
installPwaInstallListeners()
// The service worker is what makes the app installable. Its update is offered,
// never forced: see src/lib/pwa-service-worker.ts for why nothing here reloads
// on its own.
registerServiceWorker({
  onUpdateReady: (applyUpdate) => {
    showActionNotification(
      WEB_SHELL.updateReady,
      'info',
      { label: WEB_SHELL.updateReload, onClick: applyUpdate },
      // Longer than a normal toast because it asks for a decision, but not
      // sticky: ignoring it is a valid answer. The waiting worker takes over
      // on the next navigation either way.
      //
      // "Update" is this toast's word. It used to be the fallback title on
      // every `info` message in the app, which left the one notification that
      // really is an app update indistinguishable from a saved display name.
      {
        channel: 'pwa-update',
        durationMs: 60_000,
        title: WEB_SHELL.updateTitle,
      },
    )
  },
})
// Boot Consent Mode + the cookie banner before anything ad-related loads.
setupConsent()
// Store the JWT from a Google sign-in redirect (#gauth=…) before the
// app boots and restoreAuth() runs.
consumeGoogleRedirect()
// Likewise pick up the emailed confirm link, or its outcome (#everify=…,
// #everified=…).
consumeConfirmLink()
consumeEmailVerifyRedirect()
// Renew a held session past 7 days on cold start and tab foreground so web/PWA
// singers are not silently signed out on day 30.
installForegroundSessionRefresh()
// Friendly admin paths are canonicalized before App mounts so they open the
// Content Studio directly instead of briefly booting the consumer surface.
normalizeAdminEntryRoute()
// A Find Your Pitch lesson's practise link (?lesson=NN) opens the room it
// names, not the intro: First Light steps aside before App decides this is a
// first run. Before /exercises/<slug> cleans the address, too.
stepAsideForLesson(window.location.search)
// The owner's switches for experimental features, asked once and never
// waited on: the page renders on the switches this browser heard last, or
// on this build's default, and follows the answer when it lands. Only this
// entry asks; the native app stays on its build's default
// (src/stores/experimental-features-store.ts).
//
// The tabs learn which features are on from the store, connected here
// before the first render. src/features/tabs/constants.ts cannot import the
// store itself: Playwright loads that file in plain Node, and the store
// reads this build's `import.meta.env` as it loads.
connectTabExperiments({
  on: experimentalFeatureOn,
  pending: experimentalFeaturesPending,
})
void loadExperimentalFeatures()

const root = document.getElementById('root')
if (!root) {
  console.error('index.tsx: #root element not found')
} else {
  console.log('index.tsx: root element found, rendering App')

  inPageLanguage('app', () => {
    // Add loaded class once app mounts to prevent FOUC
    render(
      () => (
        <App
          onMounted={() => {
            console.log('index.tsx: App mounted')
            root.classList.add('loaded')
          }}
        />
      ),
      root,
    )
  })
}
