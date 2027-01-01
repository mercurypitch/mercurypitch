// ============================================================
// Splitter engine: where ONNX Runtime gets its files
// ============================================================

import { configureWasmPaths, getValidatedWasmBase, } from '@irchiinnuss/pitch-engine/assets'
import type ort from 'onnxruntime-web'
import plainWasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'

/** The engine's file as the installed onnxruntime-web names it. */
export const ENGINE_WASM = 'ort-wasm-simd-threaded.jsep.wasm'

/**
 * Point the engine at its files under `base`, the storage host.
 *
 * With several threads it fetches its loader script and runs it from a blob,
 * which the site's security rules allow. With one thread it would import that
 * script straight from the host, which they refuse. Given only the wasm's
 * address, the engine runs the loader that is in our own bundle already.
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

/**
 * The engine for this page, ready for its first session.
 *
 * Safari does not isolate a page under `credentialless`, so it has one thread.
 * There it gets the engine without the graphics card's part, from our own
 * site, unless somebody asked for the graphics card. Both give the same
 * result. The full one is reported to take gigabytes of memory in Safari from
 * iOS 26.2 on, also while only the processor computes, until iOS ends the page
 * (microsoft/onnxruntime#26827, WebKit bug 304810).
 */
export async function loadSplitterEngine(
  withGpu: boolean,
  isolated: boolean = globalThis.crossOriginIsolated === true,
): Promise<typeof ort> {
  if (!isolated && !withGpu) {
    const plain = await import('onnxruntime-web/wasm')
    plain.env.wasm.numThreads = 1
    plain.env.wasm.wasmPaths = {
      wasm: new URL(plainWasmUrl, globalThis.location.href).href,
    }
    return plain
  }
  const base = await getValidatedWasmBase()
  const full = await import('onnxruntime-web')
  pointEngineAtItsFiles(full, base, isolated)
  return full
}
