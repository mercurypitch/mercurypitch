// ============================================================
// Cancel question: asked once, where ending a song would lose something
// ============================================================

import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { creditAtStake, songInWork } from '@/lib/song-in-work'
import type { UvrSession } from '@/stores/uvr-store'
import { getUvrSession } from '@/stores/uvr-store'
import { CANCEL_QUESTION } from './cancel-question.messages'
import { ConfirmDialog } from './ConfirmDialog'

export interface CancelQuestion {
  /**
   * Runs `end` at once where nothing is lost, and otherwise after a yes.
   * `minutes` is the work that this device has behind it.
   */
  ask: (
    song: UvrSession | null | undefined,
    end: () => void,
    minutes?: number,
  ) => void
  /** The question itself, for the caller to put into its markup. */
  dialog: () => JSX.Element
}

function askingQuestion(): CancelQuestion {
  const [open, setOpen] = createSignal<{ loses: string; end: () => void }>()

  const ask: CancelQuestion['ask'] = (song, end, minutes = 0) => {
    const loses = creditAtStake(song)
      ? CANCEL_QUESTION.losesCredit
      : minutes > 0
        ? CANCEL_QUESTION.losesMinutes(minutes)
        : ''
    if (loses === '') {
      end()
      return
    }
    setOpen({
      loses,
      end: () => {
        // It may have arrived while the question stood there.
        const now = song == null ? null : getUvrSession(song.sessionId)
        if (now === null || (now !== undefined && songInWork(now))) end()
      },
    })
  }

  const dialog = () => (
    <ConfirmDialog
      open={open() !== undefined}
      title={CANCEL_QUESTION.title}
      message={open()?.loses ?? ''}
      confirmLabel={CANCEL_QUESTION.stop}
      cancelLabel={CANCEL_QUESTION.keepGoing}
      onConfirm={() => {
        const question = open()
        setOpen(undefined)
        question?.end()
      }}
      onCancel={() => setOpen(undefined)}
    />
  )
  return { ask, dialog }
}

/**
 * The question is the website's. The phone app ends a song at once, as it did
 * before, and its build leaves the words out: one without Cloud may not name a
 * credit (apps/mercurypitch/scripts/cloud-words.mjs).
 */
export const useCancelQuestion: () => CancelQuestion = IS_NATIVE_BUILD
  ? () => ({ ask: (_song, end) => end(), dialog: () => null })
  : askingQuestion
