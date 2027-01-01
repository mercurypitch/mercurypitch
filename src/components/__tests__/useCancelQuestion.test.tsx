// ============================================================
// Cancel question: asked only where something is lost, and only acted on
// while there still is something to cancel
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/uvr-store'

const store = vi.hoisted(() => ({ now: undefined as UvrSession | undefined }))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getUvrSession: () => store.now,
}))

import { useCancelQuestion } from '../useCancelQuestion'

const onServer = (over: Partial<UvrSession> = {}): UvrSession => ({
  sessionId: 'song-1',
  status: 'processing',
  progress: 30,
  processingMode: 'server',
  apiSessionId: 'job',
  phase: 'processing',
  createdAt: 1,
  ...over,
})
const LOST = 'The credit for this song would be lost.'

/** A Cancel button for the song, with its question. */
function press(song: UvrSession | null, minutes?: number) {
  const end = vi.fn()
  store.now = song ?? undefined
  render(() => {
    const question = useCancelQuestion()
    return (
      <>
        <button onClick={() => question.ask(song, end, minutes)}>Cancel</button>
        {question.dialog()}
      </>
    )
  })
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  return end
}

afterEach(cleanup)

describe('ending a song', () => {
  it('asks first when its credit would be lost', () => {
    const end = press(onServer())
    expect(screen.getByText(LOST)).toBeInTheDocument()
    expect(end).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(end).toHaveBeenCalledOnce()
    expect(screen.queryByText(LOST)).toBeNull()
  })

  it('goes on when told to', () => {
    const end = press(onServer())
    fireEvent.click(screen.getByRole('button', { name: 'Keep going' }))
    expect(screen.queryByText(LOST)).toBeNull()
    expect(end).not.toHaveBeenCalled()
  })

  it.each([
    ['waits for its turn, and gets its credit back', { phase: 'queued' }],
    ['is not with our servers yet', { apiSessionId: undefined }],
    ['is split on this device', { processingMode: 'local' }],
  ] as [string, Partial<UvrSession>][])(
    'does not ask for one that %s',
    (_what, over) => {
      const end = press(onServer(over))
      expect(end).toHaveBeenCalledOnce()
      expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull()
    },
  )

  it('names the minutes this device has worked', () => {
    const end = press(onServer({ processingMode: 'local' }), 1)
    expect(screen.getByRole('alertdialog')).toHaveTextContent(
      '1 minute of work would be lost.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(end).toHaveBeenCalledOnce()
  })

  it('leaves a song alone that arrived while the question stood there', () => {
    const end = press(onServer())
    store.now = onServer({ status: 'completed' })
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(end).not.toHaveBeenCalled()
  })
})
