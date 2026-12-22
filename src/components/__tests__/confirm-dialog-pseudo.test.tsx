// ============================================================
// The question before something is gone, in the pseudo-language
// ============================================================
//
// The words ConfirmDialog.tsx has of its own, for a screen that brings none:
// each comes through the language layer (confirm-dialog.messages.ts), so what
// still reads the same is what the screen handed over: its title, its
// message, and the word the singer has to type, which is compared with what
// is typed and may not change under it.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/components/confirm-dialog.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { CONFIRM_DIALOG } = await importOriginal<{ CONFIRM_DIALOG: object }>()
  return { CONFIRM_DIALOG: noteAsked('i18n:confirm-dialog', CONFIRM_DIALOG) }
})

import { ConfirmDialog } from '@/components/ConfirmDialog'
import { setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'

afterEach(cleanup)

const TITLE = 'The title'
const MESSAGE = 'The message.'
const PHRASE = 'delete'

describe('the question before something is gone, in the pseudo-language', () => {
  it('leaves only the words of the screen that asks', () => {
    render(() => (
      <ConfirmDialog
        open={true}
        title={TITLE}
        message={MESSAGE}
        confirmPhrase={PHRASE}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    ))
    const plain = (): string[] =>
      plainIn(screen.getByRole('alertdialog'), [TITLE, MESSAGE, PHRASE])
    // The sweep reads the same dialog in English, so it sees its words.
    expect(plain()).toEqual(['Type delete to confirm', 'Cancel', ' Delete'])
    setAppLocale('en-XA')
    expect(plain()).toEqual([])
    expect(document.querySelector('label strong')?.textContent).toBe(PHRASE)
    expect(neverAsked('i18n:confirm-dialog')).toEqual([])
  })
})
