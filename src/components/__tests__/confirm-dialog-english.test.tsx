// ============================================================
// The question before something is gone, in English, word for word
// ============================================================
//
// ConfirmDialog.tsx is asked by some thirty screens, most of which bring
// their own title, their own message and their own words for the two answers.
// These are the words it has of its own, for a screen that brings none: the
// two answers, and the line over the box where the singer types a word first.
// That word is the screen's, and it is compared with what is typed, so it is
// drawn as it was handed over.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { ComponentProps } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { saidIn } from '@/tests/helpers/said-in'

afterEach(cleanup)

const TITLE = 'The title'
const MESSAGE = 'The message.'

/** What the open dialog says, a line each. */
function dialog(
  over: Partial<ComponentProps<typeof ConfirmDialog>> = {},
): string[] {
  render(() => (
    <ConfirmDialog
      open={true}
      title={TITLE}
      message={MESSAGE}
      onConfirm={vi.fn()}
      onCancel={vi.fn()}
      {...over}
    />
  ))
  return saidIn(screen.getByRole('alertdialog'))
}

describe('the question before something is gone', () => {
  it('has two answers of its own', () => {
    expect(dialog()).toEqual([TITLE, MESSAGE, 'Cancel', ' Delete'])
  })

  it('keeps the answers a screen brings', () => {
    expect(dialog({ cancelLabel: 'Keep it', confirmLabel: 'Go' })).toEqual([
      TITLE,
      MESSAGE,
      'Keep it',
      ' Go',
    ])
  })

  it('asks for the word to type, and marks it out', () => {
    expect(dialog({ confirmPhrase: 'delete' })).toEqual([
      TITLE,
      MESSAGE,
      'Type delete to confirm',
      'Cancel',
      ' Delete',
    ])
    expect(document.querySelector('label strong')?.textContent).toBe('delete')
  })
})
