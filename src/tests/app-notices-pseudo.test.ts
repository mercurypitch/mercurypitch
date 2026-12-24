// ============================================================
// What the engines and the stores say in the pseudo-language
// ============================================================
//
// The notices of app-notices.fixture.ts, raised with the app in the
// pseudo-language: each line comes through the language layer, whole. The
// walk is held to the module, so a notice nobody raised here is named with
// its reason. Two are App.tsx's, which no test mounts: its source says that
// it reads them, and their English is held beside that.

import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/app-notices.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { APP_NOTICES } = await importOriginal<{ APP_NOTICES: object }>()
  return { APP_NOTICES: noteAsked('i18n:app-notices', APP_NOTICES) }
})

import { APP_NOTICES } from '@/lib/app-notices.messages'
import { withLocale } from '@/lib/i18n/testing'
import type { Happened } from './app-notices.fixture'
import { HAPPENED } from './app-notices.fixture'
import { forgetAsked, neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('what is said under a room, in the pseudo-language', () => {
  it.each(Object.keys(HAPPENED) as Happened[])(
    'turns what is said of %s',
    async (what) => {
      const said = await withLocale('en-XA', HAPPENED[what])
      expect(said).toHaveLength(1)
      expect(said.filter((line) => holdsPlain(line))).toEqual([])
    },
  )

  it('says every notice but the four that are raised elsewhere', async () => {
    forgetAsked()
    for (const happen of Object.values(HAPPENED)) await happen()
    expect(neverAsked('i18n:app-notices')).toEqual([
      // By the iPhone app: apps/mercurypitch/src/shell/keep-output.test.ts.
      'soundStuck',
      // By the session service: session-save-failure.test.ts.
      'runNotSaved',
      // By App.tsx, below.
      'takeSaving',
      'songLoaded',
    ])
  })
})

describe('what App.tsx says', () => {
  const app = readFileSync('src/App.tsx', 'utf8')

  it('asks a singer to wait while a take is saved', () => {
    expect(app).toContain('showNotification(APP_NOTICES.takeSaving, ')
    expect(APP_NOTICES.takeSaving).toBe(
      'Please wait while this take finishes saving on this device.',
    )
  })

  it('names a song that is in, and counts its notes', () => {
    expect(app).toContain(
      'showNotification(APP_NOTICES.songLoaded(items.length, { name }), ',
    )
    const loaded = (notes: number): string =>
      APP_NOTICES.songLoaded(notes, { name: 'My song' })
    expect(loaded(1204)).toBe('Loaded "My song" (1204 notes)')
    expect(loaded(1)).toBe('Loaded "My song" (1 note)')
  })
})
