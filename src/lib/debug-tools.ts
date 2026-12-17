// ============================================================
// Debug tools — which builds draw them
// ============================================================
//
// The studio's Sing view has a Debug button that opens a live pitch read-out
// and the fingerprint inspector, and shows each live match's score
// breakdown. The results of a match have a Debug button of their own, for
// the match diagnostics. All of it is for whoever tunes the matcher, and
// none of it is a singer's.
//
// The web draws them, as it always has. A native build draws them only
// where the portable console is compiled in: the test builds, which also
// carry the shell's Developer screen behind the same switch
// (apps/mercurypitch/src/shell/MoreSheet.tsx, DEVELOPER_AVAILABLE). A store
// binary never has the console (apps/mercurypitch/api-base.mjs), so it has
// none of these either.
//
// Both sides are build constants, as in settings-service.ts, so the answer
// folds to a literal before Rollup runs. Read it through a plain
// conditional, never `<Show>`: a store build then drops the button, the
// panels, their chunk and their words, where `<Show>` would only hide them.
//
// Under vitest the web's answer stands (`IS_NATIVE_BUILD` is false there).
// A test that needs a store build's mocks this module with a hoisted getter.

import { IS_NATIVE_BUILD } from '@/lib/native-build'

/** Whether this build draws the matcher's debug buttons and panels. */
export const DEBUG_TOOLS: boolean =
  !IS_NATIVE_BUILD || import.meta.env.VITE_PORTABLE_CONSOLE === 'true'
