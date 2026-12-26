// ============================================================
// The crash screen in English, word for word
// ============================================================
//
// All of it: what it says happened, the error and the stack it holds, the
// copy button in its three states, the version and the time, the log it
// opens in place with the log's own buttons, and the ways out. What it
// copies for support is English whatever the app speaks, so that is held
// here too, with and without a stack.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppError } from '@/stores/app-store'
import { clipboard, crashed, logged, openCrash, OWN, press, STACK, THROWN, words, } from './crash.fixture'

beforeEach(() => {
  logged()
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
  cleanup()
  setAppError(null)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const HEAD = [
  'name: Application error',
  'Application Error',
  "We've encountered an unexpected issue and had to suspend the current session.",
  THROWN,
]
const META = ['v', OWN.version, 'Time', OWN.time]
const WAYS_OUT = ['Reload App', 'Report Bug', '•', 'Reset App Data']

describe('the crash screen', () => {
  it('says what happened, and offers the ways out', () => {
    crashed()
    openCrash()
    expect(words()).toEqual([
      ...HEAD,
      STACK,
      'tip: Copy to clipboard',
      'Copy',
      ...META,
      'View Logs',
      ...WAYS_OUT,
    ])
  })

  it('asks before it clears the app, and says what goes and what stays', async () => {
    crashed()
    openCrash()
    await press('Reset App Data', 'Cancel')
    expect(words()).toEqual([
      ...HEAD,
      STACK,
      'tip: Copy to clipboard',
      'Copy',
      ...META,
      'View Logs',
      'Reload App',
      'This clears your settings, melodies, practice history, scores, voiceprints, lesson progress, practice plan, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay.',
      'Cancel',
      'Reset App Data',
    ])
    await press('Cancel', 'Report Bug')
    expect(words().slice(-WAYS_OUT.length)).toEqual(WAYS_OUT)
  })

  it('says it copied, and hands support the stack as it is', async () => {
    const held = clipboard('takes')
    crashed()
    openCrash()
    await press('Copy', 'Copied!')
    expect(held.text()).toBe(STACK)
  })

  it('says it could not copy', async () => {
    clipboard('refuses')
    crashed()
    openCrash()
    await press('Copy', 'Unable to copy')
    expect(words()).toContain('Unable to copy')
  })

  it('says there is no stack, and hands support what there is', async () => {
    const held = clipboard('takes')
    crashed('')
    openCrash()
    const shown = words().find((line) => line.startsWith('No stack'))
    expect(shown).toBe(
      `No stack trace available. Error details:\n${JSON.stringify({ stack: '', message: THROWN }, null, 2)}`,
    )
    await press('Copy', 'Copied!')
    expect(held.text()).toBe(shown)
  })

  it('says so of an error it cannot read', () => {
    setAppError({
      error: { message: THROWN, held: 1n } as unknown as Error,
      time: Date.now(),
    })
    openCrash()
    expect(words()).toContain('No stack trace available.')
  })
})

describe('the log it opens', () => {
  const LOG = [
    'Developer Console',
    'tip: Copy every message to the clipboard',
    'Copy all',
    'tip: Discard every message',
    'Clear',
  ]
  const EMPTY = 'Nothing logged yet. Errors and warnings will appear here.'

  it('says that nothing was logged, between the crash and the ways out', async () => {
    crashed()
    openCrash()
    await press('View Logs', 'Hide Logs')
    expect(words()).toEqual([
      ...HEAD,
      STACK,
      'tip: Copy to clipboard',
      'Copy',
      ...META,
      ...LOG,
      EMPTY,
      'Hide Logs',
      ...WAYS_OUT,
    ])
  })

  it('copies every line, and says when there is no clipboard', async () => {
    logged('the first line', 'the second')
    crashed()
    const held = clipboard('takes')
    openCrash()
    await press('View Logs', 'Developer Console')
    expect(words()).not.toContain(EMPTY)
    await press('Copy all', 'Copied')
    expect(held.text()).toContain('the first line')
    cleanup()

    clipboard('refuses')
    openCrash()
    await press('View Logs', 'Developer Console')
    await press('Copy all', 'No clipboard')
  })

  it('goes empty when it is cleared, and folds away', async () => {
    logged('the first line')
    crashed()
    openCrash()
    await press('View Logs', 'Developer Console')
    await press('Clear', EMPTY)
    await press('Hide Logs', 'View Logs')
    await waitFor(() => {
      expect(screen.queryByText('Developer Console')).toBeNull()
    })
  })
})
