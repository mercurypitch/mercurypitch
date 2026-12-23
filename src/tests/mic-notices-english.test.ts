// ============================================================
// What is said of a microphone that did not open, word for word
// ============================================================
//
// In the practice engine's notice, which the Sing room shows, and on the
// Karaoke stage, on the website and in the app: each kind of failure, one the
// engine was told nothing about, one that threw before a microphone was asked
// for, and a microphone that went away while it was open.
//
// Written before the English moved into messages.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

import type { Fault } from './mic-notices.fixture'
import { FAULTS, practiceSays, practiceSaysOfLoss, practiceSaysOfThrow, stageSays, } from './mic-notices.fixture'

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
  build.native = false
  vi.restoreAllMocks()
})

/** The website's words, which speak of a browser and its tabs. */
const WEB: Record<Fault, string> = {
  'was refused':
    'Microphone access was denied. Allow microphone access in your browser to continue.',
  'is in use': 'The microphone is in use by another app or browser tab.',
  'is not there': 'No microphone was found.',
  'cannot be asked for': 'This browser cannot use a microphone.',
  'failed with the words of the browser': 'Odd words',
  'failed with no words': 'The microphone is unavailable.',
  'is held in another tab':
    'Another Mercury Pitch tab is using your microphone. Use it here instead to move it over.',
  'was let go before it opened': 'The input changed before it opened.',
}
const EVERY = Object.keys(FAULTS) as Fault[]
const LOST =
  'Microphone disconnected. It may have been unplugged or taken by another app.'

describe('on the website', () => {
  it.each(EVERY)('the practice engine says of one that %s', async (fault) => {
    expect(await practiceSays(FAULTS[fault])).toEqual([WEB[fault]])
  })

  it('the practice engine says of one it was told nothing about', async () => {
    expect(await practiceSays(null)).toEqual([
      'The microphone could not start. Check browser permission and the selected input device.',
    ])
  })

  it('the practice engine says what was thrown, and of one that went away', async () => {
    expect(await practiceSaysOfThrow(new Error('no audio'))).toEqual([
      'Error: no audio',
    ])
    expect(await practiceSaysOfLoss()).toEqual([LOST])
  })

  it.each(EVERY)('the Karaoke stage says of one that %s', async (fault) => {
    expect(await stageSays(FAULTS[fault])).toBe(WEB[fault])
  })
})

describe('in the app', () => {
  beforeEach(() => {
    build.native = true
  })

  it.each(EVERY)('the practice engine says of one that %s', async (fault) => {
    expect(await practiceSays(FAULTS[fault])).toEqual([WEB[fault]])
  })

  it('the practice engine says of one it was told nothing about', async () => {
    expect(await practiceSays(null)).toEqual([
      'The microphone could not start. Check browser permission and the selected input device.',
    ])
  })

  it('the practice engine says what was thrown, and of one that went away', async () => {
    expect(await practiceSaysOfThrow(new Error('no audio'))).toEqual([
      'Error: no audio',
    ])
    expect(await practiceSaysOfLoss()).toEqual([LOST])
  })

  it.each(EVERY)('the Karaoke stage says of one that %s', async (fault) => {
    expect(await stageSays(FAULTS[fault])).toBe(WEB[fault])
  })
})
