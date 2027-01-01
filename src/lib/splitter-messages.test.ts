import { describe, expect, it } from 'vitest'
import { SPLITTER_NOT_LOADED_MESSAGE, SPLITTER_NOT_STARTED_MESSAGE, SPLITTER_UNAVAILABLE_MESSAGE, splitterSetupFailure, } from './splitter-messages'

describe('what somebody reads when it could not be set up', () => {
  // Chrome's download, Safari's script, and the engine's own wrapping of it.
  it.each([
    'network error',
    'Importing a module script failed.',
    SPLITTER_NOT_LOADED_MESSAGE,
    'no available backend found. ERR: [wasm] TypeError: Failed to fetch dynamically imported module: https://example.test/ort.mjs',
  ])('asks to check the connection after "%s"', (message) => {
    expect(splitterSetupFailure(new TypeError(message))).toBe(
      SPLITTER_NOT_LOADED_MESSAGE,
    )
  })

  it('does not blame the connection when the host has no file to give', () => {
    const answer = new Error('HTTP 503 for https://example.test/model.onnx')
    expect(splitterSetupFailure(answer)).toBe(SPLITTER_UNAVAILABLE_MESSAGE)
  })

  it('says what to do after any other failure, without the raw error', () => {
    expect(splitterSetupFailure(new RangeError('Out of memory'))).toBe(
      SPLITTER_NOT_STARTED_MESSAGE,
    )
  })
})
