// Guitar Night standalone entry mounts an app-store-free Solid document.
// ============================================================

// quiet-console comes before every app module: it silences production
// console narration before anything can log (src/lib/quiet-console.ts).
import { render } from 'solid-js/web'
import '@/lib/quiet-console'
import '@/styles/dark-stage.css'
import '@/styles/mobile-kit.css'
import '@/styles/performance-mode.css'
import { armDeveloperConsole } from '@/components/developer-console-arming'
import { consumeGoogleRedirect, restoreAuth } from '@/db/services/auth-service'
import { announceVoiceDiagnostics, initVoiceDiagnostics, } from '@/features/voice-control/voice-diagnostics'
import { initDeviceTier } from '@/lib/device-tier'
import { inPageLanguage } from '@/lib/i18n/page-language'
import { hearLinks } from '@/lib/page-leave'
import { adoptAfterRoomGoogleSignup } from '@/lib/room-google-return'
import { GuitarNightApp } from './GuitarNightApp'

// Publish the device tier on <html> before the first paint: a television
// must never render a frame of full-quality glass and then downgrade.
initDeviceTier()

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

// Consume Google first: the worker returns the session in #gauth, and
// restoreAuth cannot restore a token that has not been stored yet.
consumeGoogleRedirect()

// A Google sign-up started from this room lands HERE, not on the main app's
// page whose auth effect adopts a new account's takes, so the room runs that
// step itself (REQ-VPR-014). The voiceprint layer loads only for a sign-up.
void adoptAfterRoomGoogleSignup()

// Pick up a session signed in elsewhere so the account chip and its credit
// balance are real. Restore only — never provision: entering a rehearsal room
// must not mint an identity, and the paid paths call requireAuth themselves.
// A no-op when no backend is configured (e2e and tour builds).
void restoreAuth()

// A link followed while a part of this page is still loading.
hearLinks()

const root = document.getElementById('root')
if (root) {
  inPageLanguage('guitar-night', () => {
    render(() => <GuitarNightApp />, root)
  })
}
