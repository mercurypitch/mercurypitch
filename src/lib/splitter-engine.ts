// ============================================================
// Splitter engine: where ONNX Runtime gets its files, and what a person reads
// when the splitter could not be set up
// ============================================================

import { configureWasmPaths } from '@irchiinnuss/pitch-engine/assets'
import type ort from 'onnxruntime-web'

/** The engine's file as the installed onnxruntime-web names it. */
export const ENGINE_WASM = 'ort-wasm-simd-threaded.jsep.wasm'

/**
 * Point the engine at its files under `base`, the storage host.
 *
 * With several threads it fetches its loader script and runs it from a blob,
 * which the site's security rules allow. With one thread it would import that
 * script straight from the host, which they refuse: no song could be split in
 * Safari, which does not isolate a page under `credentialless` and so has one
 * thread. Given only the wasm's address, the engine runs the loader that is
 * in our own bundle already.
 */
export function pointEngineAtItsFiles(
  engine: typeof ort,
  base: string,
  isolated: boolean = globalThis.crossOriginIsolated === true,
): void {
  configureWasmPaths(engine, base)
  // An isolated page has one thread too, on a device with a single core.
  const threads = isolated ? (engine.env.wasm.numThreads ?? 1) : 1
  if (threads <= 1)
    engine.env.wasm.wasmPaths = { wasm: `${base}${ENGINE_WASM}` }
}

export const SPLITTER_NOT_LOADED_MESSAGE =
  'The download stopped. Check your connection, then try again.'

export const SPLITTER_UNAVAILABLE_MESSAGE =
  "The download isn't available right now. Try again in a few minutes."

export const SPLITTER_NOT_STARTED_MESSAGE =
  "The song couldn't be split in this browser. Reload the page and try again, or open it in another browser."

/** The storage host answered, but not with the file (the worker's own words). */
const REFUSED = /failed to fetch model: \d/i

/** What browsers say of a file that did not come, in the engine's words too. */
const NOT_LOADED =
  /network ?error|failed to fetch|load failed|dynamically imported module|importing a module script failed/i

/** Why the splitter could not be set up, for the person who waits for it. */
export function splitterSetupFailure(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  if (REFUSED.test(message)) return SPLITTER_UNAVAILABLE_MESSAGE
  return NOT_LOADED.test(message)
    ? SPLITTER_NOT_LOADED_MESSAGE
    : SPLITTER_NOT_STARTED_MESSAGE
}
