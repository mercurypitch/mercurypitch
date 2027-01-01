import { existsSync, readFileSync } from 'node:fs'
import type ort from 'onnxruntime-web'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ENGINE_WASM, pointEngineAtItsFiles, SPLITTER_NOT_LOADED_MESSAGE, SPLITTER_NOT_STARTED_MESSAGE, SPLITTER_UNAVAILABLE_MESSAGE, splitterSetupFailure, } from './splitter-engine'

const BASE = 'https://storage.example.test/'
const engine = () =>
  ({ env: { wasm: {} } }) as unknown as typeof ort & {
    env: { wasm: { wasmPaths?: unknown } }
  }

const cores = (count: number) =>
  vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(count)

afterEach(() => {
  vi.restoreAllMocks()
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
