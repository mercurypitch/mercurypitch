// ============================================================
// What the app says of a microphone that did not open, in the pseudo-language
// ============================================================
//
// The practice engine's notice and the Karaoke stage's line, for each way a
// microphone does not open, in the app and on the website: each comes through
// the language layer. One does not, on the website: what the browser itself
// said of a failure that has no name here.
//
// And what both say of a sound that only a reload starts. The app has that in
// English still.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ native: true }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

vi.mock('@/lib/mic-errors.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:mic-errors',
    'MIC_ERRORS',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { soundStandsNotice } from '@/lib/sound-start'
import { forgetAsked, neverAsked } from './helpers/messages-asked'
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

  it.each(EVERY)('turns on the website: one that %s', async (fault) => {
    build.native = false
    const ofTheBrowser = fault === 'failed with the words of the browser'
    expect(await plain(practiceSays(FAULTS[fault]))).toEqual([ofTheBrowser])
    expect(holdsPlain(await stageSays(FAULTS[fault]))).toBe(ofTheBrowser)
  })

  it('has said every message of the microphone on the website', async () => {
    build.native = false
    forgetAsked()
    for (const fault of EVERY) await practiceSays(FAULTS[fault])
    expect(neverAsked('i18n:mic-errors')).toEqual([])
  })

  it('keeps the sentences themselves in English in the app, whose rooms have their own', () => {
    forgetAsked()
    const ours = EVERY.map((fault) => FAULTS[fault].message)
    expect(ours.filter((sentence) => !holdsPlain(sentence))).toEqual([])
    expect(neverAsked('i18n:mic-errors')).toHaveLength(7)
  })

  it('leaves the kind of a failure as it is, for code to ask for', () => {
    expect(Object.values(FAULTS).map((fault) => fault.kind)).toEqual([
      'permission-denied',
      'device-busy',
      'no-device',
      'no-device',
      'unknown',
      'unknown',
      'held-elsewhere',
      'unknown',
    ])
  })
})

describe('a sound that only a reload starts', () => {
  const ENGLISH = 'The sound did not start. Reload the page to try again.'

  it('turns on the website', () => {
    build.native = false
    expect(holdsPlain(soundStandsNotice())).toBe(false)
    setAppLocale('en')
    expect(soundStandsNotice()).toBe(ENGLISH)
  })

  it('stays the English it was in the app', () => {
    expect(soundStandsNotice()).toBe(ENGLISH)
  })
})
