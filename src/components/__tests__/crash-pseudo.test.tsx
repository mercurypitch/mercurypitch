// ============================================================
// The crash screen in the pseudo-language
// ============================================================
//
// The screen and the log it opens, each state opened in English and turned
// with it up. What stays plain is what the app's own code wrote: the error,
// its stack, the version, the time and the lines of the log. What Copy hands
// over is the same English in every language, and a screen whose language
// never loaded says all of it in English. Every message is read.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../crash.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { CRASH } = await importOriginal<{ CRASH: object }>()
  return { CRASH: noteAsked('i18n:crash', CRASH) }
})

// The question names what the website has and the phone app has not.
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { setAppError } from '@/stores/app-store'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { signIn, signOut } from '@/tests/helpers/signed-in'
import { CRASH } from '../crash.messages'
import { clipboard, crashed, logged, openCrash, OWN, press, STACK, THROWN, words, } from './crash.fixture'

beforeEach(() => {
  logged()
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
  build.native = false
  signOut()
  cleanup()
  setAppError(null)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** What the app's own code wrote: longest first, for one holds the other. */
const CODE = [STACK, THROWN, OWN.version, OWN.time]
const LINE = 'the store would not open'
/** The time a line was logged, as the machine writes a time. */
const TIME = /^\d+:\d\d:\d\d/u

/** Presses the button whose words `copy` says now, and waits for the next. */
const pressSaying = (now: () => string, then?: () => string): Promise<void> =>
  press(now(), then?.())

describe('the crash screen, in the pseudo-language', () => {
  it('turns whole, and says that it copied', async () => {
    const held = clipboard('takes')
    crashed()
    openCrash()
    expect(turned(document.body, CODE)).toEqual([16, 16, []])

    await pressSaying(
      () => CRASH.copy,
      () => CRASH.copied,
    )
    expect(plainIn(document.body, CODE)).toEqual([])
    // Support reads the stack as the code wrote it.
    expect(held.text()).toBe(STACK)
  })

  it('turns with the word that it could not copy up', async () => {
    clipboard('refuses')
    crashed()
    openCrash()
    await press('Copy', 'Unable to copy')
    expect(turned(document.body, CODE)).toEqual([16, 16, []])
  })

  it('turns with the question before the reset up', async () => {
    crashed()
    openCrash()
    await press('Reset App Data', 'Cancel')
    expect(turned(document.body, CODE)).toEqual([16, 16, []])
  })

  it('turns with that question up in the phone app too', async () => {
    build.native = true
    crashed()
    openCrash()
    await press('Reset App Data', 'Cancel')
    expect(words().join(' ')).not.toContain('lesson progress')
    expect(turned(document.body, CODE)).toEqual([16, 16, []])
  })

  it('turns with that question up for somebody signed in', async () => {
    signIn('google')
    crashed()
    openCrash()
    await press('Reset App Data', 'Cancel')
    expect(words().join(' ')).toContain('What your account keeps')
    expect(turned(document.body, CODE)).toEqual([16, 16, []])
  })

  it('turns with its log open, empty and with a line in it', async () => {
    crashed()
    openCrash()
    await press('View Logs', 'Hide Logs')
    expect(turned(document.body, CODE)).toEqual([22, 22, []])
    cleanup()

    setAppLocale('en')
    logged(LINE)
    openCrash()
    await press('View Logs', 'Hide Logs')
    const [before, after, plain] = turned(document.body, CODE)
    expect(after).toBe(before)
    expect(plain.filter((line) => !TIME.test(line))).toEqual(['[error]', LINE])
  })

  it("turns the log's own buttons, whatever they last said", async () => {
    for (const gives of ['takes', 'refuses'] as const) {
      setAppLocale('en')
      clipboard(gives)
      crashed()
      openCrash()
      await press('View Logs', 'Copy all')
      await press('Copy all', gives === 'takes' ? 'Copied' : 'No clipboard')
      expect(turned(document.body, CODE)).toEqual([22, 22, []])
      cleanup()
    }
  })

  it('has no message that none of these shows', () => {
    expect(neverAsked('i18n:crash')).toEqual([])
  })
})

describe('the crash screen, in a language that never loaded', () => {
  it('says all of it in English', async () => {
    crashed()
    openCrash()
    await press('View Logs', 'Hide Logs')
    const english = words()
    // A shipped language, and no catalog behind it: the crash came first. The
    // clock needs none, and is written as Spanish writes a time.
    setAppLocale('es')
    expect(words()).toEqual(
      english.map((line) => (line === OWN.time ? '14:03:27' : line)),
    )
  })
})
