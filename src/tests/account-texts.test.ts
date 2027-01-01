// ============================================================
// What the tour and the Learn chapter say an account keeps
// ============================================================
//
// Both promised that an account backs up melodies. The melody library is
// written to this device's storage alone, and the settings sync never hears
// of it: the first test pins that, and the others hold the texts to it. If
// melodies are ever kept in the account, the first one fails, and the texts
// have to change with it.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { onPersistedWrite } from '@/lib/storage'
import { WALKTHROUGH_STEPS } from '@/stores/app-store'
import { createNewMelody, flushLibrarySave, STORAGE_KEY_LIBRARY, } from '@/stores/melody-store'
import { WALKTHROUGHS } from '@/types/walkthrough'

const chapter =
  (WALKTHROUGHS.settings ?? []).find((entry) => entry.id === 'settings-general')
    ?.content ?? ''
const signInStep =
  WALKTHROUGH_STEPS.find((step) => step.description.startsWith('Sign in to'))
    ?.description ?? ''

/** The sentences of `text` that name melodies. */
const onMelodies = (text: string): string[] =>
  text.split(/(?<=[.:])\s+/u).filter((part) => /melod/iu.test(part))

afterEach(() => onPersistedWrite(null))

describe('what an account keeps, in the texts', () => {
  it('a saved melody is written here and handed to no account', () => {
    const handed = vi.fn()
    onPersistedWrite(handed)
    createNewMelody('Kept here')
    flushLibrarySave()
    expect(localStorage.getItem(STORAGE_KEY_LIBRARY)).toContain('Kept here')
    expect(handed.mock.calls.map(([key]) => key as string)).not.toContain(
      STORAGE_KEY_LIBRARY,
    )
  })

  it('the tour says that melodies stay on this device', () => {
    expect(onMelodies(signInStep)).toEqual([
      'Melodies and song audio stay on this device.',
    ])
  })

  it('the chapter says so where it speaks of the account and of a reset', () => {
    const said = onMelodies(chapter).join(' ')
    expect(said).toContain('stay on the device they were made on')
    expect(said).toContain('are not in the account')
    expect(chapter).not.toMatch(/sync(ed)? (your melodies|to the cloud)/u)
    expect(chapter).not.toMatch(/cloud backup/u)
  })
})
