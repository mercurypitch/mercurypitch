import { existsSync, readFileSync } from 'node:fs'
import type ort from 'onnxruntime-web'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ENGINE_WASM, loadSplitterEngine, pointEngineAtItsFiles, SPLITTER_NOT_LOADED_MESSAGE, SPLITTER_NOT_STARTED_MESSAGE, SPLITTER_UNAVAILABLE_MESSAGE, splitterSetupFailure, } from './splitter-engine'

const { plain, full, getValidatedWasmBase } = vi.hoisted(() => ({
  plain: { env: { wasm: {} } },
  full: { env: { wasm: {} } },
  getValidatedWasmBase: vi.fn(async () => 'https://storage.example.test/'),
}))
vi.mock('onnxruntime-web', () => full)
vi.mock('onnxruntime-web/wasm', () => plain)
vi.mock('@irchiinnuss/pitch-engine/assets', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getValidatedWasmBase,
}))

const BASE = 'https://storage.example.test/'
const engine = () =>
  ({ env: { wasm: {} } }) as unknown as typeof ort & {
    env: { wasm: { wasmPaths?: unknown } }
  }

const cores = (count: number) =>
  vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(count)

afterEach(() => {
  vi.restoreAllMocks()
  getValidatedWasmBase.mockClear()
})

describe('where the splitter gets its engine', () => {
  it('asks the storage host for no script where a page is not isolated', () => {
    cores(8)
    const safari = engine()
    pointEngineAtItsFiles(safari, BASE, false)
    expect(safari.env.wasm.wasmPaths).toEqual({ wasm: `${BASE}${ENGINE_WASM}` })
  })

  it('asks for none on a device with a single core either', () => {
    cores(1)
    const single = engine()
    pointEngineAtItsFiles(single, BASE, true)
    expect(single.env.wasm.wasmPaths).toEqual({ wasm: `${BASE}${ENGINE_WASM}` })
  })

  it('leaves the files to the engine where it has several threads', () => {
    cores(8)
    const chrome = engine()
    pointEngineAtItsFiles(chrome, BASE, true)
    expect(chrome.env.wasm.wasmPaths).toBe(BASE)
  })

  it('names the file as the installed engine does, whose loader we bundle', () => {
    const dist = 'node_modules/onnxruntime-web/dist/'
    expect(existsSync(`${dist}${ENGINE_WASM}`)).toBe(true)
    const entry = JSON.parse(
      readFileSync('node_modules/onnxruntime-web/package.json', 'utf8'),
    ).exports['.'].import.default as string
    expect(entry).toBe('./dist/ort.bundle.min.mjs')
  })
})

describe('which engine a page gets', () => {
  it('is the one without a graphics part, from our own site, in Safari', async () => {
    cores(8)
    const { env } = await loadSplitterEngine(false, false)
    expect(env).toBe(plain.env)
    expect(env.wasm.numThreads).toBe(1)
    const { wasm } = env.wasm.wasmPaths as { wasm: string }
    const { origin, pathname } = new URL(wasm)
    expect(origin).toBe(window.location.origin)
    expect(pathname).toMatch(/ort-wasm-simd-threaded[^/]*\.wasm$/u)
    expect(pathname).not.toMatch(/jsep|asyncify/u)
    expect(getValidatedWasmBase).not.toHaveBeenCalled()
  })

  it.each([
    ['somebody asked for the graphics card', true, false],
    ['the page has several threads', false, true],
  ])('is the full one where %s', async (_why, withGpu, isolated) => {
    cores(8)
    const { env } = await loadSplitterEngine(withGpu, isolated)
    expect(env).toBe(full.env)
    expect(getValidatedWasmBase).toHaveBeenCalledOnce()
  })
})

describe('what somebody reads when it could not be set up', () => {
  // Chrome's download, Safari's script, and the engine's own wrapping of it.
  it.each([
    'network error',
    'Importing a module script failed.',
    'no available backend found. ERR: [wasm] TypeError: Failed to fetch dynamically imported module: https://example.test/ort.mjs',
  ])('asks to check the connection after "%s"', (message) => {
    expect(splitterSetupFailure(new TypeError(message))).toBe(
      SPLITTER_NOT_LOADED_MESSAGE,
    )
  })

  it('does not blame the connection when the host has no file to give', () => {
    const answer = new Error('Failed to fetch model: 503 Service Unavailable')
    expect(splitterSetupFailure(answer)).toBe(SPLITTER_UNAVAILABLE_MESSAGE)
  })

  it('says what to do after any other failure, without the raw error', () => {
    expect(splitterSetupFailure(new RangeError('Out of memory'))).toBe(
      SPLITTER_NOT_STARTED_MESSAGE,
    )
  })
})
