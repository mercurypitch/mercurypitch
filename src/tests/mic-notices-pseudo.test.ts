// ============================================================
// What the app says of a microphone that did not open, in the pseudo-language
// ============================================================
//
// The practice engine's notice and the Karaoke stage's line, for each way a
// microphone does not open: in the app each comes through the language layer.
// On the website the sentences are still the microphone's own, in English,
// until its pages are translated, and that is held here too, so that whoever
// moves them finds it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ native: true }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { holdsPlain } from './helpers/plain-letters'
import type { Fault } from './mic-notices.fixture'
import { FAULTS, practiceSays, practiceSaysOfLoss, practiceSaysOfThrow, stageSays, } from './mic-notices.fixture'

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  setAppLocale('en-XA')
})
afterEach(() => {
  build.native = true
  vi.restoreAllMocks()
})

const EVERY = Object.keys(FAULTS) as Fault[]

/** Whether each line said is English. */
const plain = async (said: Promise<string[]>): Promise<boolean[]> =>
  (await said).map((line) => holdsPlain(line))

describe('a microphone that did not open, in the pseudo-language', () => {
  it.each(EVERY)('turns in the app: one that %s', async (fault) => {
    expect(await plain(practiceSays(FAULTS[fault]))).toEqual([false])
    expect(holdsPlain(await stageSays(FAULTS[fault]))).toBe(false)
  })

  it('turns in the app: one nobody knows more of, and one that went away', async () => {
    expect(await plain(practiceSays(null))).toEqual([false])
    expect(await plain(practiceSaysOfThrow(new Error('no')))).toEqual([false])
    expect(await plain(practiceSaysOfLoss())).toEqual([false])
    expect(holdsPlain(await stageSays(undefined))).toBe(false)
  })

  it.each(EVERY)('stays English on the website: one that %s', async (fault) => {
    build.native = false
    expect(await plain(practiceSays(FAULTS[fault]))).toEqual([true])
    expect(holdsPlain(await stageSays(FAULTS[fault]))).toBe(true)
  })
})
